-- ==============================================================================
-- CampusPulse College Events Portal
-- File 1: Database Foundation & Security Schema (01_schema.sql)
-- Run this script in Supabase Dashboard -> SQL Editor
-- Wrapped in a transaction to ensure atomic execution (all-or-nothing)
-- ==============================================================================

BEGIN;

-- 1. Organizations (Multi-tenant foundation; e.g. College / University Campus)
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Hosting Groups (Clubs, Student Chapters, Departments, Welfare Cells)
CREATE TABLE IF NOT EXISTS public.hosting_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,          -- e.g. 'Club', 'Department Chapter', 'Welfare Cell', 'Sports Council'
  department TEXT,                 -- e.g. 'Dept. of Computer Science & Engineering'
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_hosting_groups_org_slug UNIQUE (organization_id, slug),
  CONSTRAINT uq_hosting_groups_org_id UNIQUE (id, organization_id)
);

-- 3. Organization Admins (Campus-level administrators)
CREATE TABLE IF NOT EXISTS public.organization_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_organization_admin_assignment UNIQUE (organization_id, user_id)
);

-- 4. Group Admins (Club leads, faculty coordinators assigned to specific groups)
-- Enforces that the group belongs to the specified organization, and supports multiple admins without duplicates
CREATE TABLE IF NOT EXISTS public.group_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  hosting_group_id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'lead' CHECK (role IN ('lead', 'coordinator')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT fk_group_admin_hosting_group FOREIGN KEY (hosting_group_id, organization_id)
    REFERENCES public.hosting_groups(id, organization_id) ON DELETE CASCADE,
  CONSTRAINT uq_group_admin_assignment UNIQUE (hosting_group_id, user_id)
);

-- 5. Events
-- Belongs to an organization and a hosting group; enforces organization matching via composite FK.
-- Publicly readable fields only; private moderation reasons are stored in moderation_actions.
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  hosting_group_id UUID NOT NULL,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,          -- e.g. 'Workshops', 'Sports', 'NSS Volunteering', 'Technical Fest'
  
  -- Lifecycle & publication state
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled')),
  is_blocked BOOLEAN NOT NULL DEFAULT false,
  
  -- Schedule timestamps
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  
  -- Venue and capacity
  location TEXT NOT NULL,
  venue_type TEXT,
  capacity TEXT,
  eligibility TEXT,
  
  -- Content
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  highlights TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
  prerequisites TEXT,
  
  -- Contact & registration
  faculty_coordinator TEXT,
  student_lead TEXT,
  registration_url TEXT DEFAULT NULL,
  registration_label TEXT DEFAULT NULL,
  
  -- Demo flag (distinguishes sample/fictional records)
  is_demo BOOLEAN NOT NULL DEFAULT false,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT chk_event_times CHECK (ends_at >= starts_at),
  CONSTRAINT uq_event_org_slug UNIQUE (organization_id, slug),
  CONSTRAINT uq_events_id_org UNIQUE (id, organization_id),
  CONSTRAINT fk_event_hosting_group FOREIGN KEY (hosting_group_id, organization_id)
    REFERENCES public.hosting_groups(id, organization_id) ON DELETE RESTRICT
);

-- 6. Moderation Actions (Private audit log of moderation decisions)
-- Preserves minimal audit trail after event deletion: target_event_id, organization, actor, timestamp, action, reason.
-- Does NOT retain copies of deleted event content.
CREATE TABLE IF NOT EXISTS public.moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  target_event_id UUID NOT NULL,                          -- Permanent original event identifier
  event_id UUID,                                         -- Active reference while event exists
  moderator_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Actor
  action TEXT NOT NULL CHECK (action IN ('block', 'unblock', 'cancel', 'delete')),
  reason TEXT,                                           -- Private explanation/reason for moderation action
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Enforces that while event_id exists, it must belong to the same organization.
  -- ON DELETE SET NULL (event_id) ensures audit record and organization_id are preserved if the event is permanently deleted.
  CONSTRAINT fk_moderation_event_org FOREIGN KEY (event_id, organization_id)
    REFERENCES public.events(id, organization_id) ON DELETE SET NULL (event_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_public_lookup 
  ON public.events (organization_id, status, is_blocked, starts_at);
CREATE INDEX IF NOT EXISTS idx_hosting_groups_org 
  ON public.hosting_groups (organization_id);
CREATE INDEX IF NOT EXISTS idx_moderation_actions_target 
  ON public.moderation_actions (organization_id, target_event_id);

-- ==============================================================================
-- Row Level Security (RLS) Configuration
-- ==============================================================================

-- Enable RLS on all 6 tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hosting_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;

-- Note on DROP POLICY:
-- In PostgreSQL, DROP POLICY only removes or replaces the permission rule itself.
-- It NEVER deletes, modifies, or drops any table rows or event data.

-- 1. Public SELECT on organizations
DROP POLICY IF EXISTS "Public can view organizations" ON public.organizations;
CREATE POLICY "Public can view organizations"
  ON public.organizations
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 2. Public SELECT on hosting_groups
DROP POLICY IF EXISTS "Public can view hosting groups" ON public.hosting_groups;
CREATE POLICY "Public can view hosting groups"
  ON public.hosting_groups
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. Public SELECT on events: STRICTLY unblocked published or cancelled events only
-- Drafts and blocked events remain completely unreadable even through direct API calls.
DROP POLICY IF EXISTS "Public can view unblocked published or cancelled events" ON public.events;
CREATE POLICY "Public can view unblocked published or cancelled events"
  ON public.events
  FOR SELECT
  TO anon, authenticated
  USING (
    status IN ('published', 'cancelled')
    AND is_blocked = false
  );

-- 4. Admin assignments and moderation actions: NO public policies (strictly private)
-- Any browser/API request to organization_admins, group_admins, or moderation_actions returns 0 rows.

-- 5. Browser Writes: Denied for both visitors and signed-in users
-- No INSERT, UPDATE, or DELETE policies exist for anon or authenticated.

-- ==============================================================================
-- Explicit Table Access Grants (Required for Data API)
-- ==============================================================================

-- Grant schema usage
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Grant SELECT only on the 3 public catalog tables
GRANT SELECT ON TABLE public.organizations TO anon, authenticated;
GRANT SELECT ON TABLE public.hosting_groups TO anon, authenticated;
GRANT SELECT ON TABLE public.events TO anon, authenticated;

-- Explicitly revoke write privileges on public catalog tables
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.organizations FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.hosting_groups FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.events FROM anon, authenticated;

-- Explicitly revoke all privileges from private tables for anon and authenticated
REVOKE ALL ON TABLE public.organization_admins FROM anon, authenticated;
REVOKE ALL ON TABLE public.group_admins FROM anon, authenticated;
REVOKE ALL ON TABLE public.moderation_actions FROM anon, authenticated;

COMMIT;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
