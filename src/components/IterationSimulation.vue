<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from '@/composables/useI18n'
import {
  getCharset,
  indexToCandidate,
  runBatch,
  type CharsetId,
} from '@/lib/bruteForce'
import LineChart from '@/components/LineChart.vue'

const { t } = useI18n()

const maxIterations = ref(2_000_000)
const charsetId = ref<CharsetId>('lower')
const running = ref(false)
const paused = ref(false)
const currentIndex = ref(0)
const candidate = ref('')
const elapsedMs = ref(0)
const chartLabels = ref<string[]>([])
const chartSpeeds = ref<number[]>([])

let startTime = 0
let pauseAccum = 0
let pauseStarted = 0
let rafId = 0

const charset = computed(() => getCharset(charsetId.value))
const progress = computed(() =>
  maxIterations.value ? Math.min(100, (currentIndex.value / maxIterations.value) * 100) : 0
)
const speed = computed(() => {
  const sec = elapsedMs.value / 1000
  return sec > 0 ? Math.round(currentIndex.value / sec) : 0
})
const elapsedDisplay = computed(() => (elapsedMs.value / 1000).toFixed(2) + 's')
const stripActive = computed(() => running.value && !paused.value)

function tick() {
  if (!running.value || paused.value) return
  const now = performance.now()
  elapsedMs.value = now - startTime - pauseAccum

  const batch = Math.min(50_000, maxIterations.value - currentIndex.value)
  if (batch <= 0) {
    stopInternal()
    return
  }

  const before = performance.now()
  const result = runBatch(currentIndex.value, batch, charset.value, maxIterations.value)
  const dt = performance.now() - before
  currentIndex.value = result.nextIndex
  candidate.value =
    result.lastCandidate ||
    indexToCandidate(Math.max(0, currentIndex.value - 1), charset.value)

  const sec = elapsedMs.value / 1000
  const instant = batch / (dt / 1000)
  if (
    chartLabels.value.length === 0 ||
    sec - parseFloat(chartLabels.value.at(-1)!) >= 0.25
  ) {
    chartLabels.value.push(sec.toFixed(2))
    chartSpeeds.value.push(Math.round(instant))
    if (chartLabels.value.length > 120) {
      chartLabels.value.shift()
      chartSpeeds.value.shift()
    }
  }

  if (result.done) {
    stopInternal()
    return
  }
  rafId = requestAnimationFrame(tick)
}

function start() {
  reset(false)
  running.value = true
  paused.value = false
  startTime = performance.now()
  pauseAccum = 0
  rafId = requestAnimationFrame(tick)
}

function pause() {
  if (!running.value || paused.value) return
  paused.value = true
  pauseStarted = performance.now()
  cancelAnimationFrame(rafId)
}

function resume() {
  if (!running.value || !paused.value) return
  pauseAccum += performance.now() - pauseStarted
  paused.value = false
  rafId = requestAnimationFrame(tick)
}

function stopInternal() {
  running.value = false
  paused.value = false
  cancelAnimationFrame(rafId)
}

function reset(clearAll = true) {
  stopInternal()
  currentIndex.value = 0
  candidate.value = indexToCandidate(0, charset.value)
  elapsedMs.value = 0
  if (clearAll) {
    chartLabels.value = []
    chartSpeeds.value = []
  }
}

onUnmounted(() => cancelAnimationFrame(rafId))

reset()
</script>

<template>
  <section id="simulate" class="panel">
    <h2>{{ t.simulate.title }}</h2>
    <p class="lead">{{ t.simulate.desc }}</p>
    <p class="note">{{ t.simulate.runningNote }}</p>

    <div class="grid">
      <label>
        {{ t.simulate.maxIterations }}
        <input
          v-model.number="maxIterations"
          type="number"
          min="1000"
          max="20000000"
          step="1000"
          :disabled="running"
        />
      </label>
      <label>
        {{ t.simulate.charset }}
        <select v-model="charsetId" :disabled="running">
          <option value="lower">{{ t.simulate.charsetLower }}</option>
          <option value="lowerNum">{{ t.simulate.charsetLowerNum }}</option>
        </select>
      </label>
    </div>

    <div class="actions">
      <button type="button" class="primary" :disabled="running" @click="start">
        {{ t.simulate.start }}
      </button>
      <button type="button" :disabled="!running || paused" @click="pause">
        {{ t.simulate.pause }}
      </button>
      <button type="button" :disabled="!running || !paused" @click="resume">
        {{ t.simulate.resume }}
      </button>
      <button type="button" :disabled="running" @click="reset()">
        {{ t.simulate.reset }}
      </button>
    </div>

    <div class="stats" aria-live="polite">
      <div class="stat wide">
        <span class="k">{{ t.simulate.progress }}</span>
        <div class="progress">
          <div class="bar" :style="{ width: progress + '%' }" />
          <span class="pct">{{ progress.toFixed(1) }}%</span>
        </div>
      </div>
      <div class="stat">
        <span class="k">{{ t.simulate.current }}</span>
        <strong class="mono">{{ currentIndex.toLocaleString() }}</strong>
      </div>
      <div class="stat">
        <span class="k">{{ t.simulate.candidate }}</span>
        <strong class="mono cand">{{ candidate || '—' }}</strong>
      </div>
      <div class="stat highlight">
        <span class="k">{{ t.simulate.speed }}</span>
        <strong
          >{{ speed.toLocaleString() }}
          <small>{{ t.simulate.perSec }}</small></strong
        >
      </div>
      <div class="stat">
        <span class="k">{{ t.simulate.elapsed }}</span>
        <strong>{{ elapsedDisplay }}</strong>
      </div>
    </div>

    <div class="viz-row" aria-hidden="true">
      <div class="strip" :class="{ active: stripActive }">
        <span v-for="i in 24" :key="i" class="cell" :style="{ animationDelay: `${i * 0.05}s` }" />
      </div>
    </div>

    <h3>{{ t.simulate.chartTitle }}</h3>
    <LineChart
      :labels="chartLabels"
      :values="chartSpeeds"
      :label="t.simulate.chartY"
      :y-label="t.simulate.chartY"
    />
  </section>
</template>

<style scoped>
.panel {
  padding: 1.5rem 1.25rem 2rem;
  max-width: 960px;
  margin: 0 auto;
}

.lead {
  color: var(--text-muted);
}

.note {
  font-size: 0.85rem;
  color: var(--text-muted);
  border-left: 3px solid var(--accent);
  padding-left: 0.75rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin: 1.25rem 0;
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.85rem;
  font-weight: 600;
}

input,
select {
  padding: 0.45rem 0.55rem;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  color: var(--text);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

button {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  color: var(--text);
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button.primary {
  background: var(--accent);
  color: var(--accent-contrast);
  border-color: var(--accent-muted);
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 0.75rem;
}

.stat {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 0.75rem;
  box-shadow: var(--shadow);
}

.stat.wide {
  grid-column: 1 / -1;
}

.stat.highlight {
  border-color: var(--accent-muted);
  background: linear-gradient(
    135deg,
    var(--bg-elevated),
    color-mix(in srgb, var(--accent) 18%, transparent)
  );
}

.k {
  display: block;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  margin-bottom: 0.35rem;
}

.mono {
  font-family: ui-monospace, Consolas, monospace;
  word-break: break-all;
}

.cand {
  color: var(--success);
}

.progress {
  position: relative;
  height: 1.25rem;
  background: var(--bg);
  border-radius: 6px;
  overflow: hidden;
}

.bar {
  height: 100%;
  background: repeating-linear-gradient(
    -45deg,
    var(--accent),
    var(--accent) 8px,
    var(--accent-muted) 8px,
    var(--accent-muted) 16px
  );
  transition: width 0.15s ease;
}

.pct {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
}

.viz-row {
  margin: 1.25rem 0;
}

.strip {
  display: flex;
  gap: 4px;
  height: 28px;
  opacity: 0.35;
}

.strip.active {
  opacity: 1;
}

.strip .cell {
  flex: 1;
  border-radius: 4px;
  background: var(--chart-2);
}

.strip.active .cell {
  animation: pulse 0.8s ease-in-out infinite alternate;
}

@keyframes pulse {
  from {
    transform: scaleY(0.35);
    background: var(--chart-1);
  }
  to {
    transform: scaleY(1);
    background: var(--accent);
  }
}
</style>