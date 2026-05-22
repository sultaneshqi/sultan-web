'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Download, Star, ArrowRight, Smartphone, Package } from 'lucide-react'
import type { App } from '@/types'

interface AppCardProps {
  app: App
  index?: number
}

export default function AppCard({ app, index = 0 }: AppCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass glass-hover glow-hover gradient-border rounded-2xl overflow-hidden group"
    >
      <div className="p-6">
        {/* App Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className="relative w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-purple-600/20 to-violet-900/40 border border-white/10">
            {app.icon_url ? (
              <Image
                src={app.icon_url}
                alt={app.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Smartphone size={28} className="text-purple-400" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-lg text-white truncate">{app.name}</h3>
              {app.featured && (
                <span className="badge badge-purple flex-shrink-0">
                  <Star size={10} className="ml-1" />
                  مميز
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="badge badge-blue">{app.category}</span>
              <span className="text-xs text-white/40">v{app.version}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-white/60 leading-relaxed mb-5 line-clamp-3">
          {app.short_description}
        </p>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-5 text-xs text-white/40">
          <div className="flex items-center gap-1">
            <Download size={12} />
            <span>{app.download_count.toLocaleString()} تحميل</span>
          </div>
          <div className="flex items-center gap-1">
            <Package size={12} />
            <span>{app.platform}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link
            href={`/apps/${app.slug}`}
            className="flex-1 btn-primary text-sm text-center flex items-center justify-center gap-2"
          >
            <span>عرض التطبيق</span>
            <ArrowRight size={14} />
          </Link>
          {app.download_url && (
            <a
              href={`/api/apps/${app.id}/download`}
              className="btn-ghost text-sm px-3 flex items-center"
              title="تحميل"
            >
              <Download size={16} />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )
}
