import { Timer, BarChart3, Bell, Settings, Moon, Sun } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSettingsStore } from '../../stores/settingsStore'

export type Page = 'timer' | 'statistics' | 'reminders' | 'settings'

interface SidebarProps {
  currentPage: Page
  onNavigate: (page: Page) => void
}

const navItems: { id: Page; label: string; icon: typeof Timer }[] = [
  { id: 'timer', label: '计时', icon: Timer },
  { id: 'statistics', label: '统计', icon: BarChart3 },
  { id: 'reminders', label: '提醒', icon: Bell },
  { id: 'settings', label: '设置', icon: Settings },
]

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)

  return (
    <div className="flex flex-col items-center gap-1 px-3 py-4 h-full border-r border-white/5">
      {/* Logo */}
      <div className="mb-6 mt-2">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-primary-500/30">
          <Timer size={18} className="text-white" />
        </div>
      </div>

      {/* Nav items */}
      {navItems.map((item) => {
        const isActive = currentPage === item.id
        return (
          <motion.button
            key={item.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate(item.id)}
            className={`relative w-11 h-11 flex items-center justify-center rounded-2xl transition-colors duration-200 group ${
              isActive
                ? 'bg-primary-600/30 text-primary-400'
                : 'text-white/40 hover:text-white/70 hover:bg-white/5'
            }`}
            title={item.label}
          >
            <item.icon size={20} />
            {isActive && (
              <motion.div
                layoutId="sidebar-active"
                className="absolute left-0 w-0.5 h-5 bg-primary-400 rounded-r-full"
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
          </motion.button>
        )
      })}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Theme toggle */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="w-11 h-11 flex items-center justify-center rounded-2xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
        title={theme === 'dark' ? '切换浅色模式' : '切换深色模式'}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </motion.button>
    </div>
  )
}
