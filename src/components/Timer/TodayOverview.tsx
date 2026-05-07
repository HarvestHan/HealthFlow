import { useEffect } from 'react'
import { Flame, Clock, CheckCircle2 } from 'lucide-react'
import { useStatsStore } from '../../stores/statsStore'
import { formatMinutesLabel } from '../../utils/format'

export function TodayOverview() {
  const todayStats = useStatsStore((s) => s.todayStats)
  const loadTodayStats = useStatsStore((s) => s.loadTodayStats)

  useEffect(() => {
    loadTodayStats()
    const interval = setInterval(loadTodayStats, 30000)
    return () => clearInterval(interval)
  }, [loadTodayStats])

  return (
    <div className="flex items-center justify-center gap-6 px-4">
      <div className="flex items-center gap-2 text-white/70">
        <Flame size={16} className="text-orange-400" />
        <span className="text-sm font-medium">{todayStats.completedPomodoros} 番茄</span>
      </div>
      <div className="w-px h-4 bg-white/10" />
      <div className="flex items-center gap-2 text-white/70">
        <Clock size={16} className="text-primary-400" />
        <span className="text-sm font-medium">{formatMinutesLabel(todayStats.totalFocusTime)}</span>
      </div>
      <div className="w-px h-4 bg-white/10" />
      <div className="flex items-center gap-2 text-white/70">
        <CheckCircle2 size={16} className="text-emerald-400" />
        <span className="text-sm font-medium">{todayStats.breakCount} 休息</span>
      </div>
    </div>
  )
}
