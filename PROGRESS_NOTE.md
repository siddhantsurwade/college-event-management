# Progress Note — Milestone 1 & 2 Completed

**Date:** October 10, 2026  
**Status:** Milestone 1 (Frontend Demonstration) & Milestone 2 (Supabase PostgreSQL Integration) Fully Implemented and Verified  
**Local Preview URL:** [http://localhost:5173/](http://localhost:5173/)  
**Live Supabase Project:** `ejetranfckepyrjmiwye` (Region: Mumbai `ap-south-1`)

---

## 1. Environment & Prerequisites

- **Working Directory:** `c:\Users\Siddhant\college-events`
- **Node.js:** `v24.19.0`
- **npm:** `12.0.2`
- **Git:** `git version 2.56.0.windows.1`
- **Tailwind Version Detected:** `Tailwind CSS v4.3.3` with `@tailwindcss/vite`
- **Supabase JS Client:** `@supabase/supabase-js v2.117.3`

---

## 2. Milestone 2: Database Foundation & Security Architecture

### A. Relational Schema (`supabase/01_schema.sql`)
1. **`organizations`**: Multi-tenant foundation for college/campus level entities.
2. **`hosting_groups`**: Clubs, student chapters, welfare cells, and sports councils scoped to an organization.
3. **`organization_admins`**: Campus-level admins (`owner`, `admin`).
4. **`group_admins`**: Multi-admin assignments per hosting group (`UNIQUE (hosting_group_id, user_id)`) with composite foreign key `(hosting_group_id, organization_id)` referencing `hosting_groups`.
5. **`events`**:
   - Belongs to an organization and a hosting group via composite foreign key `(hosting_group_id, organization_id)`.
   - Start and end timestamps (`starts_at`, `ends_at`) with constraint `ends_at >= starts_at`.
   - Lifecycle state: `status` (`draft`, `published`, `cancelled`), `is_blocked`, and `is_demo`.
   - Publicly readable fields only; private moderation reasons are isolated to `moderation_actions`.
6. **`moderation_actions`**:
   - Preserves minimal audit trail after permanent event deletion (`target_event_id`, `organization_id`, `moderator_user_id`, `created_at`, `action`, `reason`).
   - Active foreign key `(event_id, organization_id)` with `ON DELETE SET NULL (event_id)` ensures audit trail is retained even if the event is removed.
   - Action choices aligned with actual campus controls: `block`, `unblock`, `cancel`, `delete`.
   - Does NOT retain copies of deleted event content.

### B. Row Level Security (RLS) & Permission Enforcement
- **Public `anon` & `authenticated`:**
  - Can only read unblocked published or cancelled events (`status IN ('published', 'cancelled') AND is_blocked = false`).
  - Drafts and blocked events are completely unreadable even through direct API calls.
  - Public can view `organizations` and `hosting_groups` catalog.
  - Admin assignments (`organization_admins`, `group_admins`) and `moderation_actions` are strictly private (`REVOKE ALL` and no public policies).
- **Browser Writes:** Denied for visitors and authenticated users (`REVOKE INSERT, UPDATE, DELETE, TRUNCATE`).
- **Data API Grants:** Explicit `GRANT USAGE ON SCHEMA public` and `GRANT SELECT` on catalog tables.

### C. Seed & Verification Data (`supabase/02_sample_data.sql`)
- Pilot Organization: `campus-college` (Campus Engineering College).
- 5 Hosting Groups: Coding Society, NSS Unit #3, Sports Board, Robotics Society, Innovation Cell.
- 6 Published Demo Events matching the frontend demo catalog.
- 2 Security Verification Records:
  - 1 Draft Event: `[DRAFT] Unapproved Proposed Tech Talk` (status = `draft`).
  - 1 Blocked Event: `[BLOCKED] Unauthorized After-Hours Gathering` (is_blocked = `true`).
- 1 Moderation Action Audit Record: Documenting the policy block reason.
- Idempotent: Wrapped in transaction with `ON CONFLICT (id) DO NOTHING`.

---

## 3. Frontend Live Integration & Honest Error Handling

1. **Client Setup:** Initialized via `@supabase/supabase-js` using ONLY the project URL and publishable key (`sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK`). Confirmed that NO secret or service-role key exists in the client configuration.
2. **Honest Connection Error & Retry Flow:** Removed silent fallback to `DEMO_EVENTS`. If the database connection fails, the frontend displays an honest error screen detailing the connection error alongside a "Retry Connection" button.
3. **Empty Database Handling:** When the database returns zero events, the frontend displays the clean empty state (`isCatalogEmpty = true`) with "No Events Currently Scheduled" rather than silently substituting demo events.
4. **Data Normalization:** Converts database snake_case fields, timestamps, and relational `hosting_groups` joins into the frontend component contract.
5. **Visual Styling Integrity:** Category badge colors and gradient themes remain strictly within the frontend code (no Tailwind classes stored in the database).

---

## 4. Comprehensive Verification Results

### Check 1: Direct ID & Slug Retrieval of Draft/Blocked/Cancelled Events (Public Client)
- **Draft Event (`unapproved-draft-seminar-2026` / `c0000000-0000-0000-0000-000000000098`):**
  - Direct UUID query returned: **0 rows**.
  - Direct slug query returned: **0 rows**.
- **Blocked Event (`policy-violating-gathering-2026` / `c0000000-0000-0000-0000-000000000099`):**
  - Direct UUID query returned: **0 rows**.
  - Direct slug query returned: **0 rows**.
- **Cancelled Unblocked Event:**
  - Direct UUID query returned: **1 row** (`status: 'cancelled', is_blocked: false`).
- **Cancelled Blocked Event:**
  - Direct UUID query returned: **0 rows**.

### Check 2: Write Protection for Visitors & Signed-in Users (INSERT, UPDATE, DELETE)
- **Visitor (`anon` public client):**
  - `INSERT` on `events`: Denied with error `42501` (`permission denied for table events`).
  - `UPDATE` on `events`: Denied with error `42501` (`permission denied for table events`).
  - `DELETE` on `events`: Denied with error `42501` (`permission denied for table events`).
  - `INSERT` on `organizations`: Denied with error `42501` (`permission denied for table organizations`).
  - `INSERT` on `hosting_groups`: Denied with error `42501` (`permission denied for table hosting_groups`).
- **Ordinary Signed-in User (`authenticated` role):**
  - **Live Session Test:** Authenticated via `supabase.auth.signInWithPassword()` to obtain an active session JWT (`role: authenticated`).
  - Evaluated live API calls using the authenticated user JWT:
    - `events` INSERT / UPDATE / DELETE: Denied with error `42501` (`permission denied for table events`).
    - `organizations` INSERT: Denied with error `42501` (`permission denied for table organizations`).
    - `hosting_groups` INSERT: Denied with error `42501` (`permission denied for table hosting_groups`).
  - Evaluated via PostgreSQL internal permission catalog `has_table_privilege('authenticated', ...)`: all writes are `false`.
  - Temporary test user deleted and cleaned up from `auth.users` (0 remaining users).

### Check 3: Privacy of Admin Assignments & Moderation Records
- Querying `organization_admins` via public client & live signed-in session: Denied with error `42501` (`permission denied for table organization_admins`).
- Querying `group_admins` via public client & live signed-in session: Denied with error `42501` (`permission denied for table group_admins`).
- Querying `moderation_actions` via public client & live signed-in session: Denied with error `42501` (`permission denied for table moderation_actions`).
- Authenticated role SELECT privilege on all 3 tables: **`false`**.

### Check 4: Mismatched Organization/Group Constraints
- Tested inserting an event pointing to an organization while referencing a hosting group belonging to another organization.
- PostgreSQL rejected with `ERROR: 23503: insert or update on table "events" violates foreign key constraint "fk_event_hosting_group"`. Key `(hosting_group_id, organization_id)` was not present in `hosting_groups`. Composite foreign key integrity verified.

### Check 5: Audit Preservation on Permanent Event Deletion
- Inserted temporary test event (`e0000000-0000-0000-0000-000000000099`) and linked moderation action (`f0000000-0000-0000-0000-000000000099`, action: `'delete'`).
- Executed permanent deletion of the temporary event from `events`.
- Identified and fixed constraint syntax: updated composite FK to `ON DELETE SET NULL (event_id)` so PostgreSQL 17 zeroes `event_id` while preserving `organization_id NOT NULL`.
- Inspected moderation record:
  - `target_event_id`: **`e0000000-0000-0000-0000-000000000099`** (Preserved).
  - `organization_id`: **`a0000000-0000-0000-0000-000000000001`** (Preserved).
  - `event_id`: **`null`** (Set to null as intended).
  - `action`: **`delete`** (Preserved).
  - `reason`: **`Temporary test audit preservation check`** (Preserved).
- Cleaned up temporary moderation record. Existing event count remains 8, moderation count remains 1.

### Check 6: Live Database Reading vs Local Demo Data
- Inserted dynamic probe marker event into Supabase: `[PROBE] Dynamic Supabase Connection Marker Event` (`supabase-live-probe-marker-2026`).
- Queried via public client API: Returned 7 events, including the live probe marker (not present in `src/data/events.js`).
- Deleted probe marker from database: Queried again, count immediately returned to 6 events.

### Check 7: Client Key Security Confirmation
- Inspected `.env`, `.env.example`, and frontend bundles.
- Verified that only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (modern publishable key format `sb_publishable_...`) are used.
- Verified that NO secret or service-role keys are present in the repository or browser environment.

### Check 8: Frontend Error & Empty State Behavior
- Removed silent fallback to `DEMO_EVENTS`.
- Verified honest error card with "Retry Connection" button on connection failure.
- Verified `EmptyState` ("No Events Currently Scheduled") when database returns zero events.

---

## 5. Automated Test Suite & Code Quality

- **Behavioral & Router Checks (`verify-milestone.js`):** 37/37 passed.
- **Supabase Live Public Query (`test-supabase-fetch.js`):** Passed (6/6 public events, 0 leaks).
- **Client Security & RLS Tests (`verify-database-milestone.js`):** 12/12 passed.
- **All-in-one Test (`npm test`):** Runs all 3 test suites in sequence, 100% passing.
- **Linter (`npm run lint`):** 0 warnings, 0 errors across 15 files.
- **Production Build (`npm run build`):** Succeeded in 622ms.


