import { create } from 'zustand'
import type { DailyStats } from '../types'
import { database } from '../utils/database'
import { getToday } from '../utils/date'

interface StatsState {
  todayStats: DailyStats
  historyStats: DailyStats[]
  selectedView: 'today' | 'week' | 'month'

  loadTodayStats: () => Promise<void>
  loadHistoryStats: () => Promise<void>
  setSelectedView: (view: 'today' | 'week' | 'month') => void
  getWeekStats: () => DailyStats[]
  getMonthStats: () => DailyStats[]
}

export const useStatsStore = create<StatsState>((set, get) => ({
  todayStats: {
    date: getToday(),
    totalFocusTime: 0,
    completedPomodoros: 0,
    breakCount: 0,
    sessions: [],
  },
  historyStats: [],
  selectedView: 'today',

  loadTodayStats: async () => {
    try {
      const stats = await database.getDailyStats(getToday())
      set({ todayStats: stats })
    } catch {
      // Use empty defaults
    }
  },

  loadHistoryStats: async () => {
    try {
      const stats = await database.getAllDailyStats()
      set({ historyStats: stats })
    } catch {
      // Use empty
    }
  },

  setSelectedView: (view) => set({ selectedView: view }),

  getWeekStats: () => {
    const { historyStats } = get()
    const now = new Date()
    const weekAgo = new Date(now)
    weekAgo.setDate(weekAgo.getDate() - 7)

    return historyStats.filter((s) => {
      const d = new Date(s.date)
      return d >= weekAgo && d <= now
    })
  },

  getMonthStats: () => {
    const { historyStats } = get()
    const now = new Date()
    const monthAgo = new Date(now)
    monthAgo.setDate(monthAgo.getDate() - 30)

    return historyStats.filter((s) => {
      const d = new Date(s.date)
      return d >= monthAgo && d <= now
    })
  },
}))
