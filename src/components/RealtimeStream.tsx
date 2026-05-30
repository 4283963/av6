import { useEffect, useRef } from 'react'
import { useDashboardStore } from '@/store/useDashboardStore'
import BorderBox from './BorderBox'

function formatTime(ts: number) {
  const d = new Date(ts)
  return d.toLocaleTimeString('zh-CN', { hour12: false })
}

export default function RealtimeStream() {
  const latestRecords = useDashboardStore((s) => s.data.latestRecords)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.scrollTop = 0
  }, [latestRecords])

  return (
    <BorderBox title="实时数据" className="h-full">
      <div
        ref={containerRef}
        className="flex flex-col gap-1 max-h-full overflow-y-auto"
        style={{ scrollBehavior: 'smooth' }}
      >
        {latestRecords.map((record, idx) => {
          const isIn = record.direction === 'in'
          const dirColor = isIn ? 'text-cyber-green' : 'text-cyber-blue'
          const dirArrow = isIn ? '↑' : '↓'
          const dirLabel = isIn ? '进' : '出'

          return (
            <div
              key={`${record.gateId}-${record.timestamp}-${idx}`}
              className="flex items-center gap-2 px-2 py-1.5 rounded bg-cyber-bg-light/40 animate-slide-up"
              style={{ animationDelay: `${idx * 30}ms`, animationFillMode: 'both' }}
            >
              <span className="text-[10px] text-cyber-text-dim font-orbitron w-16 shrink-0">
                {formatTime(record.timestamp)}
              </span>
              <span className="text-[11px] text-cyber-text-dim w-10 shrink-0">
                {record.gateId}
              </span>
              <span className="text-[11px] text-cyber-text flex-1 truncate">
                {record.areaName}
              </span>
              <span className={`text-[11px] font-medium ${dirColor} flex items-center gap-0.5 w-8 shrink-0`}>
                {dirArrow} {dirLabel}
              </span>
              <span className="text-[11px] font-orbitron text-cyber-text w-6 text-right shrink-0">
                {record.passengerCount}
              </span>
            </div>
          )
        })}
      </div>
    </BorderBox>
  )
}
