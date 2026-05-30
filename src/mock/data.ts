import type {
  AreaPassenger,
  TrendPoint,
  GateRecord,
  AlertItem,
  WeatherInfo,
  PredictionPoint,
  PredictionData,
  GateInfo,
  DashboardData,
} from '@/types'

const AREAS: { id: string; name: string; capacity: number; x: number; y: number }[] = [
  { id: 'main-entrance', name: '主入口', capacity: 5000, x: 50, y: 85 },
  { id: 'east-gate', name: '东门', capacity: 3000, x: 80, y: 55 },
  { id: 'west-gate', name: '西门', capacity: 3000, x: 20, y: 55 },
  { id: 'scenic-lake', name: '景观湖', capacity: 8000, x: 50, y: 50 },
  { id: 'ancient-temple', name: '古寺', capacity: 4000, x: 35, y: 30 },
  { id: 'peak-tower', name: '观峰塔', capacity: 2000, x: 65, y: 20 },
  { id: 'garden', name: '百花园', capacity: 6000, x: 25, y: 70 },
  { id: 'waterfall', name: '飞瀑区', capacity: 3500, x: 75, y: 35 },
]

const GATES: { gateId: string; areaId: string; areaName: string }[] = [
  { gateId: 'G001', areaId: 'main-entrance', areaName: '主入口' },
  { gateId: 'G002', areaId: 'main-entrance', areaName: '主入口' },
  { gateId: 'G003', areaId: 'east-gate', areaName: '东门' },
  { gateId: 'G004', areaId: 'east-gate', areaName: '东门' },
  { gateId: 'G005', areaId: 'west-gate', areaName: '西门' },
  { gateId: 'G006', areaId: 'west-gate', areaName: '西门' },
  { gateId: 'G007', areaId: 'scenic-lake', areaName: '景观湖' },
  { gateId: 'G008', areaId: 'ancient-temple', areaName: '古寺' },
  { gateId: 'G009', areaId: 'peak-tower', areaName: '观峰塔' },
  { gateId: 'G010', areaId: 'garden', areaName: '百花园' },
  { gateId: 'G011', areaId: 'waterfall', areaName: '飞瀑区' },
]

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function generateAreaData(): AreaPassenger[] {
  return AREAS.map((area) => {
    const ratio = Math.random()
    const count = Math.floor(area.capacity * ratio * 0.8)
    let congestionLevel: AreaPassenger['congestionLevel'] = 'low'
    let alertStatus: AreaPassenger['alertStatus'] = 'normal'

    if (ratio > 0.95) {
      congestionLevel = 'high'
      alertStatus = 'critical'
    } else if (ratio > 0.7) {
      congestionLevel = 'high'
      alertStatus = 'warning'
    } else if (ratio > 0.6) {
      congestionLevel = 'medium'
      alertStatus = 'normal'
    } else if (ratio > 0.3) {
      congestionLevel = 'medium'
      alertStatus = 'normal'
    } else {
      congestionLevel = 'low'
      alertStatus = 'normal'
    }

    return {
      areaId: area.id,
      areaName: area.name,
      count,
      capacity: area.capacity,
      congestionLevel,
      alertStatus,
      x: area.x,
      y: area.y,
    }
  })
}

function generateTrendData(): TrendPoint[] {
  const now = Date.now()
  const points: TrendPoint[] = []
  for (let i = 48; i >= 0; i--) {
    const ts = now - i * 30 * 60 * 1000
    const hour = new Date(ts).getHours()
    let base: number
    if (hour >= 8 && hour <= 11) base = 500 + (hour - 8) * 800
    else if (hour >= 12 && hour <= 14) base = 3000 + rand(0, 500)
    else if (hour >= 15 && hour <= 17) base = 2500 - (hour - 15) * 400
    else if (hour >= 18 && hour <= 20) base = 800 - (hour - 18) * 200
    else base = rand(50, 200)
    points.push({ timestamp: ts, count: Math.max(0, base + rand(-100, 100)) })
  }
  return points
}

function generatePredictionData(trendData: TrendPoint[]): PredictionData {
  const lastCount = trendData[trendData.length - 1]?.count ?? 2000
  const prediction: PredictionPoint[] = []
  const now = Date.now()
  let currentCount = lastCount
  for (let i = 1; i <= 12; i++) {
    const ts = now + i * 5 * 60 * 1000
    const change = rand(-80, 120)
    currentCount = Math.max(0, currentCount + change)
    prediction.push({ timestamp: ts, predictedCount: currentCount })
  }

  const upper = prediction.map((p) => p.predictedCount + rand(100, 300))
  const lower = prediction.map((p) => Math.max(0, p.predictedCount - rand(100, 300)))

  const peakIdx = prediction.reduce(
    (maxI, p, i, arr) => (p.predictedCount > arr[maxI].predictedCount ? i : maxI),
    0
  )

  return {
    prediction,
    confidence: { upper, lower },
    peakTime: prediction[peakIdx]?.timestamp,
    peakCount: prediction[peakIdx]?.predictedCount,
  }
}

function generateLatestRecords(): GateRecord[] {
  const now = Date.now()
  return Array.from({ length: 20 }, (_, i) => {
    const gate = GATES[rand(0, GATES.length - 1)]
    return {
      gateId: gate.gateId,
      areaId: gate.areaId,
      areaName: gate.areaName,
      timestamp: now - i * rand(2000, 8000),
      passengerCount: rand(1, 5),
      direction: Math.random() > 0.3 ? 'in' as const : 'out' as const,
    }
  }).sort((a, b) => b.timestamp - a.timestamp)
}

function generateAlerts(areaData: AreaPassenger[]): AlertItem[] {
  const alerts: AlertItem[] = []
  areaData.forEach((area) => {
    if (area.alertStatus === 'normal') return

    const ratio = area.count / area.capacity
    alerts.push({
      id: `alert-${area.areaId}-${area.alertStatus}-${Date.now()}`,
      type: area.alertStatus === 'critical' ? 'capacity' : 'congestion',
      level: area.alertStatus === 'critical' ? 'danger' : 'warning',
      alertStatus: area.alertStatus,
      message:
        area.alertStatus === 'critical'
          ? `${area.areaName}客流已达容量${Math.round(ratio * 100)}%，请立即疏导`
          : `${area.areaName}客流接近饱和(${Math.round(ratio * 100)}%)，请注意疏导`,
      areaId: area.areaId,
      areaName: area.areaName,
      timestamp: Date.now(),
      count: area.count,
      capacity: area.capacity,
    })
  })
  return alerts
}

function generateGateData(): GateInfo[] {
  return GATES.map((gate) => {
    const statuses: GateInfo['status'][] = ['normal', 'normal', 'normal', 'busy', 'busy', 'offline']
    return {
      gateId: gate.gateId,
      areaId: gate.areaId,
      areaName: gate.areaName,
      count: rand(10, 200),
      status: statuses[rand(0, statuses.length - 1)],
    }
  })
}

export function generateMockData(): DashboardData {
  const areaData = generateAreaData()
  const totalPassengers = areaData.reduce((sum, a) => sum + a.count, 0)
  const trendData = generateTrendData()
  const predictionData = generatePredictionData(trendData)

  return {
    totalPassengers,
    yesterdayTotal: totalPassengers + rand(-800, 1200),
    lastWeekTotal: totalPassengers + rand(-2000, 3000),
    areaData,
    trendData,
    predictionData,
    latestRecords: generateLatestRecords(),
    alerts: generateAlerts(areaData),
    weather: {
      temperature: rand(18, 32),
      condition: ['晴', '多云', '阴', '小雨'][rand(0, 3)],
      humidity: rand(40, 80),
    },
    gateData: generateGateData(),
    currentTime: Date.now(),
  }
}
