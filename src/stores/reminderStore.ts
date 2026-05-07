import { create } from 'zustand'
import type { ReminderConfig } from '../types'
import { DEFAULT_REMINDERS } from '../types'

interface ReminderState {
  reminders: ReminderConfig[]
  lastTriggered: Record<string, number>
  enabled: boolean

  setEnabled: (enabled: boolean) => void
  toggleReminder: (id: string) => void
  addReminder: (reminder: ReminderConfig) => void
  deleteReminder: (id: string) => void
  updateReminderInterval: (id: string, minutes: number) => void
  updateReminderMessages: (id: string, messages: string[]) => void
  updateReminderLabel: (id: string, label: string) => void
  triggerReminder: (id: string) => { message: string; type: string } | null
  checkReminders: () => { id: string; message: string; type: string } | null
  getSettings: () => { enabled: boolean; reminders: ReminderConfig[] }
  setReminders: (reminders: ReminderConfig[]) => void
}

export const useReminderStore = create<ReminderState>((set, get) => ({
  reminders: [...DEFAULT_REMINDERS],
  lastTriggered: {},
  enabled: true,

  setEnabled: (enabled) => set({ enabled }),

  toggleReminder: (id) => {
    set((state) => ({
      reminders: state.reminders.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }))
  },

  addReminder: (reminder) => {
    set((state) => ({
      reminders: [...state.reminders, reminder],
    }))
  },

  deleteReminder: (id) => {
    set((state) => ({
      reminders: state.reminders.filter((r) => r.id !== id),
      lastTriggered: (({ [id]: _, ...rest }) => rest)(state.lastTriggered),
    }))
  },

  updateReminderInterval: (id, minutes) => {
    set((state) => ({
      reminders: state.reminders.map((r) =>
        r.id === id ? { ...r, intervalMinutes: minutes } : r
      ),
    }))
  },

  updateReminderMessages: (id, messages) => {
    set((state) => ({
      reminders: state.reminders.map((r) =>
        r.id === id ? { ...r, messages } : r
      ),
    }))
  },

  updateReminderLabel: (id, label) => {
    set((state) => ({
      reminders: state.reminders.map((r) =>
        r.id === id ? { ...r, label } : r
      ),
    }))
  },

  triggerReminder: (id) => {
    const state = get()
    const reminder = state.reminders.find((r) => r.id === id)
    if (!reminder || !reminder.enabled || !state.enabled) return null

    const messages = reminder.messages
    const message = messages[Math.floor(Math.random() * messages.length)]

    set((s) => ({
      lastTriggered: { ...s.lastTriggered, [id]: Date.now() },
    }))

    return { message, type: reminder.type }
  },

  checkReminders: () => {
    const state = get()
    if (!state.enabled) return null

    const now = Date.now()

    for (const reminder of state.reminders) {
      if (!reminder.enabled) continue

      const lastTime = state.lastTriggered[reminder.id] || 0
      const intervalMs = reminder.intervalMinutes * 60 * 1000

      if (now - lastTime >= intervalMs) {
        const result = get().triggerReminder(reminder.id)
        if (result) {
          return { id: reminder.id, message: result.message, type: reminder.type }
        }
      }
    }

    return null
  },

  getSettings: () => {
    const state = get()
    return { enabled: state.enabled, reminders: state.reminders }
  },

  setReminders: (reminders) => set({ reminders }),
}))
