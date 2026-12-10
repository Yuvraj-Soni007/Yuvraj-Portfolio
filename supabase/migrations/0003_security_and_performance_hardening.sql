-- Migration: 0003_security_and_performance_hardening.sql
-- Fixes Supabase Security & Performance Advisors:
-- 1. Sets immutable search_path on set_updated_at()
-- 2. Moves is_admin() out of exposed public schema into private schema
-- 3. Replaces FOR ALL admin policies with explicit INSERT/UPDATE/DELETE policies
--    and single initPlan-friendly SELECT policies to eliminate multiple_permissive_policies

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- 1. Fix mutable search_path on trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 2. Move SECURITY DEFINER helper out of exposed public schema
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE lower(email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated, service_role;

-- 3. Drop old policies before dropping public.is_admin()
DROP POLICY IF EXISTS "admin_users_admin_only" ON public.admin_users;
DROP POLICY IF EXISTS "profiles_public_read" ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin_write" ON public.profiles;
DROP POLICY IF EXISTS "projects_public_read_published" ON public.projects;
DROP POLICY IF EXISTS "projects_admin_write" ON public.projects;
DROP POLICY IF EXISTS "technologies_public_read" ON public.technologies;
DROP POLICY IF EXISTS "technologies_admin_write" ON public.technologies;
DROP POLICY IF EXISTS "project_technologies_public_read" ON public.project_technologies;
DROP POLICY IF EXISTS "project_technologies_admin_write" ON public.project_technologies;
DROP POLICY IF EXISTS "project_images_public_read" ON public.project_images;
DROP POLICY IF EXISTS "project_images_admin_write" ON public.project_images;
DROP POLICY IF EXISTS "skills_public_read_visible" ON public.skills;
DROP POLICY IF EXISTS "skills_admin_write" ON public.skills;
DROP POLICY IF EXISTS "education_public_read" ON public.education;
DROP POLICY IF EXISTS "education_admin_write" ON public.education;
DROP POLICY IF EXISTS "experience_public_read" ON public.experience;
DROP POLICY IF EXISTS "experience_admin_write" ON public.experience;
DROP POLICY IF EXISTS "achievements_public_read_published" ON public.achievements;
DROP POLICY IF EXISTS "achievements_admin_write" ON public.achievements;
DROP POLICY IF EXISTS "certificates_public_read" ON public.certificates;
DROP POLICY IF EXISTS "certificates_admin_write" ON public.certificates;
DROP POLICY IF EXISTS "contact_messages_admin_all" ON public.contact_messages;
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
DROP POLICY IF EXISTS "site_settings_admin_write" ON public.site_settings;
DROP POLICY IF EXISTS "blog_posts_public_read_published" ON public.blog_posts;
DROP POLICY IF EXISTS "blog_posts_admin_write" ON public.blog_posts;
DROP POLICY IF EXISTS "page_analytics_admin_all" ON public.page_analytics;

DROP POLICY IF EXISTS "portfolio_storage_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "portfolio_storage_admin_update" ON storage.objects;
DROP POLICY IF EXISTS "portfolio_storage_admin_delete" ON storage.objects;

DROP FUNCTION IF EXISTS public.is_admin();

-- 4. Recreate clean single-SELECT + explicit INSERT/UPDATE/DELETE policies

-- admin_users (admin only)
CREATE POLICY "admin_users_admin_select" ON public.admin_users FOR SELECT TO authenticated USING ((SELECT private.is_admin()));
CREATE POLICY "admin_users_admin_insert" ON public.admin_users FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_users_admin_update" ON public.admin_users FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_users_admin_delete" ON public.admin_users FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- profiles
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT TO anon, authenticated USING (is_primary = true OR (SELECT private.is_admin()));
CREATE POLICY "profiles_admin_insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "profiles_admin_update" ON public.profiles FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "profiles_admin_delete" ON public.profiles FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- projects
CREATE POLICY "projects_select" ON public.projects FOR SELECT TO anon, authenticated USING (published = true OR (SELECT private.is_admin()));
CREATE POLICY "projects_admin_insert" ON public.projects FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "projects_admin_update" ON public.projects FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "projects_admin_delete" ON public.projects FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- technologies
CREATE POLICY "technologies_select" ON public.technologies FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "technologies_admin_insert" ON public.technologies FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "technologies_admin_update" ON public.technologies FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "technologies_admin_delete" ON public.technologies FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- project_technologies
CREATE POLICY "project_technologies_select" ON public.project_technologies FOR SELECT TO anon, authenticated
  USING ((SELECT private.is_admin()) OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.published = true));
CREATE POLICY "project_technologies_admin_insert" ON public.project_technologies FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "project_technologies_admin_update" ON public.project_technologies FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "project_technologies_admin_delete" ON public.project_technologies FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- project_images
CREATE POLICY "project_images_select" ON public.project_images FOR SELECT TO anon, authenticated
  USING ((SELECT private.is_admin()) OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.published = true));
CREATE POLICY "project_images_admin_insert" ON public.project_images FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "project_images_admin_update" ON public.project_images FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "project_images_admin_delete" ON public.project_images FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- skills
CREATE POLICY "skills_select" ON public.skills FOR SELECT TO anon, authenticated USING (is_visible = true OR (SELECT private.is_admin()));
CREATE POLICY "skills_admin_insert" ON public.skills FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "skills_admin_update" ON public.skills FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "skills_admin_delete" ON public.skills FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- education
CREATE POLICY "education_select" ON public.education FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "education_admin_insert" ON public.education FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "education_admin_update" ON public.education FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "education_admin_delete" ON public.education FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- experience
CREATE POLICY "experience_select" ON public.experience FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "experience_admin_insert" ON public.experience FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "experience_admin_update" ON public.experience FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "experience_admin_delete" ON public.experience FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- achievements
CREATE POLICY "achievements_select" ON public.achievements FOR SELECT TO anon, authenticated USING (published = true OR (SELECT private.is_admin()));
CREATE POLICY "achievements_admin_insert" ON public.achievements FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "achievements_admin_update" ON public.achievements FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "achievements_admin_delete" ON public.achievements FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- certificates
CREATE POLICY "certificates_select" ON public.certificates FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "certificates_admin_insert" ON public.certificates FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "certificates_admin_update" ON public.certificates FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "certificates_admin_delete" ON public.certificates FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- contact_messages (admin only)
CREATE POLICY "contact_messages_admin_select" ON public.contact_messages FOR SELECT TO authenticated USING ((SELECT private.is_admin()));
CREATE POLICY "contact_messages_admin_insert" ON public.contact_messages FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "contact_messages_admin_update" ON public.contact_messages FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "contact_messages_admin_delete" ON public.contact_messages FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- site_settings
CREATE POLICY "site_settings_select" ON public.site_settings FOR SELECT TO anon, authenticated USING (setting_key NOT LIKE 'private_%' OR (SELECT private.is_admin()));
CREATE POLICY "site_settings_admin_insert" ON public.site_settings FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "site_settings_admin_update" ON public.site_settings FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "site_settings_admin_delete" ON public.site_settings FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- blog_posts
CREATE POLICY "blog_posts_select" ON public.blog_posts FOR SELECT TO anon, authenticated USING (published = true OR (SELECT private.is_admin()));
CREATE POLICY "blog_posts_admin_insert" ON public.blog_posts FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "blog_posts_admin_update" ON public.blog_posts FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "blog_posts_admin_delete" ON public.blog_posts FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- page_analytics (admin only)
CREATE POLICY "page_analytics_admin_select" ON public.page_analytics FOR SELECT TO authenticated USING ((SELECT private.is_admin()));
CREATE POLICY "page_analytics_admin_insert" ON public.page_analytics FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "page_analytics_admin_update" ON public.page_analytics FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "page_analytics_admin_delete" ON public.page_analytics FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- Storage policies using private.is_admin()
CREATE POLICY "portfolio_storage_admin_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('project-images', 'certificates', 'profile-assets', 'resume')
    AND (SELECT private.is_admin())
  );

CREATE POLICY "portfolio_storage_admin_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('project-images', 'certificates', 'profile-assets', 'resume')
    AND (SELECT private.is_admin())
  );

CREATE POLICY "portfolio_storage_admin_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id IN ('project-images', 'certificates', 'profile-assets', 'resume')
    AND (SELECT private.is_admin())
  );
