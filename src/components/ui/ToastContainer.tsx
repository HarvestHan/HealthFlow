import { motion, AnimatePresence } from 'framer-motion'
import { X, Bell, Info } from 'lucide-react'
import { useToastStore } from '../../stores/toastStore'
import { REMINDER_META, DEFAULT_META } from '../../constants/reminders'

const FALLBACK_ICONS: Record<string, typeof Bell> = {
  reminder: Bell,
  info: Info,
  success: Bell,
}
const FALLBACK_BORDERS: Record<string, string> = {
  reminder: 'border-l-primary-400',
  info: 'border-l-white/30',
  success: 'border-l-emerald-400',
}
const FALLBACK_COLORS: Record<string, string> = {
  reminder: 'text-primary-400',
  info: 'text-white/50',
  success: 'text-emerald-400',
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)
  const removeToast = useToastStore((s) => s.removeToast)

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-[320px]">
      <AnimatePresence>
        {toasts.map((toast) => {
          const meta = REMINDER_META[toast.type]
          const iconColor = meta?.color || FALLBACK_COLORS[toast.type] || 'text-primary-400'
          const borderColor = meta?.borderColor || FALLBACK_BORDERS[toast.type] || 'border-l-primary-400'
          const Icon = meta?.icon || FALLBACK_ICONS[toast.type] || Bell

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className={`pointer-events-auto p-4 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/10 border-l-2 ${borderColor} shadow-2xl shadow-black/40`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 mt-0.5 ${iconColor}`}>
                  <Icon size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white/80">{toast.title}</p>
                  <p className="text-sm text-white/60 mt-0.5">{toast.message}</p>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="flex-shrink-0 w-6 h-6 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/30 hover:text-white/60 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
