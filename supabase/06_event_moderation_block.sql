-- ==============================================================================
-- CampusPulse College Events Portal
-- Migration 6: Organization-Administrator Event Blocking & Unblocking (06_event_moderation_block.sql)
-- ==============================================================================

BEGIN;

-- 1. Update guard_event_update trigger function
-- Ensures that event is_blocked can ONLY be modified through authorized moderation RPCs
-- where campus.moderation_in_progress = 'on'. Direct API writes are strictly blocked.
-- Organizers cannot edit or unblock blocked events.
CREATE OR REPLACE FUNCTION public.guard_event_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_is_moderation_in_progress BOOLEAN;
BEGIN
  -- Check transaction-local moderation flag
  v_is_moderation_in_progress := (current_setting('campus.moderation_in_progress', true) = 'on');

  IF auth.role() = 'authenticated' THEN
    -- If is_blocked is changing, it MUST be via authorized moderation RPC
    IF OLD.is_blocked IS DISTINCT FROM NEW.is_blocked THEN
      IF NOT v_is_moderation_in_progress THEN
        RAISE EXCEPTION 'Direct modification of event block status is prohibited. Moderation actions must be performed through authorized moderation procedures.'
          USING ERRCODE = '42501';
      END IF;
    END IF;

    -- If event was already blocked, organizers cannot edit it
    -- (only authorized moderation unblock can touch a blocked event)
    IF OLD.is_blocked = true AND NOT v_is_moderation_in_progress THEN
      RAISE EXCEPTION 'Blocked events cannot be edited by organizers.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


-- 2. Table RLS Policies on public.moderation_actions
-- Organization admins can view private moderation audit records for their organization.
-- Direct INSERT, UPDATE, and DELETE remain strictly denied.
DROP POLICY IF EXISTS "Organization admins can view moderation actions for their org" ON public.moderation_actions;
CREATE POLICY "Organization admins can view moderation actions for their org"
  ON public.moderation_actions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_admins oa
      WHERE oa.organization_id = moderation_actions.organization_id
        AND oa.user_id = auth.uid()
    )
  );

GRANT SELECT ON TABLE public.moderation_actions TO authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.moderation_actions FROM anon, authenticated;


-- 3. Secure RPC: Moderate Event Block Status (Block / Unblock)
-- Atomically:
-- - Validates caller is authenticated organization administrator of target_org_id.
-- - Validates action ('block' or 'unblock').
-- - Validates private reason (required and non-empty).
-- - Detects and rejects repeated/stale actions (already blocked, already unblocked).
-- - Preserves event status ('draft', 'published', 'cancelled') intact.
-- - Sets is_blocked accordingly.
-- - Records audit row in moderation_actions with actor (auth.uid()), action, reason, timestamp.
-- - Transaction guarantees both event update and audit row succeed together, or both roll back.
CREATE OR REPLACE FUNCTION public.moderate_event_block_status(
  target_org_id UUID,
  target_event_id UUID,
  moderation_action TEXT,
  private_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_event RECORD;
  v_clean_reason TEXT;
  v_new_blocked_state BOOLEAN;
  v_audit_id UUID;
  v_audit_time TIMESTAMPTZ;
  v_actor_email TEXT;
BEGIN
  -- 1. Authentication check
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  -- 2. Authorization check: caller must be organization admin of target_org_id
  IF NOT public.is_organization_admin(target_org_id) THEN
    RAISE EXCEPTION 'Access denied: Caller is not an organization administrator for organization %.', target_org_id
      USING ERRCODE = '42501';
  END IF;

  -- 3. Action validation
  IF moderation_action NOT IN ('block', 'unblock') THEN
    RAISE EXCEPTION 'Invalid moderation action: "%". Supported actions are "block" or "unblock".', moderation_action
      USING ERRCODE = '22023';
  END IF;

  -- 4. Reason validation (required for audit accountability)
  v_clean_reason := trim(COALESCE(private_reason, ''));
  IF length(v_clean_reason) < 3 THEN
    RAISE EXCEPTION 'A private moderation reason is required (minimum 3 characters).'
      USING ERRCODE = '22023';
  END IF;

  -- 5. Locate event with lock to prevent concurrent race conditions
  SELECT id, organization_id, hosting_group_id, title, slug, status, is_blocked
  INTO v_event
  FROM public.events
  WHERE id = target_event_id AND organization_id = target_org_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Event % not found in organization %.', target_event_id, target_org_id
      USING ERRCODE = '22023';
  END IF;

  -- 6. Stale or repeated action check (honest feedback without duplicate audit records)
  IF moderation_action = 'block' AND v_event.is_blocked = true THEN
    RAISE EXCEPTION 'Event "%" is already blocked.', v_event.title
      USING ERRCODE = '22023';
  END IF;

  IF moderation_action = 'unblock' AND v_event.is_blocked = false THEN
    RAISE EXCEPTION 'Event "%" is already unblocked.', v_event.title
      USING ERRCODE = '22023';
  END IF;

  v_new_blocked_state := (moderation_action = 'block');

  -- 7. Set transaction-local flag so trigger permits the update
  PERFORM set_config('campus.moderation_in_progress', 'on', true);

  -- 8. Atomic event update (Preserves lifecycle status: draft, published, cancelled!)
  UPDATE public.events
  SET is_blocked = v_new_blocked_state,
      updated_at = now()
  WHERE id = target_event_id AND organization_id = target_org_id;

  -- 9. Atomic audit record insertion
  INSERT INTO public.moderation_actions (
    organization_id,
    target_event_id,
    event_id,
    moderator_user_id,
    action,
    reason,
    created_at
  ) VALUES (
    target_org_id,
    target_event_id,
    target_event_id,
    auth.uid(),
    moderation_action,
    v_clean_reason,
    now()
  )
  RETURNING id, created_at INTO v_audit_id, v_audit_time;

  -- Fetch actor email for UI response
  SELECT email INTO v_actor_email
  FROM auth.users
  WHERE id = auth.uid();

  RETURN jsonb_build_object(
    'success', true,
    'event_id', target_event_id,
    'title', v_event.title,
    'status', v_event.status,
    'is_blocked', v_new_blocked_state,
    'action', moderation_action,
    'reason', v_clean_reason,
    'audit_id', v_audit_id,
    'moderator_user_id', auth.uid(),
    'moderator_email', v_actor_email,
    'created_at', v_audit_time
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.moderate_event_block_status(UUID, UUID, TEXT, TEXT) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.moderate_event_block_status(UUID, UUID, TEXT, TEXT) FROM anon;


-- 4. Secure RPC: Get Organization Events for Moderation
-- Returns all events for an organization (including drafts, published, cancelled, and blocked)
-- with hosting group metadata and moderation status for the admin panel.
CREATE OR REPLACE FUNCTION public.get_organization_events_for_moderation(target_org_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_events JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_organization_admin(target_org_id) THEN
    RAISE EXCEPTION 'Access denied: Caller is not an organization administrator for organization %.', target_org_id
      USING ERRCODE = '42501';
  END IF;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', e.id,
      'title', e.title,
      'slug', e.slug,
      'category', e.category,
      'status', e.status,
      'is_blocked', e.is_blocked,
      'starts_at', e.starts_at,
      'ends_at', e.ends_at,
      'location', e.location,
      'venue_type', e.venue_type,
      'short_description', e.short_description,
      'created_at', e.created_at,
      'updated_at', e.updated_at,
      'hosting_group', jsonb_build_object(
        'id', hg.id,
        'name', hg.name,
        'category', hg.category,
        'department', hg.department
      ),
      'moderation_count', (
        SELECT count(*)
        FROM public.moderation_actions ma
        WHERE ma.target_event_id = e.id
      ),
      'latest_moderation', (
        SELECT jsonb_build_object(
          'id', ma.id,
          'action', ma.action,
          'reason', ma.reason,
          'created_at', ma.created_at,
          'moderator_email', u.email
        )
        FROM public.moderation_actions ma
        LEFT JOIN auth.users u ON u.id = ma.moderator_user_id
        WHERE ma.target_event_id = e.id
        ORDER BY ma.created_at DESC
        LIMIT 1
      )
    ) ORDER BY e.starts_at DESC
  ), '[]'::jsonb)
  INTO v_events
  FROM public.events e
  JOIN public.hosting_groups hg ON hg.id = e.hosting_group_id
  WHERE e.organization_id = target_org_id;

  RETURN v_events;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_organization_events_for_moderation(UUID) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.get_organization_events_for_moderation(UUID) FROM anon;


-- 5. Secure RPC: Get Event Moderation Audit History
-- Returns private audit history for an event or whole organization
-- Strictly accessible ONLY to organization administrators of target_org_id.
CREATE OR REPLACE FUNCTION public.get_organization_event_moderation_history(
  target_org_id UUID,
  target_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
#variable_conflict use_variable
DECLARE
  v_history JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_organization_admin(target_org_id) THEN
    RAISE EXCEPTION 'Access denied: Caller is not an organization administrator for organization %.', target_org_id
      USING ERRCODE = '42501';
  END IF;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', ma.id,
      'organization_id', ma.organization_id,
      'target_event_id', ma.target_event_id,
      'event_id', ma.event_id,
      'event_title', e.title,
      'action', ma.action,
      'reason', ma.reason,
      'created_at', ma.created_at,
      'moderator_user_id', ma.moderator_user_id,
      'moderator_email', u.email
    ) ORDER BY ma.created_at DESC
  ), '[]'::jsonb)
  INTO v_history
  FROM public.moderation_actions ma
  LEFT JOIN public.events e ON e.id = ma.target_event_id
  LEFT JOIN auth.users u ON u.id = ma.moderator_user_id
  WHERE ma.organization_id = target_org_id
    AND (target_event_id IS NULL OR ma.target_event_id = target_event_id);

  RETURN v_history;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_organization_event_moderation_history(UUID, UUID) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.get_organization_event_moderation_history(UUID, UUID) FROM anon;

COMMIT;

NOTIFY pgrst, 'reload schema';
