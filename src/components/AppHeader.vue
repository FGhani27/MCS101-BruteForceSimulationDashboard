<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'
import { useTheme } from '@/composables/useTheme'
import type { Locale } from '@/i18n/messages'

const { t, locale, setLocale } = useI18n()
const { mode, colorBlind, setMode, setColorBlind } = useTheme()

const nav = [
  { id: 'intro', key: 'intro' as const },
  { id: 'proscons', key: 'proscons' as const },
  { id: 'simulate', key: 'simulate' as const },
  { id: 'usecases', key: 'useCases' as const },
  { id: 'crack', key: 'crack' as const },
]
</script>

<template>
  <header class="header">
    <div class="brand">
      <div class="logo" aria-hidden="true">
        <span class="ring" />
        <span class="core" />
      </div>
      <div>
        <h1>{{ t.appTitle }}</h1>
        <p class="subtitle">{{ t.appSubtitle }}</p>
      </div>
    </div>
    <nav class="nav" :aria-label="t.lang">
      <a v-for="item in nav" :key="item.id" :href="`#${item.id}`">{{ t.nav[item.key] }}</a>
    </nav>
    <div class="controls">
      <label class="control">
        <span class="label">{{ t.lang }}</span>
        <select
          :value="locale"
          @change="setLocale(($event.target as HTMLSelectElement).value as Locale)"
        >
          <option value="id">Bahasa Indonesia</option>
          <option value="en">English</option>
        </select>
      </label>
      <label class="control">
        <span class="label">{{ t.theme }}</span>
        <select
          :value="mode"
          @change="setMode(($event.target as HTMLSelectElement).value as 'light' | 'dark')"
        >
          <option value="light">{{ t.themeLight }}</option>
          <option value="dark">{{ t.themeDark }}</option>
        </select>
      </label>
      <label class="control toggle">
        <input type="checkbox" :checked="colorBlind" @change="setColorBlind(($event.target as HTMLInputElement).checked)" />
        <span>{{ t.colorBlind }}</span>
      </label>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
  align-items: flex-end;
  justify-content: space-between;
  padding: 1.5rem 1.25rem 1rem;
  border-bottom: 1px solid var(--border);
  background: var(--bg-elevated);
  box-shadow: var(--shadow);
  position: sticky;
  top: 0;
  z-index: 10;
}

.brand {
  display: flex;
  gap: 1rem;
  align-items: center;
  min-width: 240px;
}

.brand h1 {
  margin: 0;
  font-size: 1.35rem;
}

.subtitle {
  margin: 0.2rem 0 0;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.logo {
  position: relative;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
}

.ring {
  position: absolute;
  inset: 0;
  border: 2px dashed var(--warning);
  border-radius: 50%;
  animation: spin 12s linear infinite;
}

.core {
  position: absolute;
  inset: 10px;
  background: var(--accent);
  border-radius: 8px;
  box-shadow: inset 0 0 0 2px var(--accent-contrast);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem 1rem;
}

.nav a {
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text);
  padding: 0.25rem 0;
  border-bottom: 2px solid transparent;
}

.nav a:hover {
  border-bottom-color: var(--accent);
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
  align-items: center;
}

.control {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.control select {
  padding: 0.35rem 0.5rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
}

.toggle {
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.8rem;
}
</style>