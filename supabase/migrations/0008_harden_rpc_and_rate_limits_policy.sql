-- Migration: 0008_harden_rpc_and_rate_limits_policy.sql
-- Fixes Supabase Security Advisor lints on migration 0007:
-- 1. Switches public.sync_project_technologies to SECURITY INVOKER so RLS enforces privileges cleanly
-- 2. Adds explicit admin policy on public.rate_limits to clear rls_enabled_no_policy INFO lint

CREATE OR REPLACE FUNCTION public.sync_project_technologies(
  p_project_id UUID,
  p_tech_names TEXT[]
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_clean_names TEXT[];
BEGIN
  IF current_setting('role', true) <> 'service_role' AND NOT COALESCE((SELECT private.is_admin()), false) THEN
    RAISE EXCEPTION 'Unauthorized: admin privileges required';
  END IF;

  SELECT COALESCE(array_agg(DISTINCT trim(t)), '{}')
  INTO v_clean_names
  FROM unnest(COALESCE(p_tech_names, '{}')) AS t
  WHERE trim(t) <> '';

  IF array_length(v_clean_names, 1) IS NOT NULL THEN
    INSERT INTO public.technologies (name)
    SELECT name_val
    FROM unnest(v_clean_names) AS name_val
    ON CONFLICT (name) DO NOTHING;
  END IF;

  DELETE FROM public.project_technologies
  WHERE project_id = p_project_id;

  IF array_length(v_clean_names, 1) IS NOT NULL THEN
    INSERT INTO public.project_technologies (project_id, technology_id)
    SELECT p_project_id, tech.id
    FROM public.technologies tech
    WHERE tech.name = ANY(v_clean_names)
    ON CONFLICT (project_id, technology_id) DO NOTHING;
  END IF;
END;
$$;

DROP POLICY IF EXISTS "rate_limits_admin_select" ON public.rate_limits;
CREATE POLICY "rate_limits_admin_select"
  ON public.rate_limits FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));
