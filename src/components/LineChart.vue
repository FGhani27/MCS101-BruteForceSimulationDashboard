<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'vue-chartjs'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend
)

const props = defineProps<{
  labels: string[]
  values: number[]
  label: string
  yLabel: string
  secondSeries?: { label: string; values: number[] }
}>()

const gridColor = ref('rgba(0,0,0,0.1)')

function readCss() {
  const root = getComputedStyle(document.documentElement)
  gridColor.value = root.getPropertyValue('--chart-grid').trim() || 'rgba(0,0,0,0.1)'
}

let observer: MutationObserver | undefined

onMounted(() => {
  readCss()
  observer = new MutationObserver(readCss)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-cb'],
  })
})

onUnmounted(() => observer?.disconnect())

const chartData = computed(() => {
  const datasets = [
    {
      label: props.label,
      data: props.values,
      borderColor: getComputedStyle(document.documentElement)
        .getPropertyValue('--chart-1')
        .trim(),
      backgroundColor: 'transparent',
      tension: 0.25,
      pointRadius: props.values.length > 80 ? 0 : 3,
      borderWidth: 2,
      borderDash: [] as number[],
    },
  ]
  if (props.secondSeries) {
    datasets.push({
      label: props.secondSeries.label,
      data: props.secondSeries.values,
      borderColor: getComputedStyle(document.documentElement)
        .getPropertyValue('--chart-2')
        .trim(),
      backgroundColor: 'transparent',
      tension: 0.25,
      pointRadius: 0,
      borderWidth: 2,
      borderDash: [6, 4],
    })
  }
  return { labels: props.labels, datasets }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 0 },
  interaction: { mode: 'index' as const, intersect: false },
  scales: {
    x: {
      title: { display: !!props.yLabel, text: '' },
      grid: { color: gridColor.value },
      ticks: { maxTicksLimit: 8, color: getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() },
    },
    y: {
      title: {
        display: true,
        text: props.yLabel,
        color: getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim(),
      },
      grid: { color: gridColor.value },
      ticks: { color: getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() },
      beginAtZero: true,
    },
  },
  plugins: {
    legend: {
      labels: {
        color: getComputedStyle(document.documentElement).getPropertyValue('--text').trim(),
        usePointStyle: true,
      },
    },
  },
}))

watch(
  () => [props.labels.length, props.values.length],
  () => readCss()
)
</script>

<template>
  <div class="chart-wrap" role="img" :aria-label="label">
    <Line :data="chartData" :options="chartOptions" />
  </div>
</template>

<style scoped>
.chart-wrap {
  position: relative;
  height: 280px;
  width: 100%;
}
</style>