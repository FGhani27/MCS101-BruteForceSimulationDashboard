import { messages } from './messages.js'
import { APP_VERSION } from './version.js'
import { initTheme } from './theme.js'
import {
  CHARSET_LOWER,
  getCharset,
  indexToCandidate,
  isValidDemoPassword,
  passwordToIndex,
  runBatch,
  searchPasswordBatch,
} from './bruteForce.js'
import {
  createLineChart,
  pushChartPoint,
  refreshChartColors,
  resetChart,
} from './charts.js'

const LOCALE_KEY = 'bf-dashboard-locale'
const DEMO_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789'

let locale = localStorage.getItem(LOCALE_KEY) || 'id'

function t() {
  return messages[locale]
}

function get(obj, path) {
  return path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj)
}

function applyI18n() {
  const m = t()
  document.documentElement.lang = locale === 'id' ? 'id' : 'en'
  document.title = m.appTitle
  document.getElementById('app-title').textContent = m.appTitle
  document.getElementById('app-subtitle').textContent = m.appSubtitle
  document.getElementById('app-version').textContent = `v${APP_VERSION}`

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n')
    const val = get(m, key)
    if (typeof val === 'string') el.textContent = val
  })

  const nav = document.getElementById('main-nav')
  nav.innerHTML = ''
  const links = [
    ['intro', m.nav.intro],
    ['proscons', m.nav.proscons],
    ['simulate', m.nav.simulate],
    ['usecases', m.nav.useCases],
    ['crack', m.nav.crack],
  ]
  for (const [id, label] of links) {
    const a = document.createElement('a')
    a.href = `#${id}`
    a.textContent = label
    nav.appendChild(a)
  }

  const why = document.getElementById('intro-why-list')
  why.innerHTML = m.intro.whyItems.map((li) => `<li>${li}</li>`).join('')

  document.getElementById('pro-list').innerHTML = m.proscons.proItems.map((li) => `<li>${li}</li>`).join('')
  document.getElementById('con-list').innerHTML = m.proscons.conItems.map((li) => `<li>${li}</li>`).join('')

  const cases = document.getElementById('use-cases')
  cases.innerHTML = m.useCases.items
    .map((item) => `<article class="case"><h3>${item.heading}</h3><p>${item.text}</p></article>`)
    .join('')

  const viz = document.getElementById('brute-viz')
  viz.innerHTML = Array.from({ length: 12 }, (_, i) => {
    const ch = DEMO_CHARS[i % DEMO_CHARS.length]
    return `<span class="char" style="animation-delay:${i * 0.12}s">${ch}</span>`
  }).join('')

  const crackPw = document.getElementById('crack-pw')
  crackPw.placeholder = m.crack.placeholder

  if (!simRunning) {
    simStartBtn.textContent = m.simulate.start
    simPauseBtn.textContent = m.simulate.pause
    simResumeBtn.textContent = m.simulate.resume
    simResetBtn.textContent = m.simulate.reset
  }
}

const localeSelect = document.getElementById('locale-select')
localeSelect.value = locale
localeSelect.addEventListener('change', () => {
  locale = localeSelect.value
  localStorage.setItem(LOCALE_KEY, locale)
  applyI18n()
  if (simChart) simChart.data.datasets[0].label = t().simulate.chartY
  if (crackChart) crackChart.data.datasets[0].label = t().crack.chartY
  refreshChartColors(simChart)
  refreshChartColors(crackChart)
})

const strip = document.getElementById('sim-strip')
strip.innerHTML = Array.from({ length: 24 }, (_, i) => {
  return `<span class="cell" style="animation-delay:${i * 0.05}s"></span>`
}).join('')

const wheel = document.getElementById('crack-wheel')
wheel.innerHTML = Array.from({ length: 8 }, () => '<span></span>').join('')

let simChart = createLineChart(
  document.getElementById('sim-chart'),
  t().simulate.chartY,
  t().simulate.chartY
)
let crackChart = createLineChart(
  document.getElementById('crack-chart'),
  t().crack.chartY,
  t().crack.chartY
)

initTheme(document.getElementById('theme-select'), document.getElementById('cb-toggle'), () => {
  refreshChartColors(simChart)
  refreshChartColors(crackChart)
})

const simMax = document.getElementById('sim-max')
const simCharset = document.getElementById('sim-charset')
const simStartBtn = document.getElementById('sim-start')
const simPauseBtn = document.getElementById('sim-pause')
const simResumeBtn = document.getElementById('sim-resume')
const simResetBtn = document.getElementById('sim-reset')
const simBar = document.getElementById('sim-bar')
const simPct = document.getElementById('sim-pct')
const simIndexEl = document.getElementById('sim-index')
const simCandidateEl = document.getElementById('sim-candidate')
const simSpeedEl = document.getElementById('sim-speed')
const simElapsedEl = document.getElementById('sim-elapsed')

let simRunning = false
let simPaused = false
let simIndex = 0
let simStartTime = 0
let simPauseAccum = 0
let simPauseStarted = 0
let simRaf = 0

function setSimControls() {
  const running = simRunning
  simMax.disabled = running
  simCharset.disabled = running
  simStartBtn.disabled = running
  simResetBtn.disabled = running
  simPauseBtn.disabled = !running || simPaused
  simResumeBtn.disabled = !running || !simPaused
  strip.classList.toggle('active', running && !simPaused)
}

function simTick() {
  if (!simRunning || simPaused) return
  const maxIterations = Number(simMax.value) || 0
  const charset = getCharset(simCharset.value)
  const now = performance.now()
  const elapsedMs = now - simStartTime - simPauseAccum

  const batch = Math.min(50_000, maxIterations - simIndex)
  if (batch <= 0) {
    simRunning = false
    setSimControls()
    return
  }

  const before = performance.now()
  const result = runBatch(simIndex, batch, charset, maxIterations)
  const dt = performance.now() - before
  simIndex = result.nextIndex
  const candidate =
    result.lastCandidate || indexToCandidate(Math.max(0, simIndex - 1), charset)

  const progress = maxIterations ? Math.min(100, (simIndex / maxIterations) * 100) : 0
  simBar.style.width = `${progress}%`
  simPct.textContent = `${progress.toFixed(1)}%`
  simIndexEl.textContent = simIndex.toLocaleString(locale === 'id' ? 'id-ID' : 'en-US')
  simCandidateEl.textContent = candidate
  const sec = elapsedMs / 1000
  simElapsedEl.textContent = `${sec.toFixed(2)}s`
  const avgSpeed = sec > 0 ? Math.round(simIndex / sec) : 0
  simSpeedEl.textContent = avgSpeed.toLocaleString(locale === 'id' ? 'id-ID' : 'en-US')

  const instant = batch / (dt / 1000)
  const lastLabel = simChart.data.labels.at(-1)
  if (!lastLabel || sec - parseFloat(lastLabel) >= 0.25) {
    pushChartPoint(simChart, sec.toFixed(2), Math.round(instant))
  }

  if (result.done) {
    simRunning = false
    setSimControls()
    return
  }
  simRaf = requestAnimationFrame(simTick)
}

function simStart() {
  simResetInternal(false)
  simRunning = true
  simPaused = false
  simStartTime = performance.now()
  simPauseAccum = 0
  setSimControls()
  simRaf = requestAnimationFrame(simTick)
}

function simPause() {
  simPaused = true
  simPauseStarted = performance.now()
  cancelAnimationFrame(simRaf)
  setSimControls()
}

function simResume() {
  simPauseAccum += performance.now() - simPauseStarted
  simPaused = false
  setSimControls()
  simRaf = requestAnimationFrame(simTick)
}

function simResetInternal(clearChart) {
  simRunning = false
  simPaused = false
  cancelAnimationFrame(simRaf)
  simIndex = 0
  const charset = getCharset(simCharset.value)
  simCandidateEl.textContent = indexToCandidate(0, charset)
  simBar.style.width = '0%'
  simPct.textContent = '0%'
  simIndexEl.textContent = '0'
  simSpeedEl.textContent = '0'
  simElapsedEl.textContent = '0.00s'
  if (clearChart) resetChart(simChart)
  setSimControls()
}

simStartBtn.addEventListener('click', simStart)
simPauseBtn.addEventListener('click', simPause)
simResumeBtn.addEventListener('click', simResume)
simResetBtn.addEventListener('click', () => simResetInternal(true))

const crackPw = document.getElementById('crack-pw')
const crackErr = document.getElementById('crack-err')
const crackStart = document.getElementById('crack-start')
const crackStop = document.getElementById('crack-stop')
const crackFound = document.getElementById('crack-found')
const crackStopped = document.getElementById('crack-stopped')
const crackAttempts = document.getElementById('crack-attempts')
const crackTheory = document.getElementById('crack-theory')
const crackCandidate = document.getElementById('crack-candidate')
const crackEmpty = document.getElementById('crack-empty')

let crackRunning = false
let crackStopFlag = false
let crackFrom = 0
let crackStartTime = 0
let crackRaf = 0

function updateCrackTheory() {
  const pw = crackPw.value
  if (isValidDemoPassword(pw)) {
    crackTheory.textContent = (passwordToIndex(pw, CHARSET_LOWER) + 1).toLocaleString(
      locale === 'id' ? 'id-ID' : 'en-US'
    )
    crackErr.classList.add('hidden')
    crackStart.disabled = crackRunning
  } else {
    crackTheory.textContent = '—'
    crackErr.classList.toggle('hidden', !pw)
    crackStart.disabled = true
  }
}

crackPw.addEventListener('input', updateCrackTheory)

function crackTick() {
  if (!crackRunning) return
  if (crackStopFlag) {
    crackRunning = false
    crackStopped.classList.remove('hidden')
    wheel.classList.remove('spin')
    crackStart.disabled = false
    crackStop.disabled = true
    crackPw.disabled = false
    return
  }

  const pw = crackPw.value
  const result = searchPasswordBatch(pw, CHARSET_LOWER, crackFrom, 25_000)
  crackFrom = result.attempts
  crackAttempts.textContent = result.attempts.toLocaleString(locale === 'id' ? 'id-ID' : 'en-US')
  crackCandidate.textContent = result.lastCandidate
  crackEmpty.classList.add('hidden')

  const sec = (performance.now() - crackStartTime) / 1000
  const lastLabel = crackChart.data.labels.at(-1)
  if (!lastLabel || sec - parseFloat(lastLabel) >= 0.2) {
    pushChartPoint(crackChart, sec.toFixed(2), result.attempts)
  }

  if (result.state === 'found') {
    crackRunning = false
    wheel.classList.remove('spin')
    crackFound.classList.remove('hidden')
    crackFound.textContent = `${t().crack.found}: ${pw}`
    crackStart.disabled = false
    crackStop.disabled = true
    crackPw.disabled = false
    return
  }
  if (result.state === 'exhausted') {
    crackRunning = false
    wheel.classList.remove('spin')
    crackStart.disabled = false
    crackStop.disabled = true
    crackPw.disabled = false
    return
  }

  crackRaf = requestAnimationFrame(crackTick)
}

function crackRun() {
  if (!isValidDemoPassword(crackPw.value)) return
  crackStopFlag = false
  crackRunning = true
  crackFrom = 0
  crackStartTime = performance.now()
  crackFound.classList.add('hidden')
  crackStopped.classList.add('hidden')
  resetChart(crackChart)
  crackEmpty.classList.add('hidden')
  wheel.classList.add('spin')
  crackStart.disabled = true
  crackStop.disabled = false
  crackPw.disabled = true
  crackCandidate.textContent = indexToCandidate(0, CHARSET_LOWER)
  crackAttempts.textContent = '0'
  cancelAnimationFrame(crackRaf)
  crackRaf = requestAnimationFrame(crackTick)
}

crackStart.addEventListener('click', crackRun)
crackStop.addEventListener('click', () => {
  crackStopFlag = true
})

applyI18n()
updateCrackTheory()
simResetInternal(true)