import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
}

export function Card({ children, className = '', hover = false, onClick }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? { scale: 1.01, y: -2 } : undefined}
      onClick={onClick}
      className={`rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 p-5
        ${hover ? 'cursor-pointer transition-shadow hover:shadow-lg hover:shadow-primary-500/10' : ''}
        ${className}`}
    >
      {children}
    </motion.div>
  )
}
