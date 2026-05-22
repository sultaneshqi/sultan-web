'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import type { Variants } from 'framer-motion'
import {
  ArrowDown, Code2, Download,
  Mail, ArrowRight, ArrowUpRight,
  Trophy, Smartphone,
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import AppCard from '@/components/AppCard'
import { supabase } from '@/lib/supabase'
import { ICON_MAP, formatDate } from '@/lib/utils'
import type { App, Achievement } from '@/types'

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: 'easeOut' as const },
  }),
}

const SKILLS = ['Flutter', 'Dart', 'Firebase', 'Supabase', 'Android', 'REST APIs', 'Git', 'UI/UX']

export default function LandingPage() {
  const [apps, setApps] = useState<App[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [settings, setSettings] = useState({
    hero_title: 'Sultan Eshqi',
    hero_subtitle: 'Flutter Developer',
    site_bio: '',
    social_github: '',
    social_twitter: '',
    social_linkedin: '',
    site_email: '',
  })
  const [loadingApps, setLoadingApps] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const { data: appsData } = await supabase
        .from('apps')
        .select('*')
        .eq('is_published', true)
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(6)
      if (appsData) setApps(appsData as App[])
      setLoadingApps(false)

      const { data: achData } = await supabase
        .from('achievements')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
      if (achData) setAchievements(achData as Achievement[])

      const { data: settingsData } = await supabase.from('settings').select('key, value')
      if (settingsData) {
        const map: Record<string, string> = {}
        settingsData.forEach((s) => { if (s.value) map[s.key] = s.value })
        setSettings((prev) => ({ ...prev, ...map }))
      }
    }
    fetchData()
  }, [])

  const totalDownloads = apps.reduce((sum, app) => sum + app.download_count, 0)

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-screen flex items-center justify-center px-4 pt-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <div className="absolute top-[38%] left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/8 to-transparent" />
          <div className="absolute top-[65%] left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/5 to-transparent" />
        </div>

        <div className="max-w-4xl mx-auto w-full flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-purple-500/20 text-purple-300/70 text-xs font-mono uppercase tracking-widest mb-10"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Available · Flutter Developer
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(3rem,10vw,6.5rem)] font-black tracking-tight leading-none mb-5"
          >
            <span className="gradient-text">Sultan</span>
            <span className="text-white"> Eshqi</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="text-white/35 text-base font-light tracking-[0.3em] uppercase mb-8"
          >
            Mobile App Developer
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="text-white/55 text-lg sm:text-xl max-w-xl leading-relaxed mb-12"
          >
            {'أصمّم وأبني تطبيقات Android بجودة عالية —'}
            <span className="text-white/75"> من الفكرة إلى المتجر.</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.55 }}
            className="flex flex-col sm:flex-row gap-3 mb-20"
          >
            <Link href="/apps" className="btn-primary flex items-center justify-center gap-2 text-sm">
              <Smartphone size={16} />
              تصفح التطبيقات
              <ArrowUpRight size={14} className="opacity-60" />
            </Link>
            <a href="#contact" className="btn-ghost flex items-center justify-center gap-2 text-sm">
              <Mail size={16} />
              تواصل معي
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.68 }}
            className="flex items-center glass rounded-2xl px-2 py-4 gap-0"
          >
            {[
              { value: apps.length > 0 ? `${apps.length}+` : '—', label: 'تطبيق' },
              { value: totalDownloads > 0 ? `${totalDownloads.toLocaleString()}+` : '—', label: 'تحميل' },
              { value: achievements.length > 0 ? `${achievements.length}+` : '—', label: 'إنجاز' },
            ].map((stat, i) => (
              <div key={i} className="text-center px-8 border-r border-white/8 last:border-0">
                <p className="text-xl font-black gradient-text leading-none">{stat.value}</p>
                <p className="text-xs text-white/30 mt-1 tracking-wide">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/20"
        >
          <motion.div animate={{ y: [0, 7, 0] }} transition={{ duration: 2.2, repeat: Infinity }}>
            <ArrowDown size={14} />
          </motion.div>
        </motion.div>
      </section>

      {/* APPS */}
      <section className="py-28 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible"
            viewport={{ once: true }} custom={0}
            className="flex items-end justify-between mb-14"
          >
            <div>
              <p className="text-purple-400/70 text-xs font-mono uppercase tracking-widest mb-3">/ التطبيقات</p>
              <h2 className="text-4xl font-black text-white">
                ما بنيته <span className="gradient-text">حتى الآن</span>
              </h2>
            </div>
            {apps.length > 0 && (
              <Link href="/apps" className="hidden sm:flex items-center gap-2 text-sm text-white/35 hover:text-white/70 transition-colors group">
                عرض الكل
                <ArrowRight size={14} className="group-hover:translate-x-[-3px] transition-transform" />
              </Link>
            )}
          </motion.div>

          {loadingApps ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass rounded-2xl p-6 h-52">
                  <div className="flex gap-4 mb-4">
                    <div className="loading-skeleton w-14 h-14 rounded-2xl flex-shrink-0" />
                    <div className="flex-1 space-y-2 pt-1">
                      <div className="loading-skeleton h-4 w-2/3 rounded" />
                      <div className="loading-skeleton h-3 w-1/3 rounded" />
                    </div>
                  </div>
                  <div className="loading-skeleton h-3 w-full rounded mb-2" />
                  <div className="loading-skeleton h-3 w-4/5 rounded mb-5" />
                  <div className="loading-skeleton h-9 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : apps.length === 0 ? (
            <div className="text-center py-24 glass rounded-3xl border border-dashed border-white/8">
              <Smartphone size={36} className="text-white/15 mx-auto mb-4" />
              <p className="text-white/25 text-sm">لا توجد تطبيقات بعد</p>
              <p className="text-white/15 text-xs mt-1">أضفها من لوحة التحكم</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {apps.map((app, i) => <AppCard key={app.id} app={app} index={i} />)}
            </div>
          )}

          {apps.length > 0 && (
            <div className="flex justify-center mt-10 sm:hidden">
              <Link href="/apps" className="btn-ghost flex items-center gap-2 text-sm">
                عرض جميع التطبيقات <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section id="achievements" className="py-28 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible"
            viewport={{ once: true }} custom={0}
            className="mb-14"
          >
            <p className="text-purple-400/70 text-xs font-mono uppercase tracking-widest mb-3">/ الإنجازات</p>
            <h2 className="text-4xl font-black text-white">
              محطات <span className="gradient-text">مهمة</span>
            </h2>
          </motion.div>

          {achievements.length === 0 ? (
            <div className="text-center py-24 glass rounded-3xl border border-dashed border-white/8">
              <Trophy size={36} className="text-white/15 mx-auto mb-4" />
              <p className="text-white/25 text-sm">لا توجد إنجازات بعد</p>
              <p className="text-white/15 text-xs mt-1">أضفها من لوحة التحكم</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements.map((ach, i) => (
                <motion.div
                  key={ach.id}
                  variants={fadeUp} initial="hidden" whileInView="visible"
                  viewport={{ once: true }} custom={i}
                  className="glass glass-hover rounded-2xl p-5 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/15 flex items-center justify-center text-lg flex-shrink-0 group-hover:border-purple-400/30 transition-colors">
                      {ICON_MAP[ach.icon] || '🏆'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <span className="badge badge-purple text-xs">{ach.category}</span>
                        {ach.achievement_date && (
                          <span className="text-xs text-white/20">{formatDate(ach.achievement_date)}</span>
                        )}
                      </div>
                      <h3 className="font-semibold text-white/90 text-sm leading-snug">{ach.title}</h3>
                      {ach.description && (
                        <p className="text-xs text-white/38 mt-1.5 leading-relaxed">{ach.description}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ABOUT / STACK */}
      <section className="py-28 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible"
            viewport={{ once: true }} custom={0}
            className="glass gradient-border rounded-3xl p-8 md:p-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
              <div>
                <p className="text-purple-400/70 text-xs font-mono uppercase tracking-widest mb-5">/ عني</p>
                <h2 className="text-3xl font-black text-white mb-4 leading-tight">
                  مطور موبايل<br />
                  <span className="gradient-text">متخصص في Flutter</span>
                </h2>
                <p className="text-white/45 leading-relaxed text-sm">
                  {settings.site_bio ||
                    'أبني تطبيقات Android عالية الأداء بتجربة مستخدم مصقولة. شغفي هو تحويل الأفكار إلى منتجات حقيقية يستخدمها الناس.'}
                </p>
              </div>
              <div>
                <p className="text-white/25 text-xs uppercase tracking-widest mb-4 font-mono">Tech Stack</p>
                <div className="flex flex-wrap gap-2">
                  {SKILLS.map((skill, i) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.85 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.04 }}
                      className="px-3.5 py-1.5 glass rounded-xl text-xs text-white/60 border border-white/5 hover:border-purple-500/25 hover:text-white/85 transition-all cursor-default"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="py-28 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible"
            viewport={{ once: true }} custom={0}
          >
            <p className="text-purple-400/70 text-xs font-mono uppercase tracking-widest mb-5">/ تواصل</p>
            <h2 className="text-4xl font-black text-white mb-3">
              لنبني شيئاً <span className="gradient-text">رائعاً</span>
            </h2>
            <p className="text-white/35 text-sm mb-10 leading-relaxed">
              لديك فكرة تطبيق؟ أو تريد التعاون في مشروع؟
            </p>
            <div className="flex justify-center gap-3 flex-wrap">
              {settings.social_github && (
                <a href={settings.social_github} target="_blank" rel="noopener noreferrer"
                  className="btn-ghost flex items-center gap-1.5 text-sm">
                  GitHub <ArrowUpRight size={13} className="opacity-40" />
                </a>
              )}
              {settings.social_twitter && (
                <a href={settings.social_twitter} target="_blank" rel="noopener noreferrer"
                  className="btn-ghost flex items-center gap-1.5 text-sm">
                  X / Twitter <ArrowUpRight size={13} className="opacity-40" />
                </a>
              )}
              {settings.social_linkedin && (
                <a href={settings.social_linkedin} target="_blank" rel="noopener noreferrer"
                  className="btn-ghost flex items-center gap-1.5 text-sm">
                  LinkedIn <ArrowUpRight size={13} className="opacity-40" />
                </a>
              )}
              {settings.site_email && (
                <a href={`mailto:${settings.site_email}`}
                  className="btn-primary flex items-center gap-2 text-sm">
                  <Mail size={15} />
                  مراسلتي
                </a>
              )}
              {!settings.social_github && !settings.social_twitter && !settings.social_linkedin && !settings.site_email && (
                <p className="text-white/20 text-xs">أضف بيانات التواصل من لوحة التحكم</p>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 px-4 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-white/20 text-xs font-mono">Sultan Eshqi © {new Date().getFullYear()}</p>
          <p className="text-white/12 text-xs flex items-center gap-1.5">
            <Code2 size={11} className="text-purple-400/50" />
            Built with Next.js
          </p>
          <Link href="/dashboard" className="text-white/15 text-xs hover:text-white/35 transition-colors">
            Dashboard
          </Link>
        </div>
      </footer>
    </div>
  )
}
