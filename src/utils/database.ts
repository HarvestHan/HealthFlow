import type { PomodoroSession, DailyStats, AppSettings } from '../types'
import { DEFAULT_APP_SETTINGS } from '../types'

const DB_NAME = 'healthflow-db'
const DB_VERSION = 1

class LocalDatabase {
  private db: IDBDatabase | null = null

  async open(): Promise<IDBDatabase> {
    if (this.db) return this.db

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' })
        }
      }

      request.onsuccess = () => {
        this.db = request.result
        resolve(this.db)
      }

      request.onerror = () => reject(request.error)
    })
  }

  async saveSession(session: PomodoroSession): Promise<void> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('sessions', 'readwrite')
      tx.objectStore('sessions').put(session)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  }

  async getSessionsByDate(date: string): Promise<PomodoroSession[]> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('sessions', 'readonly')
      const store = tx.objectStore('sessions')
      const request = store.getAll()
      request.onsuccess = () => {
        const sessions = request.result.filter((s: PomodoroSession) => s.date === date)
        resolve(sessions)
      }
      request.onerror = () => reject(request.error)
    })
  }

  async getAllSessions(): Promise<PomodoroSession[]> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('sessions', 'readonly')
      const request = tx.objectStore('sessions').getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async getDailyStats(date: string): Promise<DailyStats> {
    const sessions = await this.getSessionsByDate(date)
    const workSessions = sessions.filter((s) => s.type === 'work' && s.completed)
    const totalFocusTime = workSessions.reduce((sum, s) => sum + s.duration, 0)
    const completedPomodoros = workSessions.length
    const breakCount = sessions.filter((s) => s.type !== 'work').length

    return {
      date,
      totalFocusTime,
      completedPomodoros,
      breakCount,
      sessions,
    }
  }

  async getAllDailyStats(): Promise<DailyStats[]> {
    const sessions = await this.getAllSessions()
    const dateMap = new Map<string, PomodoroSession[]>()

    for (const s of sessions) {
      const existing = dateMap.get(s.date) || []
      existing.push(s)
      dateMap.set(s.date, existing)
    }

    return Array.from(dateMap.entries()).map(([date, dateSessions]) => {
      const workSessions = dateSessions.filter((s) => s.type === 'work' && s.completed)
      return {
        date,
        totalFocusTime: workSessions.reduce((sum, s) => sum + s.duration, 0),
        completedPomodoros: workSessions.length,
        breakCount: dateSessions.filter((s) => s.type !== 'work').length,
        sessions: dateSessions,
      }
    }).sort((a, b) => a.date.localeCompare(b.date))
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('settings', 'readwrite')
      tx.objectStore('settings').put({ key: 'app-settings', value: settings })
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  }

  async loadSettings(): Promise<AppSettings> {
    const db = await this.open()
    return new Promise((resolve, _reject) => {
      const tx = db.transaction('settings', 'readonly')
      const request = tx.objectStore('settings').get('app-settings')
      request.onsuccess = () => {
        if (request.result?.value) {
          resolve(request.result.value as AppSettings)
        } else {
          resolve(DEFAULT_APP_SETTINGS)
        }
      }
      request.onerror = () => resolve(DEFAULT_APP_SETTINGS)
    })
  }
}

export const database = new LocalDatabase()
