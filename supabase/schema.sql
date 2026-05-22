-- =============================================
-- Sultan Eshqi Personal Portfolio - Database Schema
-- Run this in your Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- APPS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS apps (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  short_description VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  icon_url TEXT,
  screenshots JSONB DEFAULT '[]'::jsonb,
  download_url TEXT,
  version VARCHAR(50) DEFAULT '1.0.0',
  category VARCHAR(100) DEFAULT 'Productivity',
  platform VARCHAR(50) DEFAULT 'Android',
  featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT true,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- FEEDBACK TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS feedback (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  message TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) DEFAULT 5,
  is_public BOOLEAN DEFAULT true,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ACHIEVEMENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS achievements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  icon VARCHAR(100) DEFAULT 'trophy',
  category VARCHAR(100) DEFAULT 'General',
  achievement_date DATE,
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ADMIN SETTINGS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Default settings
INSERT INTO settings (key, value) VALUES
  ('site_title', 'Sultan Eshqi'),
  ('site_bio', 'Flutter Developer & Mobile App Creator'),
  ('site_email', ''),
  ('social_github', ''),
  ('social_twitter', ''),
  ('social_linkedin', ''),
  ('hero_title', 'مرحباً، أنا سلطان عشقي'),
  ('hero_subtitle', 'مطور تطبيقات موبايل | Flutter Developer')
ON CONFLICT (key) DO NOTHING;

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

ALTER TABLE apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Public can view published apps" ON apps;
DROP POLICY IF EXISTS "Public can view approved public feedback" ON feedback;
DROP POLICY IF EXISTS "Public can submit feedback" ON feedback;
DROP POLICY IF EXISTS "Public can view published achievements" ON achievements;
DROP POLICY IF EXISTS "Public can read settings" ON settings;
DROP POLICY IF EXISTS "Admin full access to apps" ON apps;
DROP POLICY IF EXISTS "Admin full access to feedback" ON feedback;
DROP POLICY IF EXISTS "Admin full access to achievements" ON achievements;
DROP POLICY IF EXISTS "Admin full access to settings" ON settings;

-- Public can read published apps
CREATE POLICY "Public can view published apps" ON apps
  FOR SELECT USING (is_published = true);

-- Public can read approved public feedback
CREATE POLICY "Public can view approved public feedback" ON feedback
  FOR SELECT USING (is_public = true AND is_approved = true);

-- Public can insert feedback
CREATE POLICY "Public can submit feedback" ON feedback
  FOR INSERT WITH CHECK (true);

-- Public can read published achievements
CREATE POLICY "Public can view published achievements" ON achievements
  FOR SELECT USING (is_published = true);

-- Public can read settings
CREATE POLICY "Public can read settings" ON settings
  FOR SELECT USING (true);

-- Authenticated users (admin) can do everything
CREATE POLICY "Admin full access to apps" ON apps
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to feedback" ON feedback
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to achievements" ON achievements
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to settings" ON settings
  FOR ALL USING (auth.role() = 'authenticated');

-- =============================================
-- FUNCTIONS
-- =============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_apps_updated_at ON apps;
CREATE TRIGGER update_apps_updated_at
  BEFORE UPDATE ON apps
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_settings_updated_at ON settings;
CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Increment download count function (bypasses RLS)
CREATE OR REPLACE FUNCTION increment_download_count(app_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE apps SET download_count = download_count + 1 WHERE id = app_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- STORAGE BUCKETS (Run in Supabase Dashboard)
-- =============================================
-- 1. Create a bucket named "app-assets" (public)
-- 2. Create a bucket named "app-files" (public) for APK files

-- =============================================
-- SAMPLE DATA (Optional - remove in production)
-- =============================================
INSERT INTO achievements (title, description, icon, category, achievement_date, sort_order)
VALUES
  ('أول تطبيق على Google Play', 'نشر أول تطبيق موبايل على متجر جوجل بلاي', 'rocket', 'Development', '2024-01-01', 1),
  ('Flutter Developer', 'إتقان تطوير التطبيقات بإطار عمل Flutter', 'code', 'Skills', '2023-06-01', 2),
  ('مطور مستقل', 'بدء مسيرة التطوير المستقل', 'star', 'Career', '2023-01-01', 3)
ON CONFLICT DO NOTHING;
