-- Migration: 0001_initial_schema.sql
-- Normalized Relational PostgreSQL Schema for Yuvraj Soni's Developer Portfolio (Supabase)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Reusable updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. PROFILES (Primary Portfolio Profile)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  is_primary BOOLEAN NOT NULL DEFAULT true,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  professional_title TEXT NOT NULL,
  short_bio TEXT NOT NULL,
  detailed_bio TEXT NOT NULL,
  location TEXT NOT NULL,
  email TEXT NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone TEXT,
  profile_image_url TEXT,
  resume_url TEXT NOT NULL DEFAULT '/resume.pdf',
  github_url TEXT CHECK (github_url IS NULL OR github_url ~* '^https?://'),
  linkedin_url TEXT CHECK (linkedin_url IS NULL OR linkedin_url ~* '^https?://'),
  leetcode_url TEXT CHECK (leetcode_url IS NULL OR leetcode_url ~* '^https?://'),
  twitter_url TEXT CHECK (twitter_url IS NULL OR twitter_url ~* '^https?://'),
  website_url TEXT CHECK (website_url IS NULL OR website_url ~* '^https?://'),
  availability_status TEXT NOT NULL DEFAULT 'Open To Work',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT profiles_single_primary UNIQUE (is_primary)
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 2),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~* '^[a-z0-9-]+$'),
  short_description TEXT NOT NULL,
  detailed_description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Full Stack',
  thumbnail_url TEXT,
  github_url TEXT CHECK (github_url IS NULL OR github_url = '#' OR github_url ~* '^https?://'),
  live_demo_url TEXT CHECK (live_demo_url IS NULL OR live_demo_url = '#' OR live_demo_url ~* '^https?://'),
  features TEXT[] NOT NULL DEFAULT '{}',
  architecture TEXT,
  challenges TEXT,
  performance TEXT,
  future_improvements TEXT,
  code_snippet TEXT,
  metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
  article JSONB,
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  timeline TEXT,
  start_date DATE,
  completion_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_published_order
  ON public.projects (published, featured DESC, display_order ASC, created_at DESC);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. TECHNOLOGIES
CREATE TABLE IF NOT EXISTS public.technologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'General',
  icon_url TEXT,
  website_url TEXT CHECK (website_url IS NULL OR website_url ~* '^https?://'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PROJECT_TECHNOLOGIES (Many-to-Many)
CREATE TABLE IF NOT EXISTS public.project_technologies (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  technology_id UUID NOT NULL REFERENCES public.technologies(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, technology_id)
);

CREATE INDEX IF NOT EXISTS idx_project_technologies_tech
  ON public.project_technologies (technology_id);

-- 5. PROJECT_IMAGES
CREATE TABLE IF NOT EXISTS public.project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  caption TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_images_project_order
  ON public.project_images (project_id, display_order ASC);

-- 6. SKILLS (No arbitrary proficiency percentages)
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  icon_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skills_visible_category
  ON public.skills (is_visible, category, display_order ASC);

-- 7. EDUCATION
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  specialization TEXT,
  location TEXT,
  start_year INTEGER NOT NULL CHECK (start_year >= 1990 AND start_year <= 2100),
  end_year INTEGER CHECK (end_year IS NULL OR end_year >= start_year),
  grade TEXT,
  description TEXT,
  highlights TEXT[] NOT NULL DEFAULT '{}',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_education_order
  ON public.education (display_order ASC, start_year DESC);

-- 8. EXPERIENCE
CREATE TABLE IF NOT EXISTS public.experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization TEXT NOT NULL,
  role TEXT NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'Internship',
  location TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  currently_working BOOLEAN NOT NULL DEFAULT false,
  period_label TEXT,
  description TEXT,
  responsibilities TEXT[] NOT NULL DEFAULT '{}',
  achievements TEXT[] NOT NULL DEFAULT '{}',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_experience_dates CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_experience_order
  ON public.experience (display_order ASC, start_date DESC);

-- 9. ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  organization TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Milestone',
  tenure TEXT,
  description TEXT NOT NULL,
  highlights TEXT[] NOT NULL DEFAULT '{}',
  achievement_date TEXT,
  credential_url TEXT CHECK (credential_url IS NULL OR credential_url = '#' OR credential_url ~* '^https?://'),
  image_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_achievements_published_order
  ON public.achievements (published, is_featured DESC, display_order ASC);

-- 10. CERTIFICATES
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  issuing_organization TEXT NOT NULL,
  issue_date TEXT NOT NULL,
  category TEXT,
  summary TEXT,
  skills TEXT[] NOT NULL DEFAULT '{}',
  credential_id TEXT,
  credential_url TEXT CHECK (credential_url IS NULL OR credential_url = '#' OR credential_url ~* '^https?://'),
  certificate_image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_certificates_order
  ON public.certificates (display_order ASC, issue_date DESC);

-- 11. CONTACT_MESSAGES
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name TEXT NOT NULL CHECK (char_length(trim(sender_name)) >= 2),
  sender_email TEXT NOT NULL CHECK (sender_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject TEXT NOT NULL CHECK (char_length(trim(subject)) >= 4),
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 10),
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
  email_sent BOOLEAN NOT NULL DEFAULT false,
  email_provider TEXT,
  email_error TEXT,
  ip_hash TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status_created
  ON public.contact_messages (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contact_messages_email
  ON public.contact_messages (sender_email);

-- 12. SITE_SETTINGS
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Supporting Tables: BLOG_POSTS & PAGE_ANALYTICS
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT true,
  tags TEXT[] NOT NULL DEFAULT '{}',
  reading_time TEXT NOT NULL DEFAULT '5 min read',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.page_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL UNIQUE,
  views INTEGER NOT NULL DEFAULT 1,
  last_viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_page_analytics_updated_at
  BEFORE UPDATE ON public.page_analytics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
