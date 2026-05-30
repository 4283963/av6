import { useEffect, useMemo } from 'react'
import { useDashboardStore } from '@/store/useDashboardStore'
import HeaderBar from '@/components/HeaderBar'
import PassengerCounter from '@/components/PassengerCounter'
import GateDataPanel from '@/components/GateDataPanel'
import AreaHeatMap from '@/components/AreaHeatMap'
import TrendChart from '@/components/TrendChart'
import PredictionChart from '@/components/PredictionChart'
import AreaRanking from '@/components/AreaRanking'
import RealtimeStream from '@/components/RealtimeStream'
import AlertPanel from '@/components/AlertPanel'
import AlertModal from '@/components/AlertModal'

export default function Home() {
  const startAutoRefresh = useDashboardStore((s) => s.startAutoRefresh)
  const stopAutoRefresh = useDashboardStore((s) => s.stopAutoRefresh)
  const showAlertModal = useDashboardStore((s) => s.showAlertModal)
  const closeAlertModal = useDashboardStore((s) => s.closeAlertModal)
  const dismissAlert = useDashboardStore((s) => s.dismissAlert)
  const dismissedAlertIds = useDashboardStore((s) => s.dismissedAlertIds)
  const allAlerts = useDashboardStore((s) => s.data.alerts)

  const visibleAlerts = useMemo(() => {
    return allAlerts.filter((a) => !dismissedAlertIds.has(a.id))
  }, [allAlerts, dismissedAlertIds])

  useEffect(() => {
    startAutoRefresh(5000)
    return () => stopAutoRefresh()
  }, [startAutoRefresh, stopAutoRefresh])

  return (
    <div className="w-screen h-screen bg-cyber-bg overflow-hidden flex flex-col font-noto">
      <HeaderBar />

      <main className="flex-1 min-h-0 flex gap-2 p-2">
        <div className="w-[22%] flex flex-col gap-2 min-h-0">
          <div className="cyber-card-glow flex-shrink-0">
            <PassengerCounter />
          </div>
          <div className="flex-1 min-h-0">
            <GateDataPanel />
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-2 min-h-0">
          <div className="flex-1 min-h-0">
            <AreaHeatMap />
          </div>
          <div className="h-[28%] flex gap-2 min-h-0">
            <div className="flex-1 min-h-0">
              <RealtimeStream />
            </div>
            <div className="w-[35%] min-h-0">
              <AlertPanel />
            </div>
          </div>
        </div>

        <div className="w-[28%] flex flex-col gap-2 min-h-0">
          <div className="flex-[1.1] min-h-0">
            <TrendChart />
          </div>
          <div className="flex-[1.1] min-h-0">
            <PredictionChart />
          </div>
          <div className="flex-1 min-h-0">
            <AreaRanking />
          </div>
        </div>
      </main>

      {showAlertModal && visibleAlerts.length > 0 && (
        <AlertModal
          alerts={visibleAlerts}
          onClose={closeAlertModal}
          onDismissAlert={dismissAlert}
        />
      )}
    </div>
  )
}
