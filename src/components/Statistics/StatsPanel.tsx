import { useEffect } from 'react'
import { BarChart3, TrendingUp, Zap } from 'lucide-react'
import { Card } from '../ui/Card'
import { useStatsStore } from '../../stores/statsStore'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { formatMinutes } from '../../utils/format'

const VIEW_LABELS: Record<string, string> = {
  today: '今日',
  week: '近7天',
  month: '近30天',
}

export function StatsPanel() {
  const todayStats = useStatsStore((s) => s.todayStats)
  const historyStats = useStatsStore((s) => s.historyStats)
  const selectedView = useStatsStore((s) => s.selectedView)
  const setSelectedView = useStatsStore((s) => s.setSelectedView)
  const loadTodayStats = useStatsStore((s) => s.loadTodayStats)
  const loadHistoryStats = useStatsStore((s) => s.loadHistoryStats)
  const getWeekStats = useStatsStore((s) => s.getWeekStats)
  const getMonthStats = useStatsStore((s) => s.getMonthStats)

  useEffect(() => {
    loadTodayStats()
    loadHistoryStats()
  }, [loadTodayStats, loadHistoryStats])

  const focusMinutes = formatMinutes(todayStats.totalFocusTime)

  const weekData = getWeekStats().map((s) => ({
    date: s.date.slice(5),
    minutes: formatMinutes(s.totalFocusTime),
    番茄数: s.completedPomodoros,
  }))

  const pieData = [
    { name: '专注', value: focusMinutes || 1 },
    { name: '休息', value: Math.round(focusMinutes * 0.2) || 0.5 },
  ]

  const COLORS = ['#3b82f6', '#22d3ee']

  return (
    <div className="space-y-4">
      {/* Today summary */}
      <Card>
        <h3 className="text-sm font-semibold text-white mb-4">今日概览</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-primary-500/10 border border-primary-500/20">
            <Zap size={20} className="text-primary-400 mb-2" />
            <div className="text-2xl font-bold text-white">{todayStats.completedPomodoros}</div>
            <div className="text-xs text-white/50">完成番茄</div>
          </div>
          <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20">
            <TrendingUp size={20} className="text-cyan-400 mb-2" />
            <div className="text-2xl font-bold text-white">{focusMinutes}m</div>
            <div className="text-xs text-white/50">专注时间</div>
          </div>
        </div>
      </Card>

      {/* Chart view selector */}
      <div className="flex gap-1 p-1 rounded-2xl bg-white/5">
        {(['today', 'week', 'month'] as const).map((view) => (
          <button
            key={view}
            onClick={() => setSelectedView(view)}
            className={`flex-1 py-2 text-xs font-medium rounded-xl transition-all duration-200 ${
              selectedView === view
                ? 'bg-primary-600/40 text-white'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            {VIEW_LABELS[view]}
          </button>
        ))}
      </div>

      {/* Bar chart */}
      {(selectedView === 'week' || selectedView === 'month') && (
        <Card>
          <h3 className="text-sm font-semibold text-white mb-4">专注趋势</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weekData}>
              <XAxis
                dataKey="date"
                tick={{ fill: '#ffffff40', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#ffffff40', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={35}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(15,23,42,0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="分钟" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Pie chart for today */}
      {selectedView === 'today' && (
        <Card>
          <h3 className="text-sm font-semibold text-white mb-4">时间分布</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'rgba(15,23,42,0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary-500" />
              <span className="text-xs text-white/50">专注</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-cyan-400" />
              <span className="text-xs text-white/50">休息</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
