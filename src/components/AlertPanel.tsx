import { AlertTriangle, AlertCircle, CheckCircle, ChevronRight } from 'lucide-react'
import { useDashboardStore } from '@/store/useDashboardStore'
import BorderBox from './BorderBox'

function formatTime(ts: number) {
  const d = new Date(ts)
  return d.toLocaleTimeString('zh-CN', { hour12: false })
}

export default function AlertPanel() {
  const alerts = useDashboardStore((s) => s.data.alerts)
  const openAlertModal = useDashboardStore((s) => s.openAlertModal)
  const dismissedIds = useDashboardStore((s) => s.dismissedAlertIds)

  const visibleAlerts = alerts.filter((a) => !dismissedIds.has(a.id))

  if (visibleAlerts.length === 0) {
    return (
      <BorderBox title="预警信息" className="h-full">
        <div className="flex flex-col items-center justify-center h-full gap-2 text-cyber-green">
          <CheckCircle className="w-8 h-8" />
          <span className="text-sm">系统运行正常</span>
        </div>
      </BorderBox>
    )
  }

  return (
    <BorderBox title="预警信息" className="h-full">
      <div className="flex flex-col gap-2 max-h-full overflow-y-auto">
        {visibleAlerts.map((alert) => {
          const isDanger = alert.level === 'danger'
          const borderColor = isDanger ? 'border-l-cyber-red' : 'border-l-cyber-orange'
          const dotColor = isDanger ? 'bg-cyber-red shadow-[0_0_6px_#ff4757]' : 'bg-cyber-orange shadow-[0_0_6px_#ffa502]'
          const textColor = isDanger ? 'text-cyber-red' : 'text-cyber-orange'
          const Icon = isDanger ? AlertTriangle : AlertCircle
          const breathingClass = isDanger ? 'animate-breathing' : ''

          return (
            <button
              key={alert.id}
              onClick={openAlertModal}
              className={`flex items-start gap-2 px-2 py-2 rounded-r border-l-2 ${borderColor} bg-cyber-bg-light/40 ${breathingClass} w-full text-left transition-all hover:bg-cyber-bg-light/70`}
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${textColor}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                  <span className={`text-xs font-medium ${textColor}`}>
                    {alert.areaName}
                  </span>
                </div>
                <p className="text-[11px] text-cyber-text-dim mt-0.5 leading-tight text-left">
                  {alert.message}
                </p>
                <span className="text-[10px] text-cyber-text-dim/60 font-orbitron">
                  {formatTime(alert.timestamp)}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 mt-1 text-cyber-text-dim/50 shrink-0" />
            </button>
          )
        })}
      </div>
    </BorderBox>
  )
}
