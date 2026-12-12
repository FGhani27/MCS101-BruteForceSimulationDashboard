import { computed, onMounted, ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark'

const THEME_KEY = 'bf-dashboard-theme'
const CB_KEY = 'bf-dashboard-colorblind'

const mode = ref<ThemeMode>('light')
const colorBlind = ref(true)

function applyDom(theme: ThemeMode) {
  document.documentElement.setAttribute('data-theme', theme)
  document.documentElement.setAttribute('data-cb', colorBlind.value ? '1' : '0')
}

export function useTheme() {
  const isDark = computed(() => mode.value === 'dark')

  function setMode(next: ThemeMode) {
    mode.value = next
    localStorage.setItem(THEME_KEY, next)
    applyDom(next)
  }

  function toggleMode() {
    setMode(mode.value === 'light' ? 'dark' : 'light')
  }

  function setColorBlind(on: boolean) {
    colorBlind.value = on
    localStorage.setItem(CB_KEY, on ? '1' : '0')
    applyDom(mode.value)
  }

  onMounted(() => {
    const stored = localStorage.getItem(THEME_KEY) as ThemeMode | null
    if (stored === 'light' || stored === 'dark') mode.value = stored
    else if (window.matchMedia('(prefers-color-scheme: dark)').matches) mode.value = 'dark'
    colorBlind.value = localStorage.getItem(CB_KEY) !== '0'
    applyDom(mode.value)
  })

  watch(colorBlind, () => applyDom(mode.value))

  return { mode, isDark, colorBlind, setMode, toggleMode, setColorBlind }
}