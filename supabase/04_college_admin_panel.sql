-- ==============================================================================
-- CampusPulse College Events Portal
-- Migration 4: Read-Only College Administrator Panel (04_college_admin_panel.sql)
-- ==============================================================================

BEGIN;

-- 1. Helper function: check if authenticated user is an organization admin
CREATE OR REPLACE FUNCTION public.is_organization_admin(check_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.organization_admins
    WHERE organization_id = check_org_id
      AND user_id = auth.uid()
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_organization_admin(UUID) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.is_organization_admin(UUID) FROM anon;

-- 2. Function: get_organization_admin_panel_data
-- Returns organization information, all hosting groups, and all organizer assignments (including organizer emails)
-- Strictly enforced: ONLY users who are active organization admins of the target organization may execute this.
CREATE OR REPLACE FUNCTION public.get_organization_admin_panel_data(target_org_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_result JSONB;
BEGIN
  -- Strict security guard: caller must be an authenticated organization admin for target_org_id
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_organization_admin(target_org_id) THEN
    RAISE EXCEPTION 'Access denied: Caller is not an organization administrator for organization %.', target_org_id
      USING ERRCODE = '42501';
  END IF;

  SELECT jsonb_build_object(
    'organization', (
      SELECT jsonb_build_object(
        'id', o.id,
        'name', o.name,
        'slug', o.slug
      )
      FROM public.organizations o
      WHERE o.id = target_org_id
    ),
    'organization_admins', (
      SELECT COALESCE(jsonb_agg(
        jsonb_build_object(
          'id', oa.id,
          'user_id', oa.user_id,
          'email', u.email,
          'role', oa.role,
          'created_at', oa.created_at
        ) ORDER BY oa.created_at ASC
      ), '[]'::jsonb)
      FROM public.organization_admins oa
      JOIN auth.users u ON u.id = oa.user_id
      WHERE oa.organization_id = target_org_id
    ),
    'hosting_groups', (
      SELECT COALESCE(jsonb_agg(
        jsonb_build_object(
          'id', hg.id,
          'name', hg.name,
          'slug', hg.slug,
          'category', hg.category,
          'department', hg.department,
          'description', hg.description,
          'created_at', hg.created_at,
          'event_counts', jsonb_build_object(
            'total', (SELECT count(*) FROM public.events e WHERE e.hosting_group_id = hg.id),
            'published', (SELECT count(*) FROM public.events e WHERE e.hosting_group_id = hg.id AND e.status = 'published' AND NOT e.is_blocked),
            'draft', (SELECT count(*) FROM public.events e WHERE e.hosting_group_id = hg.id AND e.status = 'draft'),
            'blocked', (SELECT count(*) FROM public.events e WHERE e.hosting_group_id = hg.id AND e.is_blocked)
          ),
          'organizers', (
            SELECT COALESCE(jsonb_agg(
              jsonb_build_object(
                'assignment_id', ga.id,
                'user_id', ga.user_id,
                'email', u.email,
                'role', ga.role,
                'created_at', ga.created_at
              ) ORDER BY ga.role ASC, ga.created_at ASC
            ), '[]'::jsonb)
            FROM public.group_admins ga
            JOIN auth.users u ON u.id = ga.user_id
            WHERE ga.hosting_group_id = hg.id
          )
        ) ORDER BY hg.name ASC
      ), '[]'::jsonb)
      FROM public.hosting_groups hg
      WHERE hg.organization_id = target_org_id
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_organization_admin_panel_data(UUID) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.get_organization_admin_panel_data(UUID) FROM anon;

COMMIT;
