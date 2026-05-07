import { useEffect, useRef } from 'react'
import { useReminderStore } from '../stores/reminderStore'
import { useToastStore } from '../stores/toastStore'
import { useSettingsStore } from '../stores/settingsStore'
import { playBeep } from '../utils/sounds'
import { speakReminder } from '../utils/speech'
import { REMINDER_META, DEFAULT_META } from '../constants/reminders'

export function useReminders() {
  const checkReminders = useReminderStore((s) => s.checkReminders)
  const addToast = useToastStore((s) => s.addToast)
  const settingsRef = useRef(useSettingsStore.getState())
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Keep settings ref up to date
  useEffect(() => {
    const unsub = useSettingsStore.subscribe((state) => {
      settingsRef.current = state
    })
    return unsub
  }, [])

  useEffect(() => {
    const initialTimeout = setTimeout(() => doCheck(), 3000)

    intervalRef.current = setInterval(() => doCheck(), 15000)

    return () => {
      clearTimeout(initialTimeout)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [])

  function doCheck() {
    const reminder = checkReminders()
    if (!reminder) return

    const title = REMINDER_META[reminder.type]?.title || DEFAULT_META.title
    const body = reminder.message
    const settings = settingsRef.current

    // 1. Custom styled notification popup (primary)
    if ((window as any).electronAPI?.showCustomNotification) {
      (window as any).electronAPI.showCustomNotification({
        type: reminder.id,
        title,
        message: body,
      })
    } else {
      // Fallback: browser native notification
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(title, { body, silent: true })
      }
    }

    // 2. In-app toast
    addToast({ title, message: body, type: reminder.id as any })

    // 3. Voice reminder (if enabled)
    if (settings.voiceEnabled) {
      try {
        speakReminder({
          text: body,
          volume: settings.soundVolume / 100,
          voiceName: settings.selectedVoiceName || undefined,
          rate: settings.voiceRate,
          pitch: settings.voicePitch,
        })
      } catch {
        // Voice failed silently
      }
    }

    // 4. Sound chime
    if (settings.soundEnabled) {
      try {
        playBeep(settings.soundVolume / 100)
      } catch {
        // Sound failed silently
      }
    }
  }

  // Request browser notification permission (fallback)
  useEffect(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])
}
