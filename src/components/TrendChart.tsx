import ReactECharts from 'echarts-for-react'
import { useDashboardStore } from '@/store/useDashboardStore'
import BorderBox from './BorderBox'

export default function TrendChart() {
  const trendData = useDashboardStore((s) => s.data.trendData)

  const times = trendData.map((p) => {
    const d = new Date(p.timestamp)
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  })
  const counts = trendData.map((p) => p.count)

  const option = {
    backgroundColor: 'transparent',
    title: {
      text: '24小时客流趋势',
      left: 10,
      top: 5,
      textStyle: { color: '#7ab8d4', fontSize: 12, fontWeight: 'normal' },
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10,22,40,0.9)',
      borderColor: '#0e3a5c',
      textStyle: { color: '#c0dce8', fontSize: 12 },
      formatter: (params: any) => {
        const p = params[0]
        return `${p.axisValue}<br/>客流: <b>${p.value}</b>`
      },
    },
    grid: { left: 50, right: 20, top: 30, bottom: 30 },
    xAxis: {
      type: 'category',
      data: times,
      axisLine: { lineStyle: { color: '#5a7a94' } },
      axisLabel: { color: '#5a7a94', fontSize: 10, interval: 5 },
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
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: {
          width: 2,
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: '#0088aa' },
              { offset: 1, color: '#00d4ff' },
            ],
          },
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0,212,255,0.3)' },
              { offset: 1, color: 'rgba(0,212,255,0.05)' },
            ],
          },
        },
        data: counts,
      },
    ],
  }

  return (
    <BorderBox title="客流趋势">
      <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
    </BorderBox>
  )
}
