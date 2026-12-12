<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()
const demoChars = 'abcdefghijklmnopqrstuvwxyz0123456789'
</script>

<template>
  <section id="intro" class="panel hero">
    <h2>{{ t.intro.title }}</h2>
    <p class="lead">{{ t.intro.body }}</p>
    <h3>{{ t.intro.whyTitle }}</h3>
    <ul class="list">
      <li v-for="(item, i) in t.intro.whyItems" :key="i">{{ item }}</li>
    </ul>
    <div class="brute-viz" aria-hidden="true">
      <span
        v-for="i in 12"
        :key="i"
        class="char"
        :style="{ animationDelay: `${(i - 1) * 0.12}s` }"
        >{{ demoChars[(i - 1) % demoChars.length] }}</span
      >
    </div>
  </section>

  <section id="proscons" class="panel">
    <h2>{{ t.proscons.title }}</h2>
    <div class="columns">
      <article class="card pro">
        <h3><span class="icon" aria-hidden="true">+</span> {{ t.proscons.pros }}</h3>
        <ul>
          <li v-for="(item, i) in t.proscons.proItems" :key="i">{{ item }}</li>
        </ul>
      </article>
      <article class="card con">
        <h3><span class="icon" aria-hidden="true">−</span> {{ t.proscons.cons }}</h3>
        <ul>
          <li v-for="(item, i) in t.proscons.conItems" :key="i">{{ item }}</li>
        </ul>
      </article>
    </div>
  </section>

  <section id="usecases" class="panel">
    <h2>{{ t.useCases.title }}</h2>
    <p class="lead">{{ t.useCases.intro }}</p>
    <div class="flow" aria-hidden="true">
      <span>keyspace</span>
      <span class="arrow">→</span>
      <span>guess</span>
      <span class="arrow">→</span>
      <span>verify</span>
    </div>
    <div class="cases">
      <article v-for="(item, i) in t.useCases.items" :key="i" class="case">
        <h3>{{ item.heading }}</h3>
        <p>{{ item.text }}</p>
      </article>
    </div>
    <p class="warn">{{ t.useCases.notFor }}</p>
  </section>
</template>

<style scoped>
.panel {
  padding: 1.5rem 1.25rem;
  max-width: 960px;
  margin: 0 auto;
}

.hero {
  padding-top: 2rem;
}

.lead {
  color: var(--text-muted);
  font-size: 1.05rem;
}

.list {
  padding-left: 1.25rem;
}

.list li {
  margin-bottom: 0.5rem;
}

.columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}

.card {
  border-radius: 12px;
  padding: 1.25rem;
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  box-shadow: var(--shadow);
}

.card.pro {
  border-top: 4px solid var(--success);
}

.card.con {
  border-top: 4px solid var(--warning);
}

.card h3 {
  margin-top: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.icon {
  display: inline-flex;
  width: 1.5rem;
  height: 1.5rem;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  font-weight: 800;
  background: var(--bg);
}

.cases {
  display: grid;
  gap: 1rem;
  margin-top: 1rem;
}

.case {
  padding: 1rem 1.25rem;
  border-left: 4px solid var(--accent);
  background: var(--bg-elevated);
  border-radius: 0 10px 10px 0;
}

.warn {
  margin-top: 1.5rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: color-mix(in srgb, var(--danger) 12%, transparent);
  border: 1px solid var(--danger);
  font-size: 0.9rem;
}

.brute-viz {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1.5rem;
  justify-content: center;
}

.brute-viz .char {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ui-monospace, monospace;
  font-weight: 700;
  background: var(--accent);
  color: var(--accent-contrast);
  border-radius: 6px;
  animation: flip 2.4s ease-in-out infinite;
}

@keyframes flip {
  0%,
  100% {
    transform: rotateY(0deg);
    opacity: 1;
  }
  50% {
    transform: rotateY(180deg);
    opacity: 0.65;
  }
}

.flow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem 1rem;
  margin: 1.25rem 0;
  padding: 1rem;
  border: 1px dashed var(--border);
  border-radius: 10px;
  font-weight: 600;
}

.flow .arrow {
  color: var(--chart-2);
  animation: nudge 1.2s ease-in-out infinite;
}

@keyframes nudge {
  50% {
    transform: translateX(4px);
  }
}
</style>