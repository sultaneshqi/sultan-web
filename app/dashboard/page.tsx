'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Smartphone, MessageSquare, Trophy, Settings,
  LogOut, Plus, Edit, Trash2, Eye, EyeOff, Check, X, Star,
  Download, TrendingUp, Users, BarChart3, Menu, Bell, Search,
  Upload, Image as ImageIcon, Link, Globe, Lock, RefreshCw, Save
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { ICON_MAP, slugify, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { App, Feedback, Achievement } from '@/types'

type Tab = 'overview' | 'apps' | 'feedback' | 'achievements' | 'settings'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ email: string } | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Data states
  const [apps, setApps] = useState<App[]>([])
  const [feedback, setFeedback] = useState<Feedback[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [dataLoading, setDataLoading] = useState(false)

  // Modal states
  const [appModal, setAppModal] = useState<{ open: boolean; editing: App | null }>({ open: false, editing: null })
  const [achModal, setAchModal] = useState<{ open: boolean; editing: Achievement | null }>({ open: false, editing: null })
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: string; id: string } | null>(null)

  // Check auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUser({ email: data.session.user.email || '' })
      } else {
        router.replace('/dashboard/login')
      }
      setAuthLoading(false)
    })
  }, [router])

  // Fetch data based on active tab
  useEffect(() => {
    if (!user) return
    fetchTabData(activeTab)
  }, [user, activeTab])

  async function fetchTabData(tab: Tab) {
    setDataLoading(true)
    try {
      if (tab === 'overview' || tab === 'apps') {
        const { data } = await supabase.from('apps').select('*').order('created_at', { ascending: false })
        if (data) setApps(data as App[])
      }
      if (tab === 'overview' || tab === 'feedback') {
        const { data } = await supabase
          .from('feedback')
          .select('*, apps(name)')
          .order('created_at', { ascending: false })
        if (data) setFeedback(data as Feedback[])
      }
      if (tab === 'achievements') {
        const { data } = await supabase.from('achievements').select('*').order('sort_order', { ascending: true })
        if (data) setAchievements(data as Achievement[])
      }
      if (tab === 'settings') {
        const { data } = await supabase.from('settings').select('key, value')
        if (data) {
          const map: Record<string, string> = {}
          data.forEach((s) => { if (s.value) map[s.key] = s.value })
          setSettings(map)
        }
      }
    } catch (err) {
      toast.error('خطأ في تحميل البيانات')
    } finally {
      setDataLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/dashboard/login')
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    )
  }

  const totalDownloads = apps.reduce((sum, a) => sum + a.download_count, 0)
  const pendingFeedback = feedback.filter((f) => !f.is_approved).length

  const navItems: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard size={18} /> },
    { id: 'apps', label: 'التطبيقات', icon: <Smartphone size={18} />, badge: apps.length },
    { id: 'feedback', label: 'الملاحظات', icon: <MessageSquare size={18} />, badge: pendingFeedback || undefined },
    { id: 'achievements', label: 'الإنجازات', icon: <Trophy size={18} /> },
    { id: 'settings', label: 'الإعدادات', icon: <Settings size={18} /> },
  ]

  return (
    <div className="min-h-screen flex" dir="rtl">
      {/* ============ SIDEBAR ============ */}
      <AnimatePresence>
        {(sidebarOpen || true) && (
          <motion.aside
            initial={{ x: 280 }}
            animate={{ x: 0 }}
            className={`
              fixed inset-y-0 right-0 z-40 w-64 glass border-l border-white/8
              lg:static lg:translate-x-0 transition-transform duration-300
              ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
            `}
          >
            <div className="flex flex-col h-full p-4">
              {/* Logo */}
              <div className="flex items-center gap-3 px-3 py-4 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-violet-800 flex items-center justify-center">
                  <BarChart3 size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-white text-sm">Sultan Eshqi</p>
                  <p className="text-xs text-white/40">لوحة التحكم</p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setSidebarOpen(false) }}
                    className={`sidebar-item w-full text-right justify-between ${activeTab === item.id ? 'active' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      {item.icon}
                      <span className="text-sm">{item.label}</span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </nav>

              {/* User Info */}
              <div className="pt-4 border-t border-white/5">
                <div className="flex items-center gap-3 px-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-violet-800 flex items-center justify-center text-xs font-bold text-white">
                    {user?.email.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white/70 truncate">{user?.email}</p>
                    <p className="text-xs text-white/30">مدير</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="sidebar-item w-full text-red-400 hover:bg-red-500/10"
                >
                  <LogOut size={16} />
                  <span className="text-sm">تسجيل الخروج</span>
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ============ MAIN CONTENT ============ */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Top bar */}
        <header className="glass border-b border-white/8 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 glass rounded-xl">
              <Menu size={18} />
            </button>
            <h1 className="text-lg font-bold text-white">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchTabData(activeTab)}
              className="p-2 glass rounded-xl text-white/50 hover:text-white transition-colors"
              title="تحديث"
            >
              <RefreshCw size={16} className={dataLoading ? 'animate-spin' : ''} />
            </button>
            {pendingFeedback > 0 && (
              <button
                onClick={() => setActiveTab('feedback')}
                className="relative p-2 glass rounded-xl text-amber-400"
              >
                <Bell size={16} />
                <span className="absolute -top-1 -left-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
                  {pendingFeedback}
                </span>
              </button>
            )}
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <OverviewTab apps={apps} feedback={feedback} totalDownloads={totalDownloads} pendingFeedback={pendingFeedback} setActiveTab={setActiveTab} />
              </motion.div>
            )}
            {activeTab === 'apps' && (
              <motion.div key="apps" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <AppsTab
                  apps={apps}
                  onRefresh={() => fetchTabData('apps')}
                  modal={appModal}
                  setModal={setAppModal}
                  deleteConfirm={deleteConfirm}
                  setDeleteConfirm={setDeleteConfirm}
                  setApps={setApps}
                />
              </motion.div>
            )}
            {activeTab === 'feedback' && (
              <motion.div key="feedback" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <FeedbackTab
                  feedback={feedback}
                  onRefresh={() => fetchTabData('feedback')}
                  setFeedback={setFeedback}
                />
              </motion.div>
            )}
            {activeTab === 'achievements' && (
              <motion.div key="achievements" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <AchievementsTab
                  achievements={achievements}
                  onRefresh={() => fetchTabData('achievements')}
                  modal={achModal}
                  setModal={setAchModal}
                  setAchievements={setAchievements}
                />
              </motion.div>
            )}
            {activeTab === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <SettingsTab settings={settings} setSettings={setSettings} onRefresh={() => fetchTabData('settings')} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

// =============================================
// OVERVIEW TAB
// =============================================
function OverviewTab({
  apps, feedback, totalDownloads, pendingFeedback, setActiveTab
}: {
  apps: App[]
  feedback: Feedback[]
  totalDownloads: number
  pendingFeedback: number
  setActiveTab: (tab: Tab) => void
}) {
  const stats = [
    { label: 'التطبيقات', value: apps.length, icon: <Smartphone size={20} />, color: 'from-purple-600 to-violet-700', change: 'نشط' },
    { label: 'التحميلات', value: totalDownloads, icon: <Download size={20} />, color: 'from-blue-600 to-blue-700', change: 'إجمالي' },
    { label: 'الملاحظات', value: feedback.length, icon: <MessageSquare size={20} />, color: 'from-green-600 to-emerald-700', change: 'كلها' },
    { label: 'بانتظار الموافقة', value: pendingFeedback, icon: <Bell size={20} />, color: 'from-amber-500 to-orange-600', change: 'تحتاج مراجعة' },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass gradient-border rounded-2xl p-5"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white mb-3`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-black text-white">{stat.value.toLocaleString()}</p>
            <p className="text-sm text-white/50 mt-0.5">{stat.label}</p>
            <p className="text-xs text-white/30 mt-1">{stat.change}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Apps */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-white">أحدث التطبيقات</h2>
          <button onClick={() => setActiveTab('apps')} className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
            عرض الكل
          </button>
        </div>
        {apps.length === 0 ? (
          <p className="text-center text-white/30 py-8 text-sm">لا توجد تطبيقات بعد</p>
        ) : (
          <div className="space-y-3">
            {apps.slice(0, 5).map((app) => (
              <div key={app.id} className="flex items-center gap-3 p-3 glass rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600/20 to-violet-900/40 flex items-center justify-center text-sm">
                  <Smartphone size={16} className="text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{app.name}</p>
                  <p className="text-xs text-white/40">{app.download_count} تحميل • {app.is_published ? 'منشور' : 'مخفي'}</p>
                </div>
                {app.featured && <span className="badge badge-purple text-xs">مميز</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Feedback */}
      {pendingFeedback > 0 && (
        <div className="glass rounded-2xl p-6 border border-amber-500/20">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell size={18} className="text-amber-400" />
              <h2 className="font-bold text-white">ملاحظات بانتظار الموافقة</h2>
            </div>
            <button onClick={() => setActiveTab('feedback')} className="text-sm text-amber-400 hover:text-amber-300">
              مراجعتها
            </button>
          </div>
          <p className="text-white/50 text-sm">{pendingFeedback} ملاحظة تحتاج موافقتك للنشر</p>
        </div>
      )}
    </div>
  )
}

// =============================================
// APPS TAB
// =============================================
function AppsTab({
  apps, onRefresh, modal, setModal, deleteConfirm, setDeleteConfirm, setApps
}: {
  apps: App[]
  onRefresh: () => void
  modal: { open: boolean; editing: App | null }
  setModal: (m: { open: boolean; editing: App | null }) => void
  deleteConfirm: { type: string; id: string } | null
  setDeleteConfirm: (d: { type: string; id: string } | null) => void
  setApps: React.Dispatch<React.SetStateAction<App[]>>
}) {
  const handleToggle = async (app: App, field: 'is_published' | 'featured') => {
    const { error } = await supabase
      .from('apps')
      .update({ [field]: !app[field] })
      .eq('id', app.id)
    if (error) { toast.error('حدث خطأ'); return }
    setApps((prev) => prev.map((a) => a.id === app.id ? { ...a, [field]: !a[field] } : a))
    toast.success('تم التحديث')
  }

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('apps').delete().eq('id', id)
    if (error) { toast.error('حدث خطأ في الحذف'); return }
    setApps((prev) => prev.filter((a) => a.id !== id))
    setDeleteConfirm(null)
    toast.success('تم حذف التطبيق')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-white/50 text-sm">{apps.length} تطبيق</p>
        <button
          onClick={() => setModal({ open: true, editing: null })}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus size={16} />
          إضافة تطبيق
        </button>
      </div>

      {apps.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <Smartphone size={48} className="text-white/15 mx-auto mb-4" />
          <p className="text-white/40 mb-4">لا توجد تطبيقات</p>
          <button onClick={() => setModal({ open: true, editing: null })} className="btn-primary text-sm">
            أضف أول تطبيق
          </button>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th className="text-right">التطبيق</th>
                <th className="text-right hidden md:table-cell">الفئة</th>
                <th className="text-right hidden lg:table-cell">التحميلات</th>
                <th className="text-center">منشور</th>
                <th className="text-center">مميز</th>
                <th className="text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((app) => (
                <tr key={app.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600/20 to-violet-900/40 flex items-center justify-center flex-shrink-0">
                        <Smartphone size={16} className="text-purple-400" />
                      </div>
                      <div>
                        <p className="font-medium text-white text-sm">{app.name}</p>
                        <p className="text-xs text-white/30">v{app.version}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden md:table-cell">
                    <span className="badge badge-blue">{app.category}</span>
                  </td>
                  <td className="hidden lg:table-cell">
                    <span className="flex items-center gap-1 text-white/60">
                      <Download size={12} />
                      {app.download_count.toLocaleString()}
                    </span>
                  </td>
                  <td className="text-center">
                    <button onClick={() => handleToggle(app, 'is_published')}>
                      {app.is_published
                        ? <Eye size={16} className="text-green-400 mx-auto" />
                        : <EyeOff size={16} className="text-white/30 mx-auto" />}
                    </button>
                  </td>
                  <td className="text-center">
                    <button onClick={() => handleToggle(app, 'featured')}>
                      <Star size={16} className={`mx-auto ${app.featured ? 'text-amber-400 fill-amber-400' : 'text-white/30'}`} fill={app.featured ? '#f59e0b' : 'none'} />
                    </button>
                  </td>
                  <td>
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => setModal({ open: true, editing: app })}
                        className="p-1.5 glass rounded-lg text-white/50 hover:text-white transition-colors"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm({ type: 'app', id: app.id })}
                        className="p-1.5 glass rounded-lg text-white/50 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* App Modal */}
      <AnimatePresence>
        {modal.open && (
          <AppModal
            editing={modal.editing}
            onClose={() => setModal({ open: false, editing: null })}
            onSave={onRefresh}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteConfirm?.type === 'app' && (
          <DeleteModal
            message="هل تريد حذف هذا التطبيق؟ سيتم حذف جميع الملاحظات المرتبطة به."
            onConfirm={() => handleDelete(deleteConfirm.id)}
            onCancel={() => setDeleteConfirm(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// =============================================
// APP MODAL (Add/Edit)
// =============================================
function AppModal({ editing, onClose, onSave }: { editing: App | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    name: editing?.name || '',
    short_description: editing?.short_description || '',
    description: editing?.description || '',
    icon_url: editing?.icon_url || '',
    download_url: editing?.download_url || '',
    version: editing?.version || '1.0.0',
    category: editing?.category || 'Productivity',
    platform: editing?.platform || 'Android',
    featured: editing?.featured || false,
    is_published: editing?.is_published ?? true,
    screenshots: (editing?.screenshots as string[] || []).join('\n'),
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('الاسم مطلوب'); return }
    setSaving(true)

    const payload = {
      name: form.name.trim(),
      slug: editing?.slug || slugify(form.name.trim()),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      icon_url: form.icon_url.trim() || null,
      download_url: form.download_url.trim() || null,
      version: form.version.trim(),
      category: form.category,
      platform: form.platform,
      featured: form.featured,
      is_published: form.is_published,
      screenshots: form.screenshots.split('\n').map((s) => s.trim()).filter(Boolean),
    }

    const query = editing
      ? supabase.from('apps').update(payload).eq('id', editing.id)
      : supabase.from('apps').insert(payload)

    const { error } = await query
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'تم تحديث التطبيق' : 'تم إضافة التطبيق')
    onSave()
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 bg-black/60 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass gradient-border rounded-2xl p-6 w-full max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{editing ? 'تعديل التطبيق' : 'إضافة تطبيق جديد'}</h2>
          <button onClick={onClose} className="p-2 glass rounded-xl text-white/50 hover:text-white"><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">اسم التطبيق *</label>
              <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">الإصدار</label>
              <input className="input-field" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} maxLength={20} />
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">الوصف المختصر *</label>
            <input className="input-field" value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} maxLength={300} />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">الوصف الكامل</label>
            <textarea className="input-field resize-none" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={3000} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">رابط الأيقونة</label>
              <input className="input-field" placeholder="https://..." value={form.icon_url} onChange={(e) => setForm({ ...form, icon_url: e.target.value })} type="url" />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">رابط التحميل (APK)</label>
              <input className="input-field" placeholder="https://..." value={form.download_url} onChange={(e) => setForm({ ...form, download_url: e.target.value })} type="url" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">روابط لقطات الشاشة (كل رابط في سطر)</label>
            <textarea
              className="input-field resize-none font-mono text-xs"
              rows={3}
              placeholder="https://example.com/screenshot1.png&#10;https://example.com/screenshot2.png"
              value={form.screenshots}
              onChange={(e) => setForm({ ...form, screenshots: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">الفئة</label>
              <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {['Productivity', 'Utility', 'Entertainment', 'Education', 'Finance', 'Health', 'Other'].map((c) => (
                  <option key={c} value={c} style={{ background: '#0a0a1e' }}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">المنصة</label>
              <select className="input-field" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                {['Android', 'iOS', 'Both'].map((p) => (
                  <option key={p} value={p} style={{ background: '#0a0a1e' }}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="w-4 h-4 accent-purple-600" />
              <span className="text-sm text-white/70">منشور</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="w-4 h-4 accent-purple-600" />
              <span className="text-sm text-white/70">مميز</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">إلغاء</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
              {editing ? 'حفظ التعديلات' : 'إضافة التطبيق'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

// =============================================
// FEEDBACK TAB
// =============================================
function FeedbackTab({
  feedback, onRefresh, setFeedback
}: {
  feedback: Feedback[]
  onRefresh: () => void
  setFeedback: React.Dispatch<React.SetStateAction<Feedback[]>>
}) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'public' | 'private'>('all')

  const filtered = feedback.filter((f) => {
    if (filter === 'pending') return !f.is_approved
    if (filter === 'public') return f.is_public && f.is_approved
    if (filter === 'private') return !f.is_public
    return true
  })

  const handleApprove = async (id: string) => {
    const { error } = await supabase.from('feedback').update({ is_approved: true }).eq('id', id)
    if (error) { toast.error('حدث خطأ'); return }
    setFeedback((prev) => prev.map((f) => f.id === id ? { ...f, is_approved: true } : f))
    toast.success('تمت الموافقة على الملاحظة ✓')
  }

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('feedback').delete().eq('id', id)
    if (error) { toast.error('حدث خطأ'); return }
    setFeedback((prev) => prev.filter((f) => f.id !== id))
    toast.success('تم حذف الملاحظة')
  }

  const counts = {
    all: feedback.length,
    pending: feedback.filter((f) => !f.is_approved).length,
    public: feedback.filter((f) => f.is_public && f.is_approved).length,
    private: feedback.filter((f) => !f.is_public).length,
  }

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {([
          { key: 'all', label: 'الكل' },
          { key: 'pending', label: 'بانتظار الموافقة' },
          { key: 'public', label: 'عامة موافق عليها' },
          { key: 'private', label: 'خاصة' },
        ] as const).map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f.key ? 'bg-purple-600 text-white' : 'glass text-white/60 hover:text-white'
            }`}
          >
            {f.label}
            {counts[f.key] > 0 && (
              <span className={`mr-2 text-xs ${filter === f.key ? 'text-white/70' : 'text-purple-400'}`}>
                ({counts[f.key]})
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <MessageSquare size={48} className="text-white/15 mx-auto mb-4" />
          <p className="text-white/40">لا توجد ملاحظات في هذا التصنيف</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const app = (item as Feedback & { apps?: { name: string } }).apps
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass gradient-border rounded-2xl p-5"
              >
                <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-violet-800 flex items-center justify-center text-sm font-bold text-white">
                      {item.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{item.name}</p>
                      <div className="flex items-center gap-2">
                        {item.email && <p className="text-xs text-white/40">{item.email}</p>}
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} size={10} className={star <= item.rating ? 'star-filled' : 'star-empty'} fill={star <= item.rating ? '#f59e0b' : 'none'} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {!item.is_public
                      ? <span className="badge badge-purple flex items-center gap-1"><Lock size={10} /> خاصة</span>
                      : <span className="badge badge-green flex items-center gap-1"><Globe size={10} /> عامة</span>}
                    {item.is_approved
                      ? <span className="badge badge-green">موافق عليها</span>
                      : <span className="badge" style={{ background: 'rgba(245,158,11,0.2)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)' }}>بانتظار الموافقة</span>}
                    {(app as { name: string } | undefined)?.name && (
                      <span className="badge badge-blue">{(app as { name: string }).name}</span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-white/70 leading-relaxed mb-3 pr-12">{item.message}</p>

                <div className="flex items-center justify-between pr-12">
                  <p className="text-xs text-white/30">{formatDate(item.created_at)}</p>
                  <div className="flex gap-2">
                    {!item.is_approved && item.is_public && (
                      <button
                        onClick={() => handleApprove(item.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg text-xs hover:bg-green-500/30 transition-colors"
                      >
                        <Check size={12} />
                        موافقة
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs hover:bg-red-500/30 transition-colors"
                    >
                      <Trash2 size={12} />
                      حذف
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// =============================================
// ACHIEVEMENTS TAB
// =============================================
function AchievementsTab({
  achievements, onRefresh, modal, setModal, setAchievements
}: {
  achievements: Achievement[]
  onRefresh: () => void
  modal: { open: boolean; editing: Achievement | null }
  setModal: (m: { open: boolean; editing: Achievement | null }) => void
  setAchievements: React.Dispatch<React.SetStateAction<Achievement[]>>
}) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('achievements').delete().eq('id', id)
    if (error) { toast.error('حدث خطأ'); return }
    setAchievements((prev) => prev.filter((a) => a.id !== id))
    setDeleteConfirm(null)
    toast.success('تم الحذف')
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setModal({ open: true, editing: null })} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} />
          إضافة إنجاز
        </button>
      </div>

      {achievements.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <Trophy size={48} className="text-white/15 mx-auto mb-4" />
          <p className="text-white/40 mb-4">لا توجد إنجازات</p>
          <button onClick={() => setModal({ open: true, editing: null })} className="btn-primary text-sm">أضف أول إنجاز</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((ach) => (
            <div key={ach.id} className="glass gradient-border rounded-2xl p-5 flex items-start gap-4">
              <div className="text-2xl">{ICON_MAP[ach.icon] || '🏆'}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="badge badge-purple text-xs mb-1">{ach.category}</span>
                    <h3 className="font-bold text-white text-sm mt-1">{ach.title}</h3>
                    {ach.description && <p className="text-xs text-white/50 mt-1">{ach.description}</p>}
                    {ach.achievement_date && <p className="text-xs text-white/30 mt-1">{formatDate(ach.achievement_date)}</p>}
                  </div>
                  <div className="flex gap-1 mr-2">
                    <button onClick={() => setModal({ open: true, editing: ach })} className="p-1.5 glass rounded-lg text-white/40 hover:text-white">
                      <Edit size={12} />
                    </button>
                    <button onClick={() => setDeleteConfirm(ach.id)} className="p-1.5 glass rounded-lg text-white/40 hover:text-red-400">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modal.open && (
          <AchievementModal
            editing={modal.editing}
            onClose={() => setModal({ open: false, editing: null })}
            onSave={onRefresh}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirm && (
          <DeleteModal
            message="هل تريد حذف هذا الإنجاز؟"
            onConfirm={() => handleDelete(deleteConfirm)}
            onCancel={() => setDeleteConfirm(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// =============================================
// ACHIEVEMENT MODAL
// =============================================
function AchievementModal({ editing, onClose, onSave }: { editing: Achievement | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    title: editing?.title || '',
    description: editing?.description || '',
    icon: editing?.icon || 'trophy',
    category: editing?.category || 'General',
    achievement_date: editing?.achievement_date || '',
    sort_order: editing?.sort_order || 0,
    is_published: editing?.is_published ?? true,
  })
  const [saving, setSaving] = useState(false)

  const icons = Object.keys(ICON_MAP)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) { toast.error('العنوان مطلوب'); return }
    setSaving(true)

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      icon: form.icon,
      category: form.category.trim(),
      achievement_date: form.achievement_date || null,
      sort_order: form.sort_order,
      is_published: form.is_published,
    }

    const query = editing
      ? supabase.from('achievements').update(payload).eq('id', editing.id)
      : supabase.from('achievements').insert(payload)

    const { error } = await query
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'تم التحديث' : 'تم إضافة الإنجاز')
    onSave()
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass gradient-border rounded-2xl p-6 w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{editing ? 'تعديل الإنجاز' : 'إضافة إنجاز'}</h2>
          <button onClick={onClose} className="p-2 glass rounded-xl text-white/50 hover:text-white"><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1">العنوان *</label>
            <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={200} />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">الوصف</label>
            <textarea className="input-field resize-none" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={500} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">الأيقونة</label>
              <div className="grid grid-cols-6 gap-1 p-2 glass rounded-xl">
                {icons.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setForm({ ...form, icon })}
                    className={`w-8 h-8 rounded-lg text-lg flex items-center justify-center transition-all ${form.icon === icon ? 'bg-purple-600' : 'hover:bg-white/10'}`}
                    title={icon}
                  >
                    {ICON_MAP[icon]}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-white/60 mb-1">الفئة</label>
                <input className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} maxLength={50} />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">التاريخ</label>
                <input type="date" className="input-field" value={form.achievement_date} onChange={(e) => setForm({ ...form, achievement_date: e.target.value })} />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="w-4 h-4 accent-purple-600" />
            <span className="text-sm text-white/70">منشور</span>
          </label>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">إلغاء</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

// =============================================
// SETTINGS TAB
// =============================================
function SettingsTab({
  settings, setSettings, onRefresh
}: {
  settings: Record<string, string>
  setSettings: React.Dispatch<React.SetStateAction<Record<string, string>>>
  onRefresh: () => void
}) {
  const [saving, setSaving] = useState(false)
  const [localSettings, setLocalSettings] = useState(settings)

  useEffect(() => {
    setLocalSettings(settings)
  }, [settings])

  const handleSave = async () => {
    setSaving(true)
    const updates = Object.entries(localSettings).map(([key, value]) =>
      supabase.from('settings').upsert({ key, value }, { onConflict: 'key' })
    )
    const results = await Promise.all(updates)
    setSaving(false)
    const hasError = results.some((r) => r.error)
    if (hasError) { toast.error('حدث خطأ في الحفظ'); return }
    setSettings(localSettings)
    toast.success('تم حفظ الإعدادات ✓')
  }

  const fields = [
    { key: 'hero_title', label: 'عنوان Hero', placeholder: 'مرحباً، أنا سلطان عشقي' },
    { key: 'hero_subtitle', label: 'وصف Hero', placeholder: 'مطور تطبيقات موبايل | Flutter Developer' },
    { key: 'site_bio', label: 'نبذة قصيرة', placeholder: 'Flutter Developer & Mobile App Creator' },
    { key: 'site_email', label: 'البريد الإلكتروني', placeholder: 'example@email.com' },
    { key: 'social_github', label: 'رابط GitHub', placeholder: 'https://github.com/username' },
    { key: 'social_twitter', label: 'رابط Twitter/X', placeholder: 'https://twitter.com/username' },
    { key: 'social_linkedin', label: 'رابط LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  ]

  return (
    <div className="max-w-2xl space-y-6">
      <div className="glass gradient-border rounded-2xl p-6">
        <h2 className="font-bold text-white mb-6 flex items-center gap-2">
          <Settings size={18} className="text-purple-400" />
          إعدادات الموقع
        </h2>

        <div className="space-y-4">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm text-white/60 mb-1">{field.label}</label>
              <input
                className="input-field"
                placeholder={field.placeholder}
                value={localSettings[field.key] || ''}
                onChange={(e) => setLocalSettings({ ...localSettings, [field.key]: e.target.value })}
              />
            </div>
          ))}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary mt-6 flex items-center gap-2"
        >
          {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
          حفظ الإعدادات
        </button>
      </div>

      {/* Password Change */}
      <div className="glass gradient-border rounded-2xl p-6">
        <h2 className="font-bold text-white mb-2 flex items-center gap-2">
          <Lock size={18} className="text-purple-400" />
          تغيير كلمة المرور
        </h2>
        <p className="text-sm text-white/40 mb-4">يمكنك تغيير كلمة المرور من إعدادات Supabase أو إرسال بريد إعادة تعيين</p>
        <button
          onClick={async () => {
            const { data } = await supabase.auth.getUser()
            if (data.user?.email) {
              await supabase.auth.resetPasswordForEmail(data.user.email)
              toast.success('تم إرسال رابط إعادة تعيين كلمة المرور')
            }
          }}
          className="btn-ghost text-sm"
        >
          إرسال رابط إعادة التعيين
        </button>
      </div>
    </div>
  )
}

// =============================================
// DELETE CONFIRM MODAL
// =============================================
function DeleteModal({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="glass gradient-border rounded-2xl p-6 w-full max-w-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <Trash2 size={20} className="text-red-400" />
          </div>
          <h3 className="font-bold text-white mb-2">تأكيد الحذف</h3>
          <p className="text-sm text-white/50 mb-6">{message}</p>
          <div className="flex gap-3">
            <button onClick={onCancel} className="btn-ghost flex-1 text-sm">إلغاء</button>
            <button onClick={onConfirm} className="flex-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl py-3 text-sm font-semibold hover:bg-red-500/30 transition-colors">
              حذف
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
