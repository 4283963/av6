import { useState, useEffect } from 'react'
import { useDashboardStore } from '@/store/useDashboardStore'

function formatTime(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const ss = String(date.getSeconds()).padStart(2, '0')
  return `${y}年${m}月${d}日 ${hh}:${mm}:${ss}`
}

export default function HeaderBar() {
  const [now, setNow] = useState(new Date())
  const { data } = useDashboardStore()

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const { weather } = data

  return (
    <header
      className="relative w-full h-16 flex items-center justify-between px-8 z-10"
      style={{
        background: 'linear-gradient(180deg, rgba(10,22,40,0.95) 0%, rgba(10,22,40,0.7) 100%)',
      }}
    >
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, #00d4ff, transparent)' }}
      />

      <div className="flex items-center gap-3">
        <h1
          className="font-orbitron text-xl font-bold tracking-wider text-cyber-blue"
          style={{ textShadow: '0 0 20px rgba(0, 212, 255, 0.6), 0 0 40px rgba(0, 212, 255, 0.3)' }}
        >
          景区客流监控大屏
        </h1>
      </div>

      <div className="font-orbitron text-base tracking-widest text-cyber-blue/80">
        {formatTime(now)}
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-sm text-cyber-text font-noto">
          <span>{weather.temperature}°C</span>
          <span className="text-cyber-text-dim">|</span>
          <span>{weather.condition}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-cyber-text font-noto">
          <span className="cyber-dot-green animate-pulse-glow" />
          <span>系统在线</span>
        </div>
      </div>
    </header>
  )
}
