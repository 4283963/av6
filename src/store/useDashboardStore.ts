import { create } from 'zustand'
import type { DashboardData } from '@/types'
import { generateMockData } from '@/mock/data'

interface DashboardState {
  data: DashboardData
  loading: boolean
  lastUpdate: number
  showAlertModal: boolean
  dismissedAlertIds: Set<string>
  fetchData: () => void
  startAutoRefresh: (interval?: number) => void
  stopAutoRefresh: () => void
  openAlertModal: () => void
  closeAlertModal: () => void
  dismissAlert: (alertId: string) => void
}

let refreshTimer: ReturnType<typeof setInterval> | null = null

export const useDashboardStore = create<DashboardState>((set, get) => ({
  data: generateMockData(),
  loading: false,
  lastUpdate: Date.now(),
  showAlertModal: false,
  dismissedAlertIds: new Set(),

  fetchData: () => {
    set({ loading: true })
    setTimeout(() => {
      set({
        data: generateMockData(),
        loading: false,
        lastUpdate: Date.now(),
      })
    }, 100)
  },

  startAutoRefresh: (interval = 5000) => {
    if (refreshTimer) clearInterval(refreshTimer)
    refreshTimer = setInterval(() => {
      const newData = generateMockData()
      const prevAlertIds = new Set(get().data.alerts.map((a) => a.id))
      const hasNewCriticalAlert = newData.alerts.some(
        (a) => !prevAlertIds.has(a.id) && a.alertStatus === 'critical'
      )
      set({
        data: newData,
        lastUpdate: Date.now(),
        showAlertModal: hasNewCriticalAlert ? true : get().showAlertModal,
      })
    }, interval)
  },

  stopAutoRefresh: () => {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
  },

  openAlertModal: () => set({ showAlertModal: true }),
  closeAlertModal: () => set({ showAlertModal: false }),

  dismissAlert: (alertId: string) => {
    set((state) => {
      const newDismissed = new Set(state.dismissedAlertIds)
      newDismissed.add(alertId)
      return { dismissedAlertIds: newDismissed }
    })
  },
}))
