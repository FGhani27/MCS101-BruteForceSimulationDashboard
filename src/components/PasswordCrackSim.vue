<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from '@/composables/useI18n'
import {
  CHARSET_LOWER,
  indexToCandidate,
  isValidDemoPassword,
  passwordToIndex,
  searchPasswordBatch,
} from '@/lib/bruteForce'
import LineChart from '@/components/LineChart.vue'

const { t } = useI18n()

const password = ref('ace')
const running = ref(false)
const attempts = ref(0)
const lastCandidate = ref('')
const status = ref<'idle' | 'found' | 'stopped' | 'impossible'>('idle')
const chartLabels = ref<string[]>([])
const chartAttempts = ref<number[]>([])

let startTime = 0
let stopRequested = false
let rafId = 0
let searchFrom = 0

const valid = computed(() => isValidDemoPassword(password.value))
const theoretical = computed(() =>
  valid.value ? passwordToIndex(password.value, CHARSET_LOWER) + 1 : null
)

function tick() {
  if (!running.value) return
  if (stopRequested) {
    status.value = 'stopped'
    running.value = false
    return
  }

  const result = searchPasswordBatch(password.value, CHARSET_LOWER, searchFrom, 25_000)
  searchFrom = result.attempts
  attempts.value = result.attempts
  lastCandidate.value = result.lastCandidate

  const sec = (performance.now() - startTime) / 1000
  if (chartLabels.value.length === 0 || sec - parseFloat(chartLabels.value.at(-1)!) >= 0.2) {
    chartLabels.value.push(sec.toFixed(2))
    chartAttempts.value.push(attempts.value)
    if (chartLabels.value.length > 120) {
      chartLabels.value.shift()
      chartAttempts.value.shift()
    }
  }

  if (result.state === 'found') {
    status.value = 'found'
    running.value = false
    return
  }
  if (result.state === 'exhausted') {
    status.value = 'impossible'
    running.value = false
    return
  }

  rafId = requestAnimationFrame(tick)
}

function run() {
  if (!valid.value) return
  stopRequested = false
  running.value = true
  status.value = 'idle'
  attempts.value = 0
  searchFrom = 0
  lastCandidate.value = indexToCandidate(0, CHARSET_LOWER)
  chartLabels.value = []
  chartAttempts.value = []
  startTime = performance.now()
  cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(tick)
}

function stop() {
  stopRequested = true
}

onUnmounted(() => cancelAnimationFrame(rafId))
</script>

<template>
  <section id="crack" class="panel">
    <h2>{{ t.crack.title }}</h2>
    <p class="lead">{{ t.crack.desc }}</p>
    <p class="hint">{{ t.crack.maxLen }}</p>

    <div class="grid">
      <label>
        {{ t.crack.password }}
        <input
          v-model="password"
          type="text"
          autocomplete="off"
          spellcheck="false"
          :placeholder="t.crack.placeholder"
          :disabled="running"
          maxlength="8"
        />
      </label>
    </div>
    <p v-if="password && !valid" class="err" role="alert">{{ t.crack.invalid }}</p>

    <div class="actions">
      <button type="button" class="primary" :disabled="running || !valid" @click="run">
        {{ t.crack.start }}
      </button>
      <button type="button" :disabled="!running" @click="stop">{{ t.crack.stop }}</button>
    </div>

    <div v-if="status === 'found'" class="banner ok" role="status">
      {{ t.crack.found }}: <code>{{ password }}</code>
    </div>
    <div v-else-if="status === 'stopped'" class="banner warn" role="status">
      {{ t.crack.notFound }}
    </div>

    <div class="stats" aria-live="polite">
      <div class="stat">
        <span class="k">{{ t.crack.iterations }}</span>
        <strong class="mono">{{ attempts ? attempts.toLocaleString() : '—' }}</strong>
      </div>
      <div class="stat">
        <span class="k">{{ t.crack.theoretical }}</span>
        <strong class="mono">{{
          theoretical != null ? theoretical.toLocaleString() : '—'
        }}</strong>
      </div>
      <div class="stat wide">
        <span class="k">{{ t.simulate.candidate }}</span>
        <strong class="mono">{{ lastCandidate || '—' }}</strong>
      </div>
    </div>

    <div class="wheel" aria-hidden="true" :class="{ spin: running }">
      <span v-for="i in 8" :key="i" />
    </div>

    <h3>{{ t.crack.chartTitle }}</h3>
  <LineChart
      v-if="chartAttempts.length"
      :labels="chartLabels"
      :values="chartAttempts"
      :label="t.crack.chartY"
      :y-label="t.crack.chartY"
    />
    <p v-else class="empty">{{ t.crack.empty }}</p>
  </section>
</template>

<style scoped>
.panel {
  padding: 1.5rem 1.25rem 2.5rem;
  max-width: 960px;
  margin: 0 auto;
}

.lead,
.hint {
  color: var(--text-muted);
}

.hint {
  font-size: 0.85rem;
}

.grid {
  margin: 1rem 0;
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-weight: 600;
  max-width: 280px;
}

input {
  padding: 0.5rem 0.6rem;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  color: var(--text);
  font-family: ui-monospace, Consolas, monospace;
}

.err {
  color: var(--danger);
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 0.5rem;
  margin: 1rem 0;
}

button {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  font-weight: 600;
  cursor: pointer;
  color: var(--text);
}

button.primary {
  background: var(--accent);
  color: var(--accent-contrast);
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.banner {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  font-weight: 600;
}

.banner.ok {
  background: color-mix(in srgb, var(--success) 15%, var(--bg-elevated));
  border: 1px solid var(--success);
}

.banner.warn {
  background: color-mix(in srgb, var(--warning) 15%, var(--bg-elevated));
  border: 1px solid var(--warning);
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.stat {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 0.75rem;
}

.stat.wide {
  grid-column: 1 / -1;
}

.k {
  display: block;
  font-size: 0.72rem;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 0.35rem;
}

.mono {
  font-family: ui-monospace, Consolas, monospace;
}

.wheel {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin: 1rem 0;
  height: 32px;
}

.wheel span {
  width: 10px;
  border-radius: 50%;
  background: var(--chart-1);
  opacity: 0.35;
}

.wheel.spin span {
  opacity: 1;
  animation: bounce 0.6s ease-in-out infinite;
}

.wheel.spin span:nth-child(odd) {
  background: var(--chart-2);
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.empty {
  color: var(--text-muted);
  font-style: italic;
}
</style>