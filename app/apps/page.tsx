'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Smartphone } from 'lucide-react'
import Navbar from '@/components/Navbar'
import AppCard from '@/components/AppCard'
import { supabase } from '@/lib/supabase'
import type { App } from '@/types'

const categories = ['الكل', 'Productivity', 'Utility', 'Entertainment', 'Education', 'Finance', 'Other']

export default function AppsPage() {
  const [apps, setApps] = useState<App[]>([])
  const [filtered, setFiltered] = useState<App[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('الكل')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchApps() {
      const { data } = await supabase
        .from('apps')
        .select('*')
        .eq('is_published', true)
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false })

      if (data) {
        setApps(data as App[])
        setFiltered(data as App[])
      }
      setLoading(false)
    }
    fetchApps()
  }, [])

  useEffect(() => {
    let result = apps
    if (category !== 'الكل') {
      result = result.filter((a) => a.category === category)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.short_description.toLowerCase().includes(q)
      )
    }
    setFiltered(result)
  }, [search, category, apps])

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 pt-32 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <span className="badge badge-purple mb-4">تطبيقاتي</span>
          <h1 className="text-5xl font-black text-white mb-4">
            جميع <span className="gradient-text">التطبيقات</span>
          </h1>
          <p className="text-white/50 max-w-xl mx-auto">
            تطبيقات موبايل مبنية بـ Flutter لأندرويد
          </p>
        </motion.div>

        {/* Search & Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row gap-4 mb-10"
        >
          <div className="relative flex-1">
            <Search size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="ابحث عن تطبيق..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pr-11"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  category === cat
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
                    : 'glass text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Results count */}
        {!loading && (
          <p className="text-sm text-white/30 mb-6">
            {filtered.length} تطبيق {search || category !== 'الكل' ? 'في نتائج البحث' : ''}
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="glass rounded-2xl p-6">
                <div className="flex gap-4 mb-4">
                  <div className="loading-skeleton w-16 h-16 rounded-2xl" />
                  <div className="flex-1">
                    <div className="loading-skeleton h-5 w-2/3 mb-2" />
                    <div className="loading-skeleton h-4 w-1/3" />
                  </div>
                </div>
                <div className="loading-skeleton h-4 w-full mb-2" />
                <div className="loading-skeleton h-4 w-3/4 mb-6" />
                <div className="loading-skeleton h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 glass rounded-2xl">
            <Smartphone size={56} className="text-white/15 mx-auto mb-4" />
            <p className="text-white/40 text-lg">
              {apps.length === 0 ? 'لا توجد تطبيقات بعد' : 'لا توجد نتائج مطابقة'}
            </p>
            {apps.length > 0 && (
              <button
                onClick={() => { setSearch(''); setCategory('الكل') }}
                className="mt-4 text-sm text-purple-400 hover:text-purple-300 transition-colors"
              >
                مسح الفلاتر
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((app, i) => (
              <AppCard key={app.id} app={app} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
