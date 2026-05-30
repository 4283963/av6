import { useState, useEffect, useRef } from 'react'
import { useDashboardStore } from '@/store/useDashboardStore'

function formatNumber(n: number): string {
  return n.toLocaleString()
}

function calcPercent(current: number, previous: number): { value: string; isUp: boolean } {
  if (previous === 0) return { value: '0.0', isUp: true }
  const diff = ((current - previous) / previous) * 100
  return { value: Math.abs(diff).toFixed(1), isUp: diff >= 0 }
}

export default function PassengerCounter() {
  const { data } = useDashboardStore()
  const { totalPassengers, yesterdayTotal, lastWeekTotal } = data

  const [displayValue, setDisplayValue] = useState(totalPassengers)
  const [isRolling, setIsRolling] = useState(false)
  const prevRef = useRef(totalPassengers)
  const animFrameRef = useRef<number>(0)

  useEffect(() => {
    const prev = prevRef.current
    if (prev === totalPassengers) return

    prevRef.current = totalPassengers
    setIsRolling(true)

    const duration = 600
    const start = performance.now()
    const from = prev
    const to = totalPassengers

    function animate(now: number) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(from + (to - from) * eased)
      setDisplayValue(current)

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate)
      } else {
        setDisplayValue(to)
        setIsRolling(false)
      }
    }

    animFrameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [totalPassengers])

  const tongbi = calcPercent(totalPassengers, yesterdayTotal)
  const huanbi = calcPercent(totalPassengers, lastWeekTotal)

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <span className="text-cyber-text-dim text-sm font-noto tracking-wider mb-2">当前在园人数</span>

      <div className="relative">
        <div
          className="absolute inset-0 rounded-lg animate-data-pulse"
          style={{
            boxShadow:
              '0 0 60px rgba(0, 212, 255, 0.2), 0 0 120px rgba(0, 212, 255, 0.1), inset 0 0 60px rgba(0, 212, 255, 0.05)',
          }}
        />

        <span
          className={`
            relative font-orbitron text-6xl font-bold text-cyber-blue tracking-wider
            transition-transform duration-300
            ${isRolling ? 'animate-number-roll' : ''}
          `}
          style={{
            textShadow:
              '0 0 20px rgba(0, 212, 255, 0.8), 0 0 40px rgba(0, 212, 255, 0.4), 0 0 80px rgba(0, 212, 255, 0.2)',
          }}
        >
          {formatNumber(displayValue)}
        </span>
      </div>

      <div className="flex items-center gap-8 mt-4">
        <div className="flex items-center gap-2 text-sm font-noto">
          <span className="text-cyber-text-dim">同比</span>
          <span className={tongbi.isUp ? 'text-cyber-green font-orbitron' : 'text-cyber-red font-orbitron'}>
            {tongbi.isUp ? '↑' : '↓'} {tongbi.value}%
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm font-noto">
          <span className="text-cyber-text-dim">环比</span>
          <span className={huanbi.isUp ? 'text-cyber-green font-orbitron' : 'text-cyber-red font-orbitron'}>
            {huanbi.isUp ? '↑' : '↓'} {huanbi.value}%
          </span>
        </div>
      </div>
    </div>
  )
}
