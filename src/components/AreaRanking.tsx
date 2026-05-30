import ReactECharts from 'echarts-for-react'
import { useDashboardStore } from '@/store/useDashboardStore'
import BorderBox from './BorderBox'

export default function AreaRanking() {
  const areaData = useDashboardStore((s) => s.data.areaData)

  const sorted = [...areaData].sort((a, b) => a.count - b.count)
  const names = sorted.map((a) => a.areaName)
  const counts = sorted.map((a) => a.count)

  const barColors = sorted.map((_, i) => {
    const rank = sorted.length - i
    if (rank <= 3) {
      return {
        type: 'linear',
        x: 0, y: 0, x2: 1, y2: 0,
        colorStops: [
          { offset: 0, color: '#ffa502' },
          { offset: 1, color: '#cc7a00' },
        ],
      }
    }
    return {
      type: 'linear',
      x: 0, y: 0, x2: 1, y2: 0,
      colorStops: [
        { offset: 0, color: '#0088aa' },
        { offset: 1, color: '#004466' },
      ],
    }
  })

  const option = {
    backgroundColor: 'transparent',
    title: {
      text: '区域客流排行',
      left: 10,
      top: 5,
      textStyle: { color: '#7ab8d4', fontSize: 12, fontWeight: 'normal' },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(10,22,40,0.9)',
      borderColor: '#0e3a5c',
      textStyle: { color: '#c0dce8', fontSize: 12 },
    },
    grid: { left: 70, right: 40, top: 30, bottom: 20 },
    xAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#5a7a94' } },
      axisLabel: { color: '#5a7a94', fontSize: 10 },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#1a2a3c', type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: names,
      axisLine: { lineStyle: { color: '#5a7a94' } },
      axisLabel: { color: '#5a7a94', fontSize: 11 },
      axisTick: { show: false },
      splitLine: { show: false },
    },
    series: [
      {
        type: 'bar',
        barWidth: '55%',
        data: counts.map((v, i) => ({
          value: v,
          itemStyle: { color: barColors[i] },
        })),
        label: {
          show: true,
          position: 'right',
          color: '#8ab4c8',
          fontSize: 10,
        },
      },
    ],
  }

  return (
    <BorderBox title="热门排行">
      <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
    </BorderBox>
  )
}
