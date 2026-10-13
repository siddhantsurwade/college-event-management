-- ==============================================================================
-- MILESTONE 4: ORGANIZATION-ADMINISTRATOR EVENT CANCELLATION & AUDIT LOGGING
-- ==============================================================================
-- 1. Updates trigger guard_event_update to prevent club organizers from reversing
--    or modifying administrator cancellations through edit, publish, or unpublish API requests.
-- 2. Creates secure RPC moderate_event_cancellation:
--    - Enforces organization administrator authorization
--    - Requires non-empty private reason (min 3 chars)
--    - Updates status = 'cancelled' while preserving event content and block state
--    - Prevents stale or repeated cancellation
--    - Records atomic audit entry in moderation_actions with actor (auth.uid())
-- ==============================================================================

BEGIN;

-- 1. Update guard_event_update trigger function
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

    -- Prevent club organizers from reversing or modifying an administrator cancellation
    IF OLD.status = 'cancelled' AND NOT v_is_moderation_in_progress THEN
      IF EXISTS (
        SELECT 1 FROM public.moderation_actions ma
        WHERE ma.target_event_id = OLD.id
          AND ma.action = 'cancel'
      ) THEN
        IF NEW.status != 'cancelled' THEN
          RAISE EXCEPTION 'This event was cancelled by administration and cannot be republished or restored to draft by organizers.'
            USING ERRCODE = '42501';
        ELSE
          RAISE EXCEPTION 'Events cancelled by administration cannot be edited by organizers.'
            USING ERRCODE = '42501';
        END IF;
      END IF;
    END IF;
  END IF;

  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


-- 2. Secure RPC: Moderate Event Cancellation
-- Cancels an event on behalf of an organization administrator.
-- Atomically updates event status to 'cancelled' and records private audit entry.
-- Preserves event content and the existing is_blocked state.
CREATE OR REPLACE FUNCTION public.moderate_event_cancellation(
  target_org_id UUID,
  target_event_id UUID,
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

  -- 3. Reason validation (required for audit accountability)
  v_clean_reason := trim(COALESCE(private_reason, ''));
  IF length(v_clean_reason) < 3 THEN
    RAISE EXCEPTION 'A private cancellation reason is required (minimum 3 characters).'
      USING ERRCODE = '22023';
  END IF;

  -- 4. Locate event with lock to prevent race conditions
  SELECT id, organization_id, hosting_group_id, title, slug, status, is_blocked
  INTO v_event
  FROM public.events
  WHERE id = target_event_id AND organization_id = target_org_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Event % not found in organization %.', target_event_id, target_org_id
      USING ERRCODE = '22023';
  END IF;

  -- 5. Stale or repeated action check (prevent false success or duplicate audit entries)
  IF v_event.status = 'cancelled' THEN
    RAISE EXCEPTION 'Event "%" is already cancelled.', v_event.title
      USING ERRCODE = '22023';
  END IF;

  -- 6. Set transaction-local moderation flag so trigger permits the update
  PERFORM set_config('campus.moderation_in_progress', 'on', true);

  -- 7. Atomic event update: sets status = 'cancelled' while strictly PRESERVING is_blocked and event content
  UPDATE public.events
  SET status = 'cancelled',
      updated_at = now()
  WHERE id = target_event_id AND organization_id = target_org_id;

  -- 8. Atomic audit record insertion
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
    'cancel',
    v_clean_reason,
    now()
  )
  RETURNING id, created_at INTO v_audit_id, v_audit_time;

  -- 9. Fetch actor email for UI response
  SELECT email INTO v_actor_email
  FROM auth.users
  WHERE id = auth.uid();

  RETURN jsonb_build_object(
    'success', true,
    'event_id', target_event_id,
    'title', v_event.title,
    'status', 'cancelled',
    'previous_status', v_event.status,
    'is_blocked', v_event.is_blocked,
    'action', 'cancel',
    'reason', v_clean_reason,
    'audit_id', v_audit_id,
    'moderator_user_id', auth.uid(),
    'moderator_email', v_actor_email,
    'created_at', v_audit_time
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.moderate_event_cancellation(UUID, UUID, TEXT) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.moderate_event_cancellation(UUID, UUID, TEXT) FROM anon;

COMMIT;

NOTIFY pgrst, 'reload schema';
