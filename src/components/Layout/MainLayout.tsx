import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar } from '../Sidebar/Sidebar'
import { ToastContainer } from '../ui/ToastContainer'
import { CircularTimer } from '../Timer/CircularTimer'
import { TimerControls } from '../Timer/TimerControls'
import { TodayOverview } from '../Timer/TodayOverview'
import { StatsPanel } from '../Statistics/StatsPanel'
import { ReminderSettings } from '../Reminders/ReminderSettings'
import { TimerSettings } from '../Settings/TimerSettings'
import { VoiceSettings } from '../Settings/VoiceSettings'
import { useTimer } from '../../hooks/useTimer'
import { useReminders } from '../../hooks/useReminders'
import { useSettingsStore } from '../../stores/settingsStore'
import { useTimerStore } from '../../stores/timerStore'
import type { Page } from '../Sidebar/Sidebar'

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
}

export function MainLayout() {
  const [currentPage, setCurrentPage] = useState<Page>('timer')
  const { loaded, loadSettings, theme } = useSettingsStore()
  const applySettings = useTimerStore((s) => s.applySettings)

  useTimer()
  useReminders()

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  // Sync timer settings after settings store loads
  useEffect(() => {
    if (loaded) {
      const ts = useSettingsStore.getState().timerSettings
      applySettings(ts.workDuration, ts.shortBreakDuration, ts.longBreakDuration, ts.sessionsPerRound)
    }
  }, [loaded, applySettings])

  useEffect(() => {
    if (loaded) {
      document.documentElement.classList.toggle('dark', theme === 'dark')
    }
  }, [theme, loaded])

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white overflow-hidden">
      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Toast notifications */}
      <ToastContainer />

      {/* Sidebar */}
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />

      {/* Main content */}
      <div className="flex-1 flex flex-col relative z-10">
        {/* Header */}
        <div className="h-12 flex items-center px-6 border-b border-white/5 drag-region">
          <span className="text-xs font-semibold tracking-widest text-white/30 uppercase">
            HealthFlow
          </span>
        </div>

        {/* Page content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex-1 overflow-y-auto px-6 py-4"
          >
            {currentPage === 'timer' && (
              <div className="flex flex-col items-center justify-center h-full gap-6">
                <TodayOverview />
                <CircularTimer />
                <TimerControls />
              </div>
            )}

            {currentPage === 'statistics' && <StatsPanel />}

            {currentPage === 'reminders' && <ReminderSettings />}

            {currentPage === 'settings' && (
              <div className="space-y-4">
                <TimerSettings />
                <VoiceSettings />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer status bar */}
        <div className="h-8 flex items-center px-6 border-t border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
            <span className="text-[10px] text-white/25 tracking-wide">HealthFlow Pomodoro v1.0</span>
          </div>
        </div>
      </div>
    </div>
  )
}
