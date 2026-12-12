<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
import ContentSections from '@/components/ContentSections.vue'
import IterationSimulation from '@/components/IterationSimulation.vue'
import PasswordCrackSim from '@/components/PasswordCrackSim.vue'
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()
</script>

<template>
  <div class="app">
    <AppHeader />
    <main>
      <ContentSections />
      <IterationSimulation />
      <PasswordCrackSim />
    </main>
    <footer>{{ t.footer }}</footer>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex: 1;
}

footer {
  text-align: center;
  padding: 1.5rem 1rem 2rem;
  font-size: 0.85rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border);
}
</style>