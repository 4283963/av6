import ReactECharts from 'echarts-for-react'
import { useDashboardStore } from '@/store/useDashboardStore'
import BorderBox from './BorderBox'

function formatTime(ts: number) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function PredictionChart() {
  const trendData = useDashboardStore((s) => s.data.trendData)
  const predictionData = useDashboardStore((s) => s.data.predictionData)

  const recent = trendData.slice(-6)
  const prediction = predictionData.prediction
  const { upper, lower } = predictionData.confidence

  const allTimes = [
    ...recent.map((p) => formatTime(p.timestamp)),
    ...prediction.map((p) => formatTime(p.timestamp)),
  ]
  const historicalCounts = [
    ...recent.map((p) => p.count),
    ...new Array(prediction.length).fill(null),
  ]
  const predictedCounts = [
    ...new Array(recent.length - 1).fill(null),
    recent[recent.length - 1]?.count,
    ...prediction.map((p) => p.predictedCount),
  ]
  const upperBand = [
    ...new Array(recent.length - 1).fill(null),
    recent[recent.length - 1]?.count,
    ...upper,
  ]
  const lowerBand = [
    ...new Array(recent.length - 1).fill(null),
    recent[recent.length - 1]?.count,
    ...lower,
  ]

  const peakIdx = predictionData.peakTime
    ? prediction.findIndex((p) => p.timestamp === predictionData.peakTime)
    : -1

  const markPoint =
    peakIdx >= 0
      ? {
          data: [
            {
              coord: [recent.length + peakIdx, predictionData.peakCount],
              symbol: 'pin',
              symbolSize: 36,
              itemStyle: { color: '#ffa502' },
              label: { show: true, fontSize: 9, color: '#fff', formatter: '峰值' },
            },
          ],
        }
      : {}

  const option = {
    backgroundColor: 'transparent',
    title: {
      text: '未来1小时预测',
      left: 10,
      top: 5,
      textStyle: { color: '#7ab8d4', fontSize: 12, fontWeight: 'normal' },
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10,22,40,0.9)',
      borderColor: '#0e3a5c',
      textStyle: { color: '#c0dce8', fontSize: 12 },
    },
    grid: { left: 50, right: 20, top: 30, bottom: 30 },
    xAxis: {
      type: 'category',
      data: allTimes,
      axisLine: { lineStyle: { color: '#5a7a94' } },
      axisLabel: { color: '#5a7a94', fontSize: 10 },
      axisTick: { show: false },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#5a7a94' } },
      axisLabel: { color: '#5a7a94', fontSize: 10 },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#1a2a3c', type: 'dashed' } },
    },
    series: [
      {
        name: '置信上界',
        type: 'line',
        symbol: 'none',
        lineStyle: { opacity: 0 },
        areaStyle: { color: 'transparent' },
        stack: 'confidence',
        data: upperBand,
      },
      {
        name: '置信区间',
        type: 'line',
        symbol: 'none',
        lineStyle: { opacity: 0 },
        areaStyle: { color: 'rgba(0,212,255,0.1)' },
        stack: 'confidence',
        data: lowerBand.map((v, i) => {
          const u = upperBand[i]
          return u != null && v != null ? u - v : null
        }),
      },
      {
        name: '历史客流',
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#00d4ff', width: 2 },
        data: historicalCounts,
      },
      {
        name: '预测客流',
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#ffa502', width: 2, type: 'dashed' },
        markPoint,
        data: predictedCounts,
      },
    ],
  }

  return (
    <BorderBox title="客流预测">
      <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
    </BorderBox>
  )
}
