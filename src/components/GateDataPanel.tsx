import { useDashboardStore } from '@/store/useDashboardStore'
import BorderBox from '@/components/BorderBox'

const STATUS_MAP: Record<string, { dot: string; label: string }> = {
  normal: { dot: 'cyber-dot-green', label: '正常' },
  busy: { dot: 'cyber-dot-orange', label: '繁忙' },
  offline: { dot: 'cyber-dot-red', label: '离线' },
}

export default function GateDataPanel() {
  const { data } = useDashboardStore()
  const { gateData } = data

  return (
    <BorderBox title="检票口数据" className="h-full">
      <div className="flex flex-col gap-0.5">
        {gateData.map((gate, idx) => {
          const status = STATUS_MAP[gate.status] ?? STATUS_MAP.normal
          return (
            <div
              key={gate.gateId}
              className={`flex items-center justify-between px-3 py-2 rounded-sm text-sm font-noto ${
                idx % 2 === 0 ? 'bg-cyber-bg-light/30' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-orbitron text-xs text-cyber-blue/70 w-10">{gate.gateId}</span>
                <span className="text-cyber-text">{gate.areaName}</span>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-orbitron text-cyber-blue font-medium w-12 text-right">
                  {gate.count}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className={status.dot} />
                  <span
                    className={`text-xs ${
                      gate.status === 'normal'
                        ? 'text-cyber-green'
                        : gate.status === 'busy'
                          ? 'text-cyber-orange'
                          : 'text-cyber-red'
                    }`}
                  >
                    {status.label}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </BorderBox>
  )
}
