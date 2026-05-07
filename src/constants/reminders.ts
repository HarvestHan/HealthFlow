import { Bell, Droplets, Activity, Eye, Heart } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface ReminderMeta {
  icon: LucideIcon
  color: string
  bgColor: string
  borderColor: string
  title: string
}

export const REMINDER_META: Record<string, ReminderMeta> = {
  water: {
    icon: Droplets,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/15',
    borderColor: 'border-l-cyan-400',
    title: '喝水提醒',
  },
  standUp: {
    icon: Activity,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/15',
    borderColor: 'border-l-emerald-400',
    title: '起身活动',
  },
  eyeCare: {
    icon: Eye,
    color: 'text-indigo-400',
    bgColor: 'bg-indigo-500/15',
    borderColor: 'border-l-indigo-400',
    title: '护眼提醒',
  },
  pelvicFloor: {
    icon: Heart,
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/15',
    borderColor: 'border-l-pink-400',
    title: '健康提醒',
  },
}

export const DEFAULT_META: ReminderMeta = {
  icon: Bell,
  color: 'text-white',
  bgColor: 'bg-white/5',
  borderColor: 'border-l-white/20',
  title: 'HealthFlow 提醒',
}
