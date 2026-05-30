import { useEffect, useState } from 'react'
import { X, AlertTriangle, AlertCircle, Users, MapPin, TrendingUp, Bell } from 'lucide-react'
import type { AlertItem } from '@/types'

interface AlertModalProps {
  alerts: AlertItem[]
  onClose: () => void
  onDismissAlert: (alertId: string) => void
}

export default function AlertModal({ alerts, onClose, onDismissAlert }: AlertModalProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (alerts.length > 0) {
      setVisible(true)
    }
  }, [alerts.length])

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setVisible(false)
      setTimeout(onClose, 300)
    }
  }

  const criticalAlerts = alerts.filter((a) => a.alertStatus === 'critical')
  const warningAlerts = alerts.filter((a) => a.alertStatus === 'warning')

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleBackgroundClick}
      style={{
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.3s ease-out',
      }}
    >
      <div
        className="relative w-full max-w-2xl bg-cyber-bg-card border border-cyber-border rounded-lg overflow-hidden shadow-cyber-strong"
        style={{
          animation: 'slideUp 0.3s ease-out',
        }}
      >
        <div className="relative">
          <div className="absolute top-0 left-0 right-0 h-1" style={{ background: 'linear-gradient(90deg, #ff4757, #ffa502, #ff4757)' }} />

          <div className="flex items-center justify-between px-6 py-4 border-b border-cyber-border">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bell className="w-6 h-6 text-cyber-red" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-cyber-red rounded-full animate-pulse-glow-fast" />
              </div>
              <div>
                <h2 className="font-orbitron text-lg font-bold text-cyber-red tracking-wider">
                  拥堵预警通知
                </h2>
                <p className="text-xs text-cyber-text-dim">
                  检测到 {criticalAlerts.length} 个区域严重拥堵，{warningAlerts.length} 个区域预警
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setVisible(false)
                setTimeout(onClose, 300)
              }}
              className="p-1.5 rounded hover:bg-cyber-border/30 transition-colors"
            >
              <X className="w-5 h-5 text-cyber-text-dim" />
            </button>
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-6">
          <div className="space-y-4">
            {alerts.map((alert) => {
              const isCritical = alert.alertStatus === 'critical'
              const borderColor = isCritical ? 'border-l-cyber-red' : 'border-l-cyber-orange'
              const iconColor = isCritical ? 'text-cyber-red' : 'text-cyber-orange'
              const Icon = isCritical ? AlertTriangle : AlertCircle
              const utilization = Math.round((alert.count / alert.capacity) * 100)

              return (
                <div
                  key={alert.id}
                  className={`relative flex gap-4 p-4 rounded-lg border-l-4 ${borderColor} bg-cyber-bg-light/40 animate-slide-up`}
                >
                  <div className={`shrink-0 ${isCritical ? 'animate-pulse-glow-fast' : ''}`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isCritical ? 'bg-cyber-red/10' : 'bg-cyber-orange/10'}`}>
                      <Icon className={`w-6 h-6 ${iconColor}`} />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin className={`w-4 h-4 ${iconColor}`} />
                        <span className={`font-bold ${iconColor}`}>{alert.areaName}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        isCritical
                          ? 'bg-cyber-red/20 text-cyber-red'
                          : 'bg-cyber-orange/20 text-cyber-orange'
                      }`}>
                        {isCritical ? '严重拥堵' : '即将饱和'}
                      </span>
                    </div>

                    <p className="text-sm text-cyber-text mb-3 leading-relaxed">
                      {alert.message}
                    </p>

                    <div className="grid grid-cols-3 gap-4 mb-3">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-cyber-text-dim" />
                        <div>
                          <div className="font-orbitron text-sm text-cyber-blue">
                            {alert.count.toLocaleString()}
                          </div>
                          <div className="text-[10px] text-cyber-text-dim">当前客流</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-cyber-text-dim" />
                        <div>
                          <div className={`font-orbitron text-sm ${utilization > 90 ? 'text-cyber-red' : 'text-cyber-orange'}`}>
                            {utilization}%
                          </div>
                          <div className="text-[10px] text-cyber-text-dim">负载率</div>
                        </div>
                      </div>
                      <div>
                        <div className="font-orbitron text-sm text-cyber-text-dim">
                          / {alert.capacity.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-cyber-text-dim">最大容量</div>
                      </div>
                    </div>

                    <div className="relative h-1.5 bg-cyber-border/50 rounded-full overflow-hidden">
                      <div
                        className="absolute left-0 top-0 bottom-0 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(utilization, 100)}%`,
                          background: isCritical
                            ? 'linear-gradient(90deg, #ff4757, #ff6b7a)'
                            : 'linear-gradient(90deg, #ffa502, #ffb833)',
                        }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => onDismissAlert(alert.id)}
                    className="shrink-0 self-start px-3 py-1.5 rounded text-xs text-cyber-text-dim hover:bg-cyber-border/30 hover:text-cyber-text transition-colors"
                  >
                    忽略
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-cyber-border bg-cyber-bg-light/20 flex items-center justify-between">
          <p className="text-xs text-cyber-text-dim">
            请调度管理人员到相关区域进行客流疏导，确保游客安全
          </p>
          <button
            onClick={() => {
              setVisible(false)
              setTimeout(onClose, 300)
            }}
            className="px-6 py-2 rounded bg-gradient-to-r from-cyber-blue to-cyber-blue-dim text-white text-sm font-medium hover:shadow-cyber transition-shadow"
          >
            我知道了
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  )
}
