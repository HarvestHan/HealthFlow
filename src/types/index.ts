export type TimerStatus = 'idle' | 'working' | 'shortBreak' | 'longBreak'

export type Theme = 'dark' | 'light'

export interface TimerSettings {
  workDuration: number // minutes
  shortBreakDuration: number
  longBreakDuration: number
  sessionsPerRound: number
}

export interface ReminderConfig {
  id: string
  type: 'water' | 'standUp' | 'eyeCare' | 'pelvicFloor'
  label: string
  enabled: boolean
  intervalMinutes: number
  messages: string[]
}

export interface ReminderSettings {
  enabled: boolean
  doNotDisturbStart: string // HH:mm
  doNotDisturbEnd: string
  reminders: ReminderConfig[]
}

export interface PomodoroSession {
  id: string
  date: string // YYYY-MM-DD
  startTime: string
  endTime: string
  duration: number // seconds
  type: 'work' | 'shortBreak' | 'longBreak'
  completed: boolean
}

export interface DailyStats {
  date: string
  totalFocusTime: number // seconds
  completedPomodoros: number
  breakCount: number
  sessions: PomodoroSession[]
}

export interface AppSettings {
  theme: Theme
  soundEnabled: boolean
  soundVolume: number
  autoStartBreaks: boolean
  alwaysOnTop: boolean
  voiceEnabled: boolean
  selectedVoiceName: string
  voiceRate: number
  voicePitch: number
  timerSettings: TimerSettings
  reminderSettings: ReminderSettings
}

export const DEFAULT_TIMER_SETTINGS: TimerSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 20,
  sessionsPerRound: 4,
}

export const DEFAULT_REMINDERS: ReminderConfig[] = [
  {
    id: 'water',
    type: 'water',
    label: '喝水提醒',
    enabled: true,
    intervalMinutes: 50,
    messages: ['该喝水了 💧', '补充一点水分', '保持身体水循环', '喝口水吧'],
  },
  {
    id: 'standUp',
    type: 'standUp',
    label: '起身活动',
    enabled: true,
    intervalMinutes: 60,
    messages: ['起来活动一下吧', '离开座位走一走', '久坐会影响健康', '伸展一下身体'],
  },
  {
    id: 'eyeCare',
    type: 'eyeCare',
    label: '护眼提醒',
    enabled: true,
    intervalMinutes: 45,
    messages: ['看看远处放松眼睛', '闭眼休息 30 秒', '保护视力，眺望远方', '20-20-20：休息双眼'],
  },
  {
    id: 'pelvicFloor',
    type: 'pelvicFloor',
    label: '提肛运动',
    enabled: true,
    intervalMinutes: 90,
    messages: ['做一组提肛运动', '保持盆底肌健康', '收紧，放松，重复几次'],
  },
]

export interface VoiceProfile {
  name: string
  lang: string
  gender: 'female' | 'male' | 'unknown'
  quality: 'natural' | 'standard'
  description: string
  rate: number
  pitch: number
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'dark',
  soundEnabled: true,
  soundVolume: 70,
  autoStartBreaks: true,
  alwaysOnTop: false,
  voiceEnabled: true,
  selectedVoiceName: '',
  voiceRate: 0.9,
  voicePitch: 1.0,
  timerSettings: DEFAULT_TIMER_SETTINGS,
  reminderSettings: {
    enabled: true,
    doNotDisturbStart: '23:00',
    doNotDisturbEnd: '07:00',
    reminders: DEFAULT_REMINDERS,
  },
}
