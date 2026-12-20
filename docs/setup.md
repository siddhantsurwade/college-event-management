# CampusPulse with Supabase

[Student demo and quick start](../README.md) · [Database scripts](../supabase/) · [Application entry](../src/App.jsx)

Use this path to work on authentication, publishing or college administration. For the six sample events, run `npm run demo` instead. That build does not import the Supabase data layer.

## Set up an isolated development project

1. Create a fresh Supabase project you control. Run the SQL files below in order in that project's SQL editor. Review each file before executing it.
2. In Authentication, create confirmed test users for the college administrator and a club organizer. Use a third account with no assignment to check the role boundary.
3. In the Table Editor, add a row to `organization_admins`. Set `organization_id` to the ID of the seeded college, `user_id` to your administrator's Auth UUID and `role` to `admin`. Check the chosen organization and account before saving.
4. Create a local `.env.local` file in the project root. Set **both** entries below from the same project. The existing data layer has fallback values, so check your configuration before using the full app. Keep server-side and service-role secrets out of the frontend.
5. After `npm ci`, run `npm run dev`. Open the URL Vite prints, select **Organizer Sign In**, then use the administrator account to assign the organizer to a group. Use separate browser profiles to check each role.

```dotenv
VITE_SUPABASE_URL=<your development project URL>
VITE_SUPABASE_ANON_KEY=<your development project publishable or anon key>
```

## Migration order

| File | Purpose |
| --- | --- |
| [01 · Schema](../supabase/01_schema.sql) | Organizations, hosting groups, assignments, events and moderation history |
| [02 · Sample data](../supabase/02_sample_data.sql) | Fictional college, groups and events |
| [03 · Organizer permissions](../supabase/03_organizer_permissions.sql) | Row-level policies, group and organization checks, update guard |
| [04 · Administration](../supabase/04_college_admin_panel.sql) | College administrator checks and dashboard data |
| [05 · Assignments](../supabase/05_assign_revoke_organizers.sql) | Find confirmed users and assign or revoke a group role |
| [06 · Moderation](../supabase/06_event_moderation_block.sql) | Block and unblock events and record the reason |
| [07 · Cancellation](../supabase/07_event_moderation_cancel.sql) | Cancel an event and guard it against republication |

## Check the roles

| Account | What to try |
| --- | --- |
| Signed out | Open `#/` and check that a draft stays out of the public list. |
| Signed in without a role | Visit `#/dashboard`. The account should have no organizer tools. |
| Group organizer | Save a draft, publish it, then return it to draft. Check the public listing after each transition. |
| College administrator | At `#/admin`, assign and revoke a group role. Check the organizer’s next write after revocation. |
| Moderator and organizer | Block a test event and check that edits are unavailable. On a separate disposable event, check that an administrative cancellation cannot be reversed by the organizer. |

## Integration checks

The original `npm test` and `npm run test:milestone4` commands include live database tests. Some scripts have their own connection settings. Inspect the [command list](../package.json), the [database checks](../verify-database-milestone.js) and each script it invokes. Do not assume the Vite environment file configures Node scripts. Run database checks only against a disposable project with test accounts.

Use `npm run lint`, `npm run build` and `npm run build:demo` for local code and build checks. The [static demo check](../scripts/check-demo.mjs) checks the generated files, not the live database policies.
