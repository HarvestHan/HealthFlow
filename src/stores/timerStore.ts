import { create } from 'zustand'
import type { TimerStatus } from '../types'
import { DEFAULT_TIMER_SETTINGS } from '../types'
import { database } from '../utils/database'
import { getToday } from '../utils/date'
import { playChime, playAlarm } from '../utils/sounds'

interface TimerState {
  status: TimerStatus
  timeLeft: number
  totalDuration: number
  completedSessions: number
  isRunning: boolean
  workDuration: number
  shortBreakDuration: number
  longBreakDuration: number
  sessionsPerRound: number
  sessionStartTime: string | null

  setDurations: (work: number, shortBreak: number, longBreak: number, perRound: number) => void
  applySettings: (work: number, shortBreak: number, longBreak: number, perRound: number) => void
  start: () => void
  pause: () => void
  resume: () => void
  skip: () => void
  reset: () => void
  tick: () => void
  notifyComplete: () => void
}

function getDurationForStatus(status: TimerStatus, state: TimerState): number {
  switch (status) {
    case 'working': return state.workDuration * 60
    case 'shortBreak': return state.shortBreakDuration * 60
    case 'longBreak': return state.longBreakDuration * 60
    default: return state.workDuration * 60
  }
}

function nextStatusAfterWork(completed: number, perRound: number): TimerStatus {
  if (completed > 0 && completed % perRound === 0) return 'longBreak'
  return 'shortBreak'
}

export const useTimerStore = create<TimerState>((set, get) => ({
  status: 'idle',
  timeLeft: 25 * 60,
  totalDuration: 25 * 60,
  completedSessions: 0,
  isRunning: false,
  workDuration: DEFAULT_TIMER_SETTINGS.workDuration,
  shortBreakDuration: DEFAULT_TIMER_SETTINGS.shortBreakDuration,
  longBreakDuration: DEFAULT_TIMER_SETTINGS.longBreakDuration,
  sessionsPerRound: DEFAULT_TIMER_SETTINGS.sessionsPerRound,
  sessionStartTime: null,

  setDurations: (work, shortBreak, longBreak, perRound) => {
    set({
      workDuration: work,
      shortBreakDuration: shortBreak,
      longBreakDuration: longBreak,
      sessionsPerRound: perRound,
      timeLeft: work * 60,
      totalDuration: work * 60,
      status: 'idle',
      isRunning: false,
      completedSessions: 0,
    })
  },

  applySettings: (work, shortBreak, longBreak, perRound) => {
    set({
      workDuration: work,
      shortBreakDuration: shortBreak,
      longBreakDuration: longBreak,
      sessionsPerRound: perRound,
    })
  },

  start: () => {
    const state = get()
    if (state.isRunning) return

    set({
      isRunning: true,
      sessionStartTime: new Date().toISOString(),
      timeLeft: state.workDuration * 60,
      totalDuration: state.workDuration * 60,
      status: 'working',
    })
  },

  pause: () => set({ isRunning: false }),

  resume: () => {
    if (get().status !== 'idle') {
      set({ isRunning: true })
    }
  },

  skip: () => {
    const state = get()
    if (state.status === 'working') {
      const newCompleted = state.completedSessions + 1
      const ns = nextStatusAfterWork(newCompleted, state.sessionsPerRound)
      const duration = getDurationForStatus(ns, state)
      set({
        completedSessions: newCompleted,
        status: ns,
        timeLeft: duration,
        totalDuration: duration,
        isRunning: false,
        sessionStartTime: null,
      })
    } else {
      const duration = state.workDuration * 60
      set({
        status: 'working',
        timeLeft: duration,
        totalDuration: duration,
        isRunning: false,
      })
    }
  },

  reset: () => {
    const { workDuration } = get()
    set({
      status: 'idle',
      timeLeft: workDuration * 60,
      totalDuration: workDuration * 60,
      isRunning: false,
      completedSessions: 0,
      sessionStartTime: null,
    })
  },

  tick: () => {
    const state = get()
    if (!state.isRunning) return

    if (state.timeLeft <= 1) {
      set({ isRunning: false, timeLeft: 0 })
      get().notifyComplete()
      return
    }

    set({ timeLeft: state.timeLeft - 1 })
  },

  notifyComplete: () => {
    const state = get()

    if (state.status === 'working') {
      const newCompleted = state.completedSessions + 1
      const ns = nextStatusAfterWork(newCompleted, state.sessionsPerRound)
      const duration = getDurationForStatus(ns, state)

      set({
        completedSessions: newCompleted,
        status: ns,
        timeLeft: duration,
        totalDuration: duration,
        isRunning: false,
      })

      database.saveSession({
        id: `session-${Date.now()}`,
        date: getToday(),
        startTime: state.sessionStartTime || new Date().toISOString(),
        endTime: new Date().toISOString(),
        duration: state.totalDuration,
        type: 'work',
        completed: true,
      }).catch(() => {})

      playAlarm()
    } else {
      set({
        status: 'working',
        timeLeft: state.workDuration * 60,
        totalDuration: state.workDuration * 60,
        isRunning: false,
      })
      playChime()
    }
  },
}))
