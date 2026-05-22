'use client'

import { motion } from 'framer-motion'
import { Star, MessageSquare, Calendar } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { Feedback } from '@/types'

interface PublicFeedbackProps {
  feedback: Feedback[]
}

export default function PublicFeedback({ feedback }: PublicFeedbackProps) {
  if (feedback.length === 0) {
    return (
      <div className="glass rounded-2xl p-10 text-center">
        <MessageSquare size={40} className="text-white/20 mx-auto mb-3" />
        <p className="text-white/40 text-sm">لا توجد ملاحظات عامة بعد</p>
        <p className="text-white/25 text-xs mt-1">كن أول من يشارك رأيه!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {feedback.map((item, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
          className="glass glass-hover gradient-border rounded-2xl p-5"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-violet-800 flex items-center justify-center text-sm font-bold text-white">
                {item.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{item.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={11}
                      className={star <= item.rating ? 'star-filled' : 'star-empty'}
                      fill={star <= item.rating ? '#f59e0b' : 'none'}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-white/30">
              <Calendar size={11} />
              <span>{formatDate(item.created_at)}</span>
            </div>
          </div>
          <p className="text-sm text-white/70 leading-relaxed">{item.message}</p>
        </motion.div>
      ))}
    </div>
  )
}
