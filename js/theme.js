const THEME_KEY = 'bf-dashboard-theme'
const CB_KEY = 'bf-dashboard-colorblind'

export function initTheme(themeSelect, cbToggle, onThemeChange) {
  const stored = localStorage.getItem(THEME_KEY)
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const theme = stored === 'light' || stored === 'dark' ? stored : prefersDark ? 'dark' : 'light'
  const cb = localStorage.getItem(CB_KEY) !== '0'

  themeSelect.value = theme
  cbToggle.checked = cb
  applyTheme(theme, cb)
  onThemeChange?.()

  themeSelect.addEventListener('change', () => {
    const next = themeSelect.value
    localStorage.setItem(THEME_KEY, next)
    applyTheme(next, cbToggle.checked)
    onThemeChange?.()
  })

  cbToggle.addEventListener('change', () => {
    localStorage.setItem(CB_KEY, cbToggle.checked ? '1' : '0')
    applyTheme(themeSelect.value, cbToggle.checked)
    onThemeChange?.()
  })
}

export function applyTheme(mode, colorBlind) {
  document.documentElement.setAttribute('data-theme', mode)
  document.documentElement.setAttribute('data-cb', colorBlind ? '1' : '0')
}