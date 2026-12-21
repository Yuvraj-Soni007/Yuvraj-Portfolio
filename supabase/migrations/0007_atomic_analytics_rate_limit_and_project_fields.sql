-- Migration: 0007_atomic_analytics_rate_limit_and_project_fields.sql
-- 1. Adds domain_category, flagship, problem_statement, and stack_decisions to public.projects
-- 2. Adds atomic public.increment_page_view(TEXT) RPC to eliminate read-then-write races
-- 3. Adds transactional public.sync_project_technologies(UUID, TEXT[]) RPC to fix N+1 loops
-- 4. Adds persistent public.rate_limits table + public.consume_rate_limit(...) RPC for serverless rate limiting

-- ============================================================
-- 1. EXTEND PUBLIC.PROJECTS CASE STUDY COLUMNS
-- ============================================================
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS domain_category TEXT CHECK (
    domain_category IS NULL OR domain_category IN ('Full-Stack', 'AI & ML', 'UI/UX & Frontend')
  ),
  ADD COLUMN IF NOT EXISTS flagship BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS problem_statement TEXT,
  ADD COLUMN IF NOT EXISTS stack_decisions TEXT;

CREATE INDEX IF NOT EXISTS idx_projects_flagship_order
  ON public.projects (published, flagship DESC, display_order ASC);

-- ============================================================
-- 2. ATOMIC PAGE VIEW COUNTER RPC
-- ============================================================
CREATE OR REPLACE FUNCTION public.increment_page_view(p_path TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_views INTEGER;
  v_clean_path TEXT;
BEGIN
  v_clean_path := left(trim(COALESCE(p_path, '/')), 200);
  IF v_clean_path = '' THEN
    v_clean_path := '/';
  END IF;

  INSERT INTO public.page_analytics (path, views, last_viewed_at)
  VALUES (v_clean_path, 1, NOW())
  ON CONFLICT (path) DO UPDATE
    SET views = public.page_analytics.views + 1,
        last_viewed_at = NOW()
  RETURNING views INTO v_views;

  RETURN v_views;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_page_view(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_page_view(TEXT) TO service_role;

-- ============================================================
-- 3. TRANSACTIONAL PROJECT TECHNOLOGY SYNC RPC
-- ============================================================
CREATE OR REPLACE FUNCTION public.sync_project_technologies(
  p_project_id UUID,
  p_tech_names TEXT[]
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_clean_names TEXT[];
BEGIN
  -- Defense-in-depth authorization check (service_role or verified admin JWT)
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

REVOKE ALL ON FUNCTION public.sync_project_technologies(UUID, TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sync_project_technologies(UUID, TEXT[]) TO authenticated, service_role;

-- ============================================================
-- 4. PERSISTENT SERVERLESS RATE LIMITER
-- ============================================================
CREATE TABLE IF NOT EXISTS public.rate_limits (
  bucket_key TEXT PRIMARY KEY,
  request_count INTEGER NOT NULL DEFAULT 1,
  reset_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_at
  ON public.rate_limits (reset_at);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  p_key TEXT,
  p_limit INTEGER DEFAULT 5,
  p_window_seconds INTEGER DEFAULT 600
)
RETURNS TABLE(allowed BOOLEAN, remaining INTEGER, retry_after_seconds INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_count INTEGER;
  v_reset_at TIMESTAMPTZ;
  v_now TIMESTAMPTZ := NOW();
BEGIN
  -- Opportunistically prune stale expired buckets
  DELETE FROM public.rate_limits
  WHERE reset_at < v_now - INTERVAL '1 hour';

  INSERT INTO public.rate_limits (bucket_key, request_count, reset_at)
  VALUES (p_key, 1, v_now + make_interval(secs => GREATEST(1, p_window_seconds)))
  ON CONFLICT (bucket_key) DO UPDATE
    SET request_count = CASE
          WHEN public.rate_limits.reset_at <= v_now THEN 1
          ELSE public.rate_limits.request_count + 1
        END,
        reset_at = CASE
          WHEN public.rate_limits.reset_at <= v_now THEN v_now + make_interval(secs => GREATEST(1, p_window_seconds))
          ELSE public.rate_limits.reset_at
        END
  RETURNING public.rate_limits.request_count, public.rate_limits.reset_at
  INTO v_count, v_reset_at;

  allowed := v_count <= p_limit;
  remaining := GREATEST(0, p_limit - v_count);
  retry_after_seconds := GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_reset_at - v_now)))::INTEGER);
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, INTEGER) TO service_role;
