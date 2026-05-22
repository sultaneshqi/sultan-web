'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, Star, User, Mail, MessageSquare, Lock, Globe } from 'lucide-react'
import toast from 'react-hot-toast'

interface FeedbackFormProps {
  appId: string
  appName: string
}

export default function FeedbackForm({ appId, appName }: FeedbackFormProps) {
  const [loading, setLoading] = useState(false)
  const [rating, setRating] = useState(5)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [isPublic, setIsPublic] = useState(true)
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.message.trim()) {
      toast.error('يرجى ملء الاسم والملاحظة على الأقل')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app_id: appId,
          name: form.name.trim(),
          email: form.email.trim() || null,
          message: form.message.trim(),
          rating,
          is_public: isPublic,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'حدث خطأ')
      }

      toast.success('شكراً! تم إرسال ملاحظتك بنجاح ✨')
      setForm({ name: '', email: '', message: '' })
      setRating(5)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'حدث خطأ غير متوقع'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass gradient-border rounded-2xl p-6"
    >
      <h3 className="text-xl font-bold text-white mb-1">أضف ملاحظتك</h3>
      <p className="text-sm text-white/50 mb-6">
        شاركنا رأيك في تطبيق <span className="text-purple-400">{appName}</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Rating */}
        <div>
          <label className="block text-sm text-white/60 mb-2">التقييم</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  size={28}
                  className={
                    star <= (hoveredRating || rating)
                      ? 'star-filled fill-amber-400'
                      : 'star-empty'
                  }
                  fill={star <= (hoveredRating || rating) ? '#f59e0b' : 'none'}
                />
              </button>
            ))}
            <span className="mr-2 text-sm text-white/40 self-center">
              {rating === 5 ? 'ممتاز' : rating === 4 ? 'جيد جداً' : rating === 3 ? 'جيد' : rating === 2 ? 'مقبول' : 'ضعيف'}
            </span>
          </div>
        </div>

        {/* Name */}
        <div className="relative">
          <User size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="اسمك *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field pr-11"
            required
            maxLength={100}
          />
        </div>

        {/* Email */}
        <div className="relative">
          <Mail size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="email"
            placeholder="بريدك الإلكتروني (اختياري)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-field pr-11"
            maxLength={200}
          />
        </div>

        {/* Message */}
        <div className="relative">
          <MessageSquare size={16} className="absolute right-4 top-4 text-white/30" />
          <textarea
            placeholder="اكتب ملاحظتك هنا... *"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            rows={4}
            className="input-field pr-11 resize-none"
            required
            maxLength={1000}
          />
          <span className="absolute left-4 bottom-3 text-xs text-white/20">
            {form.message.length}/1000
          </span>
        </div>

        {/* Visibility Toggle */}
        <div className="glass rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isPublic ? (
              <Globe size={18} className="text-green-400" />
            ) : (
              <Lock size={18} className="text-purple-400" />
            )}
            <div>
              <p className="text-sm font-medium text-white">
                {isPublic ? 'ملاحظة عامة' : 'ملاحظة خاصة'}
              </p>
              <p className="text-xs text-white/40">
                {isPublic
                  ? 'ستظهر للجميع بعد الموافقة'
                  : 'ستظهر للمطور فقط'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsPublic(!isPublic)}
            className={`relative w-12 h-6 rounded-full transition-all duration-300 ${
              isPublic ? 'bg-green-500' : 'bg-purple-600'
            }`}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${
                isPublic ? 'right-1' : 'left-1'
              }`}
            />
          </button>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Send size={16} />
              <span>إرسال الملاحظة</span>
            </>
          )}
        </button>
      </form>
    </motion.div>
  )
}
