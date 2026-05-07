import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useTimerStore } from '../../stores/timerStore'

const RADIUS = 130
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function CircularTimer() {
  const timeLeft = useTimerStore((s) => s.timeLeft)
  const totalDuration = useTimerStore((s) => s.totalDuration)
  const status = useTimerStore((s) => s.status)
  const isRunning = useTimerStore((s) => s.isRunning)
  const completedSessions = useTimerStore((s) => s.completedSessions)
  const sessionsPerRound = useTimerStore((s) => s.sessionsPerRound)

  const progress = totalDuration > 0 ? timeLeft / totalDuration : 1
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress)

  const statusLabel = useMemo(() => {
    switch (status) {
      case 'working': return '专注中'
      case 'shortBreak': return '短休息'
      case 'longBreak': return '长休息'
      default: return '准备就绪'
    }
  }, [status])

  const statusColor = useMemo(() => {
    switch (status) {
      case 'working': return '#3b82f6'
      case 'shortBreak': return '#22d3ee'
      case 'longBreak': return '#a78bfa'
      default: return '#60a5fa'
    }
  }, [status])

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Background glow */}
      <motion.div
        className="absolute w-80 h-80 rounded-full blur-3xl opacity-20"
        style={{ backgroundColor: statusColor }}
        animate={{
          scale: isRunning ? [1, 1.1, 1] : 1,
          opacity: isRunning ? [0.15, 0.25, 0.15] : 0.1,
        }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* SVG Ring */}
      <svg
        width="300"
        height="300"
        viewBox="0 0 300 300"
        className="transform -rotate-90 drop-shadow-2xl"
      >
        {/* Background ring */}
        <circle
          cx="150"
          cy="150"
          r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="8"
        />
        {/* Progress ring */}
        <motion.circle
          cx="150"
          cy="150"
          r={RADIUS}
          fill="none"
          stroke={statusColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{
            filter: `drop-shadow(0 0 8px ${statusColor}40)`,
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-xs font-medium tracking-[0.2em] uppercase text-white/50 mb-2"
          key={status}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {statusLabel}
        </motion.span>

        <motion.span
          className="text-7xl font-extrabold text-white tracking-tight tabular-nums"
          key={timeLeft}
          initial={{ opacity: 0.6, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.15 }}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {formatTime(timeLeft)}
        </motion.span>

        {/* Session dots */}
        <div className="flex gap-2 mt-3">
          {Array.from({ length: sessionsPerRound }).map((_, i) => (
            <motion.div
              key={i}
              className={`w-2 h-2 rounded-full ${
                i < completedSessions % sessionsPerRound
                  ? 'bg-primary-400 shadow-lg shadow-primary-400/50'
                  : 'bg-white/15'
              }`}
              animate={
                i === completedSessions % sessionsPerRound && status === 'working'
                  ? { scale: [1, 1.3, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
