function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

function ChartCtor() {
  if (!window.Chart) throw new Error('Chart.js must be loaded before charts.js')
  return window.Chart
}

export function createLineChart(canvas, label, yAxisTitle) {
  const Chart = ChartCtor()
  return new Chart(canvas, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label,
          data: [],
          borderColor: cssVar('--chart-1'),
          backgroundColor: 'transparent',
          tension: 0.25,
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 0 },
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: {
          grid: { color: cssVar('--chart-grid') },
          ticks: { maxTicksLimit: 8, color: cssVar('--text-muted') },
        },
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: yAxisTitle,
            color: cssVar('--text-muted'),
          },
          grid: { color: cssVar('--chart-grid') },
          ticks: { color: cssVar('--text-muted') },
        },
      },
      plugins: {
        legend: {
          labels: { color: cssVar('--text'), usePointStyle: true },
        },
      },
    },
  })
}

export function refreshChartColors(chart) {
  if (!chart) return
  chart.data.datasets[0].borderColor = cssVar('--chart-1')
  chart.options.scales.x.grid.color = cssVar('--chart-grid')
  chart.options.scales.y.grid.color = cssVar('--chart-grid')
  chart.options.scales.y.title.color = cssVar('--text-muted')
  chart.options.scales.x.ticks.color = cssVar('--text-muted')
  chart.options.scales.y.ticks.color = cssVar('--text-muted')
  chart.options.plugins.legend.labels.color = cssVar('--text')
  chart.update('none')
}

export function pushChartPoint(chart, xLabel, value, maxPoints = 120) {
  chart.data.labels.push(xLabel)
  chart.data.datasets[0].data.push(value)
  if (chart.data.labels.length > maxPoints) {
    chart.data.labels.shift()
    chart.data.datasets[0].data.shift()
  }
  chart.update('none')
}

export function resetChart(chart) {
  chart.data.labels = []
  chart.data.datasets[0].data = []
  chart.update('none')
}