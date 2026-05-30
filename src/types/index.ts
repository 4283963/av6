export interface AreaPassenger {
  areaId: string
  areaName: string
  count: number
  capacity: number
  congestionLevel: 'low' | 'medium' | 'high'
  alertStatus: 'normal' | 'warning' | 'critical'
  x: number
  y: number
}

export interface TrendPoint {
  timestamp: number
  count: number
}

export interface GateRecord {
  gateId: string
  areaId: string
  areaName: string
  timestamp: number
  passengerCount: number
  direction: 'in' | 'out'
}

export interface AlertItem {
  id: string
  type: 'congestion' | 'capacity' | 'prediction'
  level: 'warning' | 'danger'
  alertStatus: 'normal' | 'warning' | 'critical'
  message: string
  areaId: string
  areaName: string
  timestamp: number
  count: number
  capacity: number
}

export interface WeatherInfo {
  temperature: number
  condition: string
  humidity: number
}

export interface PredictionPoint {
  timestamp: number
  predictedCount: number
}

export interface PredictionData {
  prediction: PredictionPoint[]
  confidence: {
    upper: number[]
    lower: number[]
  }
  peakTime?: number
  peakCount?: number
}

export interface GateInfo {
  gateId: string
  areaId: string
  areaName: string
  count: number
  status: 'normal' | 'busy' | 'offline'
}

export interface DashboardData {
  totalPassengers: number
  yesterdayTotal: number
  lastWeekTotal: number
  areaData: AreaPassenger[]
  trendData: TrendPoint[]
  predictionData: PredictionData
  latestRecords: GateRecord[]
  alerts: AlertItem[]
  weather: WeatherInfo
  gateData: GateInfo[]
  currentTime: number
}
