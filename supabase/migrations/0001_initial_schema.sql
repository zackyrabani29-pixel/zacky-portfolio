-- =============================================================================
-- ZACKY Personal Portfolio — Initial Supabase PostgreSQL Migration
-- Tables: admin_users, projects, contact_messages, portfolio_content
-- Security: Row Level Security (RLS) enabled on ALL tables
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------- Helper: updated_at trigger ----------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------- Table: admin_users ----------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  display_name text NOT NULL DEFAULT 'Admin',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- Helper: is_admin() ----------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND is_active = true
  );
$$;

-- ---------- Table: projects ----------
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  subtitle_en text DEFAULT '',
  subtitle_id text DEFAULT '',
  description_en text NOT NULL CHECK (char_length(description_en) BETWEEN 1 AND 4000),
  description_id text NOT NULL CHECK (char_length(description_id) BETWEEN 1 AND 4000),
  problem_en text DEFAULT '',
  problem_id text DEFAULT '',
  features_en jsonb NOT NULL DEFAULT '[]'::jsonb,
  features_id jsonb NOT NULL DEFAULT '[]'::jsonb,
  tech_stack jsonb NOT NULL DEFAULT '[]'::jsonb,
  screenshots jsonb NOT NULL DEFAULT '[]'::jsonb,
  github_url text CHECK (github_url IS NULL OR github_url = '' OR github_url ~ '^https?://'),
  live_demo_url text CHECK (live_demo_url IS NULL OR live_demo_url = '' OR live_demo_url ~ '^https?://'),
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_projects_published_sort
  ON public.projects (is_published, sort_order ASC, created_at DESC);

-- ---------- Table: contact_messages ----------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 180 AND email ~ '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'),
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 2 AND 160),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  status text NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'id')),
  email_sent boolean NOT NULL DEFAULT false,
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_contact_messages_updated_at ON public.contact_messages;
CREATE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_messages_status_created
  ON public.contact_messages (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_created
  ON public.contact_messages (created_at DESC);

-- ---------- Table: portfolio_content ----------
CREATE TABLE IF NOT EXISTS public.portfolio_content (
  key text PRIMARY KEY CHECK (key ~ '^[a-z0-9_.-]+$'),
  section text NOT NULL CHECK (char_length(section) BETWEEN 1 AND 60),
  value_en text NOT NULL DEFAULT '',
  value_id text NOT NULL DEFAULT '',
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_portfolio_content_updated_at ON public.portfolio_content;
CREATE TRIGGER trg_portfolio_content_updated_at
  BEFORE UPDATE ON public.portfolio_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_portfolio_content_section
  ON public.portfolio_content (section);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_content ENABLE ROW LEVEL SECURITY;

-- admin_users: users may only inspect their own record; admins may inspect all
DROP POLICY IF EXISTS "admin_users_select_self_or_admin" ON public.admin_users;
CREATE POLICY "admin_users_select_self_or_admin"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- projects: public reads published; admins manage everything
DROP POLICY IF EXISTS "projects_public_select_published" ON public.projects;
CREATE POLICY "projects_public_select_published"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "projects_admin_insert" ON public.projects;
CREATE POLICY "projects_admin_insert"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_admin_update" ON public.projects;
CREATE POLICY "projects_admin_update"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_admin_delete" ON public.projects;
CREATE POLICY "projects_admin_delete"
  ON public.projects FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- portfolio_content: public reads; admins manage writes
DROP POLICY IF EXISTS "content_public_select" ON public.portfolio_content;
CREATE POLICY "content_public_select"
  ON public.portfolio_content FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "content_admin_insert" ON public.portfolio_content;
CREATE POLICY "content_admin_insert"
  ON public.portfolio_content FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "content_admin_update" ON public.portfolio_content;
CREATE POLICY "content_admin_update"
  ON public.portfolio_content FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "content_admin_delete" ON public.portfolio_content;
CREATE POLICY "content_admin_delete"
  ON public.portfolio_content FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- contact_messages: private — inserts flow through validated /api/contact (service role);
-- only verified admins may SELECT / UPDATE / DELETE.
DROP POLICY IF EXISTS "messages_admin_select" ON public.contact_messages;
CREATE POLICY "messages_admin_select"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "messages_admin_update" ON public.contact_messages;
CREATE POLICY "messages_admin_update"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "messages_admin_delete" ON public.contact_messages;
CREATE POLICY "messages_admin_delete"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());
