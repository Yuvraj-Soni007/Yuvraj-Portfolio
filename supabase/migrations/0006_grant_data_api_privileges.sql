-- Migration: 0006_grant_data_api_privileges.sql
-- Grants explicit Postgres schema/table privileges to anon, authenticated, and service_role
-- so Supabase Data API + RLS policies work cleanly.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Public read-only tables (filtered by RLS policies)
GRANT SELECT ON
  public.profiles,
  public.projects,
  public.technologies,
  public.project_technologies,
  public.project_images,
  public.skills,
  public.education,
  public.experience,
  public.achievements,
  public.certificates,
  public.blog_posts,
  public.site_settings
TO anon, authenticated;

-- Public contact submission insert only (RLS restricts SELECT/UPDATE/DELETE to admins)
GRANT INSERT ON public.contact_messages TO anon, authenticated;

-- Authenticated admin operations (RLS enforces private.is_admin() on every write/private read)
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.projects,
  public.technologies,
  public.project_technologies,
  public.project_images,
  public.skills,
  public.education,
  public.experience,
  public.achievements,
  public.certificates,
  public.contact_messages,
  public.site_settings,
  public.blog_posts,
  public.page_analytics,
  public.admin_users
TO authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
