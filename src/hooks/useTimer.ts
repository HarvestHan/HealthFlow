import { useEffect, useRef } from 'react'
import { useTimerStore } from '../stores/timerStore'

export function useTimer() {
  const isRunning = useTimerStore((s) => s.isRunning)
  const tick = useTimerStore((s) => s.tick)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        tick()
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isRunning, tick])

  return useTimerStore()
}
