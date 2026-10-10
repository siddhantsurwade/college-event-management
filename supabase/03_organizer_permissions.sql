-- ==============================================================================
-- CampusPulse College Events Portal
-- Migration 3: Organizer Authentication, Roles & Event Management (03_organizer_permissions.sql)
-- Run via Supabase SQL Editor or automated migration runner
-- ==============================================================================

BEGIN;

-- 1. Read policies for group_admins and organization_admins
-- Authenticated users can only see their own active admin memberships.
-- Users cannot view other users' assignments or edit assignments.
CREATE POLICY "Admins can view their own organization assignments"
  ON public.organization_admins
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view their own group assignments"
  ON public.group_admins
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.organization_admins oa
      WHERE oa.organization_id = group_admins.organization_id
        AND oa.user_id = auth.uid()
    )
  );

-- 2. Organizer Event Policies
-- Organizers can view ALL events (including drafts and blocked events) belonging to their managed groups
CREATE POLICY "Organizers can view events for their managed groups"
  ON public.events
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.group_admins ga
      WHERE ga.hosting_group_id = events.hosting_group_id
        AND ga.organization_id = events.organization_id
        AND ga.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.organization_admins oa
      WHERE oa.organization_id = events.organization_id
        AND oa.user_id = auth.uid()
    )
  );

-- Organizers can insert events ONLY for groups they are assigned to manage.
-- Events must be inserted unblocked (is_blocked = false).
CREATE POLICY "Organizers can insert events for their managed groups"
  ON public.events
  FOR INSERT
  TO authenticated
  WITH CHECK (
    is_blocked = false
    AND (
      EXISTS (
        SELECT 1 FROM public.group_admins ga
        WHERE ga.hosting_group_id = events.hosting_group_id
          AND ga.organization_id = events.organization_id
          AND ga.user_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM public.organization_admins oa
        WHERE oa.organization_id = events.organization_id
          AND oa.user_id = auth.uid()
      )
    )
  );

-- Organizers can update unblocked events for their managed groups.
-- Blocked events are read-only and cannot be updated.
CREATE POLICY "Organizers can update unblocked events for their managed groups"
  ON public.events
  FOR UPDATE
  TO authenticated
  USING (
    is_blocked = false
    AND (
      EXISTS (
        SELECT 1 FROM public.group_admins ga
        WHERE ga.hosting_group_id = events.hosting_group_id
          AND ga.organization_id = events.organization_id
          AND ga.user_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM public.organization_admins oa
        WHERE oa.organization_id = events.organization_id
          AND oa.user_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    is_blocked = false
    AND (
      EXISTS (
        SELECT 1 FROM public.group_admins ga
        WHERE ga.hosting_group_id = events.hosting_group_id
          AND ga.organization_id = events.organization_id
          AND ga.user_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM public.organization_admins oa
        WHERE oa.organization_id = events.organization_id
          AND oa.user_id = auth.uid()
      )
    )
  );

-- 3. Trigger to prevent organizers from tampering with moderation blocks or editing blocked events
CREATE OR REPLACE FUNCTION public.guard_event_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF auth.role() = 'authenticated' THEN
    -- Prevent modifying is_blocked
    IF OLD.is_blocked IS DISTINCT FROM NEW.is_blocked THEN
      RAISE EXCEPTION 'Organizers cannot alter moderation block status.';
    END IF;

    -- Prevent modifying an already blocked event
    IF OLD.is_blocked = true THEN
      RAISE EXCEPTION 'Blocked events cannot be edited by organizers.';
    END IF;
  END IF;

  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_event_update
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_event_update();

-- 4. Explicit Data API Table Grants for authenticated role
GRANT SELECT, INSERT, UPDATE ON TABLE public.events TO authenticated;
GRANT SELECT ON TABLE public.group_admins TO authenticated;
GRANT SELECT ON TABLE public.organization_admins TO authenticated;

-- Ensure DELETE on events remains revoked
REVOKE DELETE, TRUNCATE ON TABLE public.events FROM anon, authenticated;

-- Ensure writes on admin assignments remain revoked
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.organization_admins FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.group_admins FROM anon, authenticated;

-- Ensure moderation_actions remains completely private
REVOKE ALL ON TABLE public.moderation_actions FROM anon, authenticated;

COMMIT;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
