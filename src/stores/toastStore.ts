import { create } from 'zustand'

export interface Toast {
  id: string
  title: string
  message: string
  type: 'reminder' | 'info' | 'success' | 'water' | 'standUp' | 'eyeCare' | 'pelvicFloor'
  createdAt: number
}

interface ToastState {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id' | 'createdAt'>) => void
  removeToast: (id: string) => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const newToast: Toast = {
      ...toast,
      id,
      createdAt: Date.now(),
    }
    set((s) => ({ toasts: [...s.toasts, newToast] }))

    // Auto-remove after 6 seconds
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
    }, 6000)
  },

  removeToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
  },
}))
