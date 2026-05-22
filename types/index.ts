export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface App {
  id: string
  name: string
  slug: string
  short_description: string
  description: string
  icon_url: string | null
  screenshots: string[]
  download_url: string | null
  version: string
  category: string
  platform: string
  featured: boolean
  is_published: boolean
  download_count: number
  created_at: string
  updated_at: string
}

export interface Feedback {
  id: string
  app_id: string
  name: string
  email: string | null
  message: string
  rating: number
  is_public: boolean
  is_approved: boolean
  created_at: string
}

export interface Achievement {
  id: string
  title: string
  description: string | null
  icon: string
  category: string
  achievement_date: string | null
  sort_order: number
  is_published: boolean
  created_at: string
}

export interface Setting {
  id: string
  key: string
  value: string | null
  updated_at: string
}

export interface SiteSettings {
  site_title: string
  site_bio: string
  site_email: string
  social_github: string
  social_twitter: string
  social_linkedin: string
  hero_title: string
  hero_subtitle: string
}
