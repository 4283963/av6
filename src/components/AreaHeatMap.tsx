import { useDashboardStore } from '@/store/useDashboardStore'
import BorderBox from './BorderBox'

const CONGESTION_COLORS = {
  low: '#00d4ff',
  medium: '#ffa502',
  high: '#ff4757',
} as const

const ALERT_COLORS = {
  normal: '#00d4ff',
  warning: '#ffa502',
  critical: '#ff4757',
} as const

export default function AreaHeatMap() {
  const areaData = useDashboardStore((s) => s.data.areaData)

  return (
    <BorderBox title="区域分布" className="h-full">
      <div className="relative w-full h-full grid-bg rounded overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #070f1e 0%, #0a1628 50%, #0c1a30 100%)' }}
      >
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d="M 10 90 Q 15 80 20 75 L 25 70 Q 30 65 25 60 L 20 55 Q 18 50 22 45 L 30 35 Q 35 28 40 30 L 50 35 Q 55 30 60 25 L 65 18 Q 70 12 75 18 L 78 22 Q 82 28 85 35 L 88 42 Q 90 48 88 55 L 85 60 Q 82 65 80 70 L 85 78 Q 90 85 85 90 Z"
            fill="none"
            stroke="#1a3a5c"
            strokeWidth="0.3"
            opacity="0.6"
          />
          <ellipse
            cx="50"
            cy="50"
            rx="12"
            ry="8"
            fill="none"
            stroke="#1a3a5c"
            strokeWidth="0.2"
            opacity="0.5"
          />
          <path
            d="M 25 70 Q 35 68 45 65 L 50 50"
            fill="none"
            stroke="#1a3a5c"
            strokeWidth="0.15"
            strokeDasharray="1 1"
            opacity="0.4"
          />
          <path
            d="M 50 50 Q 60 45 70 38 L 75 35"
            fill="none"
            stroke="#1a3a5c"
            strokeWidth="0.15"
            strokeDasharray="1 1"
            opacity="0.4"
          />
          <path
            d="M 50 50 L 50 85"
            fill="none"
            stroke="#1a3a5c"
            strokeWidth="0.15"
            strokeDasharray="1 1"
            opacity="0.4"
          />
          <path
            d="M 35 30 Q 50 25 65 20"
            fill="none"
            stroke="#1a3a5c"
            strokeWidth="0.15"
            strokeDasharray="1 1"
            opacity="0.4"
          />
        </svg>

        <div className="absolute inset-0">
          {areaData.map((area) => {
            const color = ALERT_COLORS[area.alertStatus] ?? CONGESTION_COLORS[area.congestionLevel]
            const ratio = area.count / area.capacity
            const baseSize = 8
            const dotSize = baseSize + ratio * 16
            const delay = Math.random() * 2
            const isAlert = area.alertStatus !== 'normal'
            const isCritical = area.alertStatus === 'critical'

            return (
              <div
                key={area.areaId}
                className="absolute"
                style={{
                  left: `${area.x}%`,
                  top: `${area.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {isAlert && (
                  <>
                    <span
                      className="absolute rounded-full"
                      style={{
                        width: dotSize * 4,
                        height: dotSize * 4,
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        background: color,
                        opacity: 0,
                        animation: `areaAlertFlash ${isCritical ? '0.6s' : '1.2s'} ease-in-out ${delay}s infinite`,
                      }}
                    />
                    <span
                      className="absolute rounded-full"
                      style={{
                        width: dotSize * 3,
                        height: dotSize * 3,
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        background: color,
                        opacity: 0,
                        animation: `areaAlertFlash ${isCritical ? '0.6s' : '1.2s'} ease-in-out ${delay + 0.2}s infinite`,
                      }}
                    />
                  </>
                )}

                {!isAlert && (
                  <>
                    <span
                      className="absolute rounded-full"
                      style={{
                        width: dotSize * 3,
                        height: dotSize * 3,
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        background: color,
                        opacity: 0,
                        animation: `areaRipple 2.5s ease-out ${delay}s infinite`,
                      }}
                    />
                    <span
                      className="absolute rounded-full"
                      style={{
                        width: dotSize * 2,
                        height: dotSize * 2,
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        background: color,
                        opacity: 0,
                        animation: `areaRipple 2.5s ease-out ${delay + 0.8}s infinite`,
                      }}
                    />
                  </>
                )}

                <span
                  className={`relative block rounded-full ${isCritical ? 'animate-pulse-glow-fast' : isAlert ? 'animate-pulse-glow' : ''}`}
                  style={{
                    width: dotSize,
                    height: dotSize,
                    background: color,
                    boxShadow: `0 0 ${dotSize}px ${color}, 0 0 ${dotSize * 2}px ${color}60`,
                  }}
                />
                <div
                  className="absolute whitespace-nowrap"
                  style={{
                    left: dotSize + 4,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                >
                  <div
                    className={`text-xs font-medium leading-tight ${isCritical ? 'animate-pulse-glow-fast' : ''}`}
                    style={{ color }}
                  >
                    {area.areaName}
                  </div>
                  <div className="text-[10px] text-cyber-text-dim font-orbitron leading-tight">
                    {area.count}/{area.capacity}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <style>{`
          @keyframes areaRipple {
            0% {
              opacity: 0.5;
              transform: translate(-50%, -50%) scale(0.3);
            }
            100% {
              opacity: 0;
              transform: translate(-50%, -50%) scale(1.5);
            }
          }
          @keyframes areaAlertFlash {
            0%, 100% {
              opacity: 0.6;
              transform: translate(-50%, -50%) scale(0.8);
            }
            50% {
              opacity: 0;
              transform: translate(-50%, -50%) scale(2);
            }
          }
        `}</style>
      </div>
    </BorderBox>
  )
}
