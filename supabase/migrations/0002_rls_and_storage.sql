-- Migration: 0002_rls_and_storage.sql
-- Row Level Security (RLS), Admin Whitelist, and Storage Bucket Security Policies

-- Admin whitelist table (managed via SQL / Supabase Dashboard; never exposed publicly)
CREATE TABLE IF NOT EXISTS public.admin_users (
  email TEXT PRIMARY KEY CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default portfolio owner email (add additional admin emails via SQL as needed)
INSERT INTO public.admin_users (email)
VALUES ('soniyuvi0987@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- Server-verified helper function for RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE lower(email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  );
$$;

-- Enable RLS across all tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_analytics ENABLE ROW LEVEL SECURITY;

-- Restrict admin_users table to admins only
CREATE POLICY "admin_users_admin_only"
  ON public.admin_users FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Public Read Policies (Read-only for public portfolio visitors)
CREATE POLICY "profiles_public_read"
  ON public.profiles FOR SELECT
  USING (is_primary = true);

CREATE POLICY "projects_public_read_published"
  ON public.projects FOR SELECT
  USING (published = true);

CREATE POLICY "technologies_public_read"
  ON public.technologies FOR SELECT
  USING (true);

CREATE POLICY "project_technologies_public_read"
  ON public.project_technologies FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.published = true
    )
  );

CREATE POLICY "project_images_public_read"
  ON public.project_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.published = true
    )
  );

CREATE POLICY "skills_public_read_visible"
  ON public.skills FOR SELECT
  USING (is_visible = true);

CREATE POLICY "education_public_read"
  ON public.education FOR SELECT
  USING (true);

CREATE POLICY "experience_public_read"
  ON public.experience FOR SELECT
  USING (true);

CREATE POLICY "achievements_public_read_published"
  ON public.achievements FOR SELECT
  USING (published = true);

CREATE POLICY "certificates_public_read"
  ON public.certificates FOR SELECT
  USING (true);

CREATE POLICY "blog_posts_public_read_published"
  ON public.blog_posts FOR SELECT
  USING (published = true);

CREATE POLICY "site_settings_public_read"
  ON public.site_settings FOR SELECT
  USING (setting_key NOT LIKE 'private_%');

-- Contact messages: NEVER publicly readable, updatable, or deletable.
-- Inserts are handled server-side via Next.js Route Handler after Zod + rate-limit validation.
CREATE POLICY "contact_messages_admin_all"
  ON public.contact_messages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Page analytics: Admin-only read; server increments via service role
CREATE POLICY "page_analytics_admin_all"
  ON public.page_analytics FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Admin Full Write Policies on Content Tables
CREATE POLICY "profiles_admin_write"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "projects_admin_write"
  ON public.projects FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "technologies_admin_write"
  ON public.technologies FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "project_technologies_admin_write"
  ON public.project_technologies FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "project_images_admin_write"
  ON public.project_images FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "skills_admin_write"
  ON public.skills FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "education_admin_write"
  ON public.education FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "experience_admin_write"
  ON public.experience FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "achievements_admin_write"
  ON public.achievements FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "certificates_admin_write"
  ON public.certificates FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "site_settings_admin_write"
  ON public.site_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "blog_posts_admin_write"
  ON public.blog_posts FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('project-images', 'project-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('certificates', 'certificates', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('profile-assets', 'profile-assets', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('resume', 'resume', true, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for portfolio media buckets
CREATE POLICY "portfolio_storage_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('project-images', 'certificates', 'profile-assets', 'resume'));

-- Admin-only upload, update, and delete on storage buckets
CREATE POLICY "portfolio_storage_admin_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('project-images', 'certificates', 'profile-assets', 'resume')
    AND public.is_admin()
  );

CREATE POLICY "portfolio_storage_admin_update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('project-images', 'certificates', 'profile-assets', 'resume')
    AND public.is_admin()
  );

CREATE POLICY "portfolio_storage_admin_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('project-images', 'certificates', 'profile-assets', 'resume')
    AND public.is_admin()
  );
