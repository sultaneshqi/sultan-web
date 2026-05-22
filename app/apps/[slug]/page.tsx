'use client'

import { useEffect, useState } from 'react'
import { useParams, notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Download, ArrowRight, Smartphone, Package, Star, Calendar,
  ChevronLeft, ChevronRight, Share2, Eye
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import FeedbackForm from '@/components/FeedbackForm'
import PublicFeedback from '@/components/PublicFeedback'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { App, Feedback } from '@/types'

export default function AppDetailPage() {
  const params = useParams()
  const slug = params?.slug as string

  const [app, setApp] = useState<App | null>(null)
  const [feedback, setFeedback] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)
  const [activeScreenshot, setActiveScreenshot] = useState(0)
  const [avgRating, setAvgRating] = useState(0)

  useEffect(() => {
    async function fetchApp() {
      const { data } = await supabase
        .from('apps')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .single()

      if (!data) {
        setLoading(false)
        return
      }
      setApp(data as App)

      // Fetch public approved feedback
      const { data: feedbackData } = await supabase
        .from('feedback')
        .select('*')
        .eq('app_id', data.id)
        .eq('is_public', true)
        .eq('is_approved', true)
        .order('created_at', { ascending: false })

      if (feedbackData) {
        setFeedback(feedbackData as Feedback[])
        if (feedbackData.length > 0) {
          const avg = feedbackData.reduce((sum, f) => sum + f.rating, 0) / feedbackData.length
          setAvgRating(avg)
        }
      }

      setLoading(false)
    }
    fetchApp()
  }, [slug])

  const handleDownload = async () => {
    if (!app?.download_url) return
    try {
      await fetch(`/api/apps/${app.id}/download`, { method: 'POST' })
    } catch {}
    window.open(app.download_url, '_blank')
  }

  const handleShare = async () => {
    try {
      await navigator.share({
        title: app?.name,
        text: app?.short_description,
        url: window.location.href,
      })
    } catch {
      navigator.clipboard.writeText(window.location.href)
      toast.success('تم نسخ الرابط!')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 pt-32">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="glass rounded-2xl p-6">
                <div className="flex gap-4">
                  <div className="loading-skeleton w-20 h-20 rounded-2xl" />
                  <div className="flex-1">
                    <div className="loading-skeleton h-7 w-1/2 mb-3" />
                    <div className="loading-skeleton h-4 w-1/3" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!app) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-4">التطبيق غير موجود</h1>
          <Link href="/apps" className="btn-primary">العودة للتطبيقات</Link>
        </div>
      </div>
    )
  }

  const screenshots = Array.isArray(app.screenshots) ? app.screenshots : []

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 pt-32 pb-24">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-white/40 mb-8">
          <Link href="/" className="hover:text-white/70 transition-colors">الرئيسية</Link>
          <span>/</span>
          <Link href="/apps" className="hover:text-white/70 transition-colors">التطبيقات</Link>
          <span>/</span>
          <span className="text-white/70">{app.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ===== MAIN CONTENT ===== */}
          <div className="lg:col-span-2 space-y-6">
            {/* App Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass gradient-border rounded-2xl p-6"
            >
              <div className="flex items-start gap-5">
                <div className="relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-purple-600/20 to-violet-900/40 border border-white/10">
                  {app.icon_url ? (
                    <Image src={app.icon_url} alt={app.name} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Smartphone size={32} className="text-purple-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <h1 className="text-2xl font-black text-white">{app.name}</h1>
                      <p className="text-white/50 text-sm mt-0.5">v{app.version}</p>
                    </div>
                    {app.featured && (
                      <span className="badge badge-purple">
                        <Star size={11} className="ml-1" />
                        مميز
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="badge badge-blue">{app.category}</span>
                    <span className="badge badge-green">{app.platform}</span>
                    {avgRating > 0 && (
                      <span className="badge badge-purple flex items-center gap-1">
                        <Star size={10} fill="currentColor" />
                        {avgRating.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-white/60 mt-5 leading-relaxed">{app.short_description}</p>

              {/* Stats row */}
              <div className="flex items-center gap-6 mt-5 pt-5 border-t border-white/5 text-sm text-white/40">
                <div className="flex items-center gap-1.5">
                  <Download size={14} />
                  <span>{app.download_count.toLocaleString()} تحميل</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Eye size={14} />
                  <span>{feedback.length} تقييم</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} />
                  <span>{formatDate(app.created_at)}</span>
                </div>
              </div>
            </motion.div>

            {/* Screenshots */}
            {screenshots.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass rounded-2xl p-6"
              >
                <h2 className="font-bold text-white text-lg mb-4">لقطات الشاشة</h2>

                {/* Main Screenshot */}
                <div className="relative aspect-[9/16] max-h-[500px] w-full max-w-sm mx-auto rounded-2xl overflow-hidden bg-black/30 mb-4">
                  <Image
                    src={screenshots[activeScreenshot]}
                    alt={`Screenshot ${activeScreenshot + 1}`}
                    fill
                    className="object-contain"
                  />
                  {screenshots.length > 1 && (
                    <>
                      <button
                        onClick={() => setActiveScreenshot((p) => Math.max(0, p - 1))}
                        disabled={activeScreenshot === 0}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 glass rounded-full flex items-center justify-center disabled:opacity-30"
                      >
                        <ChevronRight size={16} />
                      </button>
                      <button
                        onClick={() => setActiveScreenshot((p) => Math.min(screenshots.length - 1, p + 1))}
                        disabled={activeScreenshot === screenshots.length - 1}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 glass rounded-full flex items-center justify-center disabled:opacity-30"
                      >
                        <ChevronLeft size={16} />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnails */}
                {screenshots.length > 1 && (
                  <div className="flex gap-2 justify-center flex-wrap">
                    {screenshots.map((src, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveScreenshot(i)}
                        className={`relative w-14 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                          i === activeScreenshot ? 'border-purple-500' : 'border-white/10 opacity-50'
                        }`}
                      >
                        <Image src={src} alt={`thumb ${i}`} fill className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass rounded-2xl p-6"
            >
              <h2 className="font-bold text-white text-lg mb-4">عن التطبيق</h2>
              <div
                className="text-white/60 leading-relaxed text-sm whitespace-pre-line"
                dangerouslySetInnerHTML={{ __html: app.description.replace(/\n/g, '<br/>') }}
              />
            </motion.div>

            {/* Public Feedback */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <h2 className="font-bold text-white text-lg">
                آراء المستخدمين
                {feedback.length > 0 && (
                  <span className="text-sm font-normal text-white/40 mr-2">({feedback.length})</span>
                )}
              </h2>
              <PublicFeedback feedback={feedback} />
            </motion.div>
          </div>

          {/* ===== SIDEBAR ===== */}
          <div className="space-y-6">
            {/* Download Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass gradient-border rounded-2xl p-6 sticky top-28"
            >
              <div className="text-center mb-6">
                <div className="text-4xl font-black gradient-text mb-1">
                  {avgRating > 0 ? avgRating.toFixed(1) : 'جديد'}
                </div>
                {avgRating > 0 && (
                  <div className="flex justify-center gap-0.5 mb-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        className={star <= Math.round(avgRating) ? 'star-filled' : 'star-empty'}
                        fill={star <= Math.round(avgRating) ? '#f59e0b' : 'none'}
                      />
                    ))}
                  </div>
                )}
                <p className="text-xs text-white/40">{feedback.length} تقييم</p>
              </div>

              {app.download_url ? (
                <button
                  onClick={handleDownload}
                  className="btn-primary w-full flex items-center justify-center gap-2 mb-3"
                >
                  <Download size={18} />
                  تحميل التطبيق
                </button>
              ) : (
                <div className="glass rounded-xl p-3 text-center text-sm text-white/40 mb-3">
                  رابط التحميل غير متاح حالياً
                </div>
              )}

              <button
                onClick={handleShare}
                className="btn-ghost w-full flex items-center justify-center gap-2"
              >
                <Share2 size={16} />
                مشاركة التطبيق
              </button>

              <div className="mt-5 pt-5 border-t border-white/5 space-y-3 text-sm">
                <div className="flex justify-between text-white/50">
                  <span>المنصة</span>
                  <span className="text-white">{app.platform}</span>
                </div>
                <div className="flex justify-between text-white/50">
                  <span>الإصدار</span>
                  <span className="text-white">v{app.version}</span>
                </div>
                <div className="flex justify-between text-white/50">
                  <span>الفئة</span>
                  <span className="text-white">{app.category}</span>
                </div>
                <div className="flex justify-between text-white/50">
                  <span>التحميلات</span>
                  <span className="text-white">{app.download_count.toLocaleString()}</span>
                </div>
              </div>
            </motion.div>

            {/* Feedback Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <FeedbackForm appId={app.id} appName={app.name} />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
