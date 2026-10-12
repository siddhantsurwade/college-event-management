-- ==============================================================================
-- CampusPulse College Events Portal
-- Migration 5: Assign and Revoke Club Organizer Access (05_assign_revoke_organizers.sql)
-- ==============================================================================

BEGIN;

-- 1. Table RLS Policies on public.group_admins for INSERT and DELETE
-- Grants organization administrators direct database-level authority to manage
-- organizer assignments within their organization, while blocking non-admins.

DROP POLICY IF EXISTS "Organization admins can insert group organizer assignments" ON public.group_admins;
CREATE POLICY "Organization admins can insert group organizer assignments"
  ON public.group_admins
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organization_admins oa
      WHERE oa.organization_id = group_admins.organization_id
        AND oa.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Organization admins can delete group organizer assignments" ON public.group_admins;
CREATE POLICY "Organization admins can delete group organizer assignments"
  ON public.group_admins
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_admins oa
      WHERE oa.organization_id = group_admins.organization_id
        AND oa.user_id = auth.uid()
    )
  );

-- Grant INSERT and DELETE privileges to authenticated role so RLS policies can evaluate
GRANT INSERT, DELETE ON TABLE public.group_admins TO authenticated;


-- 2. Secure RPC: Lookup existing confirmed account by exact email
-- Security hardened:
-- - Strictly guarded: ONLY organization admins of target_org_id can call this.
-- - Exact match only (LOWER(TRIM(search_email))).
-- - Only accounts with email_confirmed_at IS NOT NULL are returned.
-- - Returns strictly necessary identity info (id, email, email_confirmed_at, created_at).
-- - Never exposes a searchable list, passwords, auth metadata, or unconfirmed accounts.
CREATE OR REPLACE FUNCTION public.find_confirmed_user_by_exact_email(
  target_org_id UUID,
  search_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_user JSONB;
  v_clean_email TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_organization_admin(target_org_id) THEN
    RAISE EXCEPTION 'Access denied: Caller is not an organization administrator for organization %.', target_org_id
      USING ERRCODE = '42501';
  END IF;

  v_clean_email := lower(trim(search_email));

  IF v_clean_email IS NULL OR v_clean_email = '' THEN
    RETURN NULL;
  END IF;

  SELECT jsonb_build_object(
    'id', u.id,
    'email', u.email,
    'email_confirmed_at', u.email_confirmed_at,
    'created_at', u.created_at
  )
  INTO v_user
  FROM auth.users u
  WHERE lower(u.email) = v_clean_email
    AND u.email_confirmed_at IS NOT NULL;

  RETURN v_user;
END;
$$;

GRANT EXECUTE ON FUNCTION public.find_confirmed_user_by_exact_email(UUID, TEXT) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.find_confirmed_user_by_exact_email(UUID, TEXT) FROM anon;


-- 3. Secure RPC: Assign club organizer access
-- Validates:
-- - Caller must be an active organization administrator of target_org_id.
-- - Role must be one of the schema-enforced valid roles: ('lead', 'coordinator').
-- - Hosting group must exist and belong to target_org_id.
-- - Target user must exist and have confirmed email in auth.users.
-- - Prevents duplicate assignments for (hosting_group_id, user_id).
-- - Supports multiple organizers per group.
CREATE OR REPLACE FUNCTION public.assign_group_organizer(
  target_org_id UUID,
  target_group_id UUID,
  target_user_id UUID,
  target_role TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_group_record RECORD;
  v_user_email TEXT;
  v_new_assignment_id UUID;
  v_created_at TIMESTAMPTZ;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  -- Caller check
  IF NOT public.is_organization_admin(target_org_id) THEN
    RAISE EXCEPTION 'Access denied: Caller is not an organization administrator for organization %.', target_org_id
      USING ERRCODE = '42501';
  END IF;

  -- Role constraint check (matching live group_admins_role_check)
  IF target_role NOT IN ('lead', 'coordinator') THEN
    RAISE EXCEPTION 'Invalid organizer role: "%". Valid roles are "lead" or "coordinator".', target_role
      USING ERRCODE = '22023';
  END IF;

  -- Group existence and organization boundary check
  SELECT id, name, organization_id INTO v_group_record
  FROM public.hosting_groups
  WHERE id = target_group_id AND organization_id = target_org_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Hosting group % not found in organization %.', target_group_id, target_org_id
      USING ERRCODE = '22023';
  END IF;

  -- User existence and confirmation check
  SELECT email INTO v_user_email
  FROM auth.users
  WHERE id = target_user_id
    AND email_confirmed_at IS NOT NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Confirmed account not found for user ID %.', target_user_id
      USING ERRCODE = '22023';
  END IF;

  -- Duplicate assignment prevention (enforces uq_group_admin_assignment)
  IF EXISTS (
    SELECT 1 FROM public.group_admins
    WHERE hosting_group_id = target_group_id
      AND user_id = target_user_id
  ) THEN
    RAISE EXCEPTION 'User % is already an assigned organizer for group "%".', v_user_email, v_group_record.name
      USING ERRCODE = '23505';
  END IF;

  -- Insert assignment
  INSERT INTO public.group_admins (
    organization_id,
    hosting_group_id,
    user_id,
    role
  ) VALUES (
    target_org_id,
    target_group_id,
    target_user_id,
    target_role
  )
  RETURNING id, created_at INTO v_new_assignment_id, v_created_at;

  RETURN jsonb_build_object(
    'success', true,
    'assignment_id', v_new_assignment_id,
    'organization_id', target_org_id,
    'hosting_group_id', target_group_id,
    'group_name', v_group_record.name,
    'user_id', target_user_id,
    'email', v_user_email,
    'role', target_role,
    'created_at', v_created_at
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.assign_group_organizer(UUID, UUID, UUID, TEXT) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.assign_group_organizer(UUID, UUID, UUID, TEXT) FROM anon;


-- 4. Secure RPC: Revoke club organizer access
-- Removes ONLY the specified group assignment.
-- Preserves the user account, other group/org memberships, and group events.
-- Because event write RLS policies dynamically check group_admins, removal terminates
-- future event writes immediately even on active sessions.
CREATE OR REPLACE FUNCTION public.revoke_group_organizer(
  target_org_id UUID,
  target_assignment_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_assignment RECORD;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  -- Caller check
  IF NOT public.is_organization_admin(target_org_id) THEN
    RAISE EXCEPTION 'Access denied: Caller is not an organization administrator for organization %.', target_org_id
      USING ERRCODE = '42501';
  END IF;

  -- Locate assignment and verify organization ownership
  SELECT ga.id, ga.organization_id, ga.hosting_group_id, ga.user_id, ga.role, hg.name as group_name, u.email
  INTO v_assignment
  FROM public.group_admins ga
  JOIN public.hosting_groups hg ON hg.id = ga.hosting_group_id
  JOIN auth.users u ON u.id = ga.user_id
  WHERE ga.id = target_assignment_id
    AND ga.organization_id = target_org_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Assignment % not found in organization %.', target_assignment_id, target_org_id
      USING ERRCODE = '22023';
  END IF;

  -- Delete only this specific assignment
  DELETE FROM public.group_admins
  WHERE id = target_assignment_id;

  RETURN jsonb_build_object(
    'success', true,
    'removed_assignment_id', target_assignment_id,
    'user_id', v_assignment.user_id,
    'email', v_assignment.email,
    'group_name', v_assignment.group_name,
    'role', v_assignment.role
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.revoke_group_organizer(UUID, UUID) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.revoke_group_organizer(UUID, UUID) FROM anon;

COMMIT;
