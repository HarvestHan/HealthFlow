import { Play, Pause, SkipForward, RotateCcw } from 'lucide-react'
import { Button } from '../ui/Button'
import { useTimerStore } from '../../stores/timerStore'

export function TimerControls() {
  const status = useTimerStore((s) => s.status)
  const isRunning = useTimerStore((s) => s.isRunning)

  const start = useTimerStore((s) => s.start)
  const pause = useTimerStore((s) => s.pause)
  const resume = useTimerStore((s) => s.resume)
  const skip = useTimerStore((s) => s.skip)
  const reset = useTimerStore((s) => s.reset)

  const isIdle = status === 'idle'

  return (
    <div className="flex items-center justify-center gap-3">
      <Button
        variant="ghost"
        size="sm"
        icon={<RotateCcw size={16} />}
        onClick={reset}
      />

      <Button
        variant="primary"
        size="lg"
        icon={isRunning ? <Pause size={20} /> : <Play size={20} />}
        onClick={() => {
          if (isIdle) start()
          else if (isRunning) pause()
          else resume()
        }}
        className="min-w-[120px]"
      >
        {isIdle ? '开始专注' : isRunning ? '暂停' : '继续'}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        icon={<SkipForward size={16} />}
        onClick={skip}
        disabled={isIdle}
      />
    </div>
  )
}
