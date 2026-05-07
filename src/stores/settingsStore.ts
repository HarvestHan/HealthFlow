import { create } from 'zustand'
import type { AppSettings, Theme } from '../types'
import { DEFAULT_APP_SETTINGS } from '../types'
import { database } from '../utils/database'

let persistTimer: ReturnType<typeof setTimeout> | null = null

function debouncedPersist(fn: () => void, delay = 400) {
  if (persistTimer) clearTimeout(persistTimer)
  persistTimer = setTimeout(fn, delay)
}

interface SettingsState extends AppSettings {
  loaded: boolean

  loadSettings: () => Promise<void>
  setTheme: (theme: Theme) => void
  toggleSound: () => void
  setSoundVolume: (volume: number) => void
  toggleAutoStartBreaks: () => void
  toggleAlwaysOnTop: () => void
  toggleVoice: () => void
  setSelectedVoice: (name: string) => void
  setVoiceRate: (rate: number) => void
  setVoicePitch: (pitch: number) => void
  updateTimerSettings: (settings: AppSettings['timerSettings']) => void
  updateReminderSettings: (settings: AppSettings['reminderSettings']) => void
  persistSettings: () => void
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_APP_SETTINGS,
  loaded: false,

  loadSettings: async () => {
    try {
      const settings = await database.loadSettings()
      set({ ...settings, loaded: true })
    } catch {
      set({ loaded: true })
    }
  },

  setTheme: (theme) => {
    set({ theme })
    get().persistSettings()
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark')
    }
  },

  toggleSound: () => {
    set((s) => ({ soundEnabled: !s.soundEnabled }))
    get().persistSettings()
  },

  setSoundVolume: (volume) => {
    set({ soundVolume: volume })
    get().persistSettings()
  },

  toggleAutoStartBreaks: () => {
    set((s) => ({ autoStartBreaks: !s.autoStartBreaks }))
    get().persistSettings()
  },

  toggleAlwaysOnTop: () => {
    set((s) => ({ alwaysOnTop: !s.alwaysOnTop }))
    get().persistSettings()
    const flag = get().alwaysOnTop
    if ((window as any).electronAPI) {
      (window as any).electronAPI.setAlwaysOnTop(flag)
    }
  },

  toggleVoice: () => {
    set((s) => ({ voiceEnabled: !s.voiceEnabled }))
    get().persistSettings()
  },

  setSelectedVoice: (name) => {
    set({ selectedVoiceName: name })
    get().persistSettings()
  },

  setVoiceRate: (rate) => {
    set({ voiceRate: rate })
    get().persistSettings()
  },

  setVoicePitch: (pitch) => {
    set({ voicePitch: pitch })
    get().persistSettings()
  },

  updateTimerSettings: (timerSettings) => {
    set({ timerSettings })
    get().persistSettings()
  },

  updateReminderSettings: (reminderSettings) => {
    set({ reminderSettings })
    get().persistSettings()
  },

  persistSettings: () => {
    debouncedPersist(async () => {
      const state = get()
      const appSettings: AppSettings = {
        theme: state.theme,
        soundEnabled: state.soundEnabled,
        soundVolume: state.soundVolume,
        autoStartBreaks: state.autoStartBreaks,
        alwaysOnTop: state.alwaysOnTop,
        voiceEnabled: state.voiceEnabled,
        selectedVoiceName: state.selectedVoiceName,
        voiceRate: state.voiceRate,
        voicePitch: state.voicePitch,
        timerSettings: state.timerSettings,
        reminderSettings: state.reminderSettings,
      }
      try {
        await database.saveSettings(appSettings)
      } catch {
        // Silently fail
      }
    })
  },
}))
