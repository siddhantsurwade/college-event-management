# CampusPulse — College Events Portal 🎓

> **Academic Mini-Project (Second-Year Engineering)**  
> **Milestone 1:** Frontend Demonstration for Head of Department (HOD) Presentation  
> **Milestone 2:** Supabase PostgreSQL Database Foundation with Row Level Security (RLS)  
> **Milestone 3:** Organizer Login, Role-Based Access Control, and Club-Specific Event Management

---

## 📌 Project Overview & Academic Context

**CampusPulse** is a clean, mobile-first web portal for college students to discover upcoming campus activities across workshops, sports tournaments, and NSS volunteering drives, with an authorized Organizer Portal for student clubs and department societies.

- **Milestone 1 (Public Frontend):** Evaluates layout, responsive mobile design, client-side routing, and overall user experience.
- **Milestone 2 (Database Foundation):** Connects to a live Supabase PostgreSQL backend (`ejetranfckepyrjmiwye`) with 6 relational tables, strict Row Level Security (RLS) policies, composite foreign keys for multi-tenant integrity, and audit preservation for moderation actions.
- **Milestone 3 (Organizer Portal & Permissions):** Introduces organizer authentication, role-based group authorization, session restoration, draft/publish/unpublish/cancel workflows, and database-enforced security policies and trigger guards.

### Technology Stack
- **Framework:** React 19 (`react`, `react-dom`)
- **Backend & Database:** Supabase (`@supabase/supabase-js`, PostgreSQL 17)
- **Build Tool:** Vite 8 (`vite`, `@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4.3.3 (`tailwindcss`, `@tailwindcss/vite`)
- **Typography:** Outfit & Plus Jakarta Sans (Google Fonts)
- **Code Quality:** Oxlint & Built-in Behavioral Verification (`npm test`)

---

## 🚀 How to Run the Project Locally

Follow these steps in PowerShell or Command Prompt:

### 1. Open the project folder
```powershell
cd c:\Users\Siddhant\college-events
```

### 2. Install dependencies (only needed once or on a new clone)
```powershell
npm install
```

### 3. Start the local development server
```powershell
npm run dev
```

### 4. Open the website in your browser
- **Public Events Portal:** [http://localhost:5173/](http://localhost:5173/)
- **Organizer Sign In:** [http://localhost:5173/#/login](http://localhost:5173/#/login)
- **Organizer Dashboard:** [http://localhost:5173/#/dashboard](http://localhost:5173/#/dashboard)

*(If testing on your smartphone connected to the same Wi-Fi, open: `http://10.29.31.6:5173/`)*

---

## 🛠️ Verification & Test Commands

- **Run all automated behavior checks (Milestones 1, 2, and 3):**
  ```powershell
  npm test
  ```
- **Run Milestone 3 security and frontend tests specifically:**
  ```powershell
  npm run test:milestone3
  ```
- **Run linter (0 errors, 0 warnings):**
  ```powershell
  npm run lint
  ```
- **Build for production:**
  ```powershell
  npm run build
  ```

---

## 🔐 Milestone 3: Security & Authorization Architecture

### A. Role Hierarchy & Database Enforcements (`supabase/03_organizer_permissions.sql`)
1. **Club Administrators (`group_admins`):**
   - Can view all events belonging to their assigned hosting groups (including drafts and blocked events).
   - Can create, edit, save draft, publish, unpublish (to draft), and cancel events within their assigned group.
   - Multiple admins assigned to the same club share access to its events.
   - Cannot view private moderation notes or moderation actions.
   - **Trigger Guard (`trg_guard_event_update`):** Enforces that club organizers cannot alter `is_blocked` or edit events that have been placed under an administrative block.
   - **Revoked `DELETE` Privilege:** Direct SQL and API `DELETE` privileges are revoked for `authenticated` users; events cannot be permanently erased by organizers.
2. **Organization Administrators (`organization_admins`):**
   - Manage all hosting groups and events across their campus organization.
3. **Ordinary Signed-in Users (No admin assignment):**
   - Signing in alone grants zero event creation or publishing access.
   - When accessing the dashboard, they see an **"Access Denied: No Organizer Role Assigned"** screen explaining that accounts must be mapped to clubs by campus administration.
4. **Immediate Membership Revocation:**
   - Permissions are evaluated directly via RLS queries (`EXISTS (SELECT 1 FROM group_admins WHERE user_id = auth.uid() ...)`) on each database request.
   - Revoking a user's row in `group_admins` immediately stops subsequent writes, even while their browser session and JWT remain active.
5. **Identifier Tampering Protection:**
   - Composite foreign keys and RLS check that the target `hosting_group_id` belongs to an authorized group for the user. Updating an event's `hosting_group_id` to an unauthorized group is rejected by RLS.

---

## 👤 Safe Account Provisioning Protocol (Pilot Phase)

During this pilot, public account creation is intentionally disabled to prevent unauthorized publishing. Accounts are provisioned safely without ever pasting passwords into chat:

### Step 1: Create your account in Supabase Dashboard
1. Open your Supabase Dashboard: [https://supabase.com/dashboard/project/ejetranfckepyrjmiwye](https://supabase.com/dashboard/project/ejetranfckepyrjmiwye)
2. In the left navigation, click **Authentication** ➔ **Users**.
3. Click the green **"Add User"** button ➔ choose **"Create user"**.
4. Enter your intended email address (e.g. `siddhant@campus.edu`) and set a strong password. Check **"Auto Confirm User"** so you can log in immediately.
5. Repeat this step to create one club lead account (e.g. `codingclub.lead@campus.edu`).

### Step 2: Bootstrap Admin Permissions via Trusted SQL
Once the user account is created, run this SQL query in the Supabase SQL Editor (or inform the assistant of your email address) to link your user ID:

```sql
-- 1. Bootstrap your account as Organization Administrator
INSERT INTO public.organization_admins (organization_id, user_id, role)
SELECT 
  'a0000000-0000-0000-0000-000000000001', -- Campus Engineering College
  id, 
  'dean'
FROM auth.users
WHERE email = 'YOUR_EMAIL@campus.edu'
ON CONFLICT (organization_id, user_id) DO NOTHING;

-- 2. Bootstrap a club-admin account for Campus Coding Society
INSERT INTO public.group_admins (organization_id, hosting_group_id, user_id, role)
SELECT 
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000001', -- Campus Coding Society
  id,
  'lead'
FROM auth.users
WHERE email = 'CLUB_ADMIN_EMAIL@campus.edu'
ON CONFLICT (hosting_group_id, user_id) DO NOTHING;
```
*Note: This query only references the email address to look up the internal UUID from `auth.users`; passwords are never handled, viewed, or pasted into chat.*

---

## 🧪 Verified Automated Security Results

All 19 security checks passed using real Supabase Auth sessions (`npm run test:milestone3`):

1. **Club Admin Creation:** Successfully created draft event in authorized hosting group.
2. **Draft Isolation:** Public visitors receive 0 rows for draft events.
3. **Publishing:** Club admin publishes event ➔ immediately visible publicly.
4. **Shared Group Management:** Second admin in the same club successfully edits the event.
5. **Cross-Group Isolation:** Admin from another club is denied edit and insert access on Group 1 events.
6. **Ordinary User Restriction:** Ordinary signed-in student cannot insert events or access admin assignments.
7. **Identifier Tampering:** Changing `hosting_group_id` to an unauthorized group is rejected by RLS.
8. **Moderation Block Protection:** Attempting to alter `is_blocked` raises a PostgreSQL trigger exception.
9. **Deletion Prevention:** Permanent deletion attempts fail (`42501 permission denied`).
10. **Unpublish to Draft:** Unpublishing returns status to `draft` and immediately hides it from public visitors.
11. **Event Cancellation:** Event status updated to `cancelled`, displayed with cancelled indicator on public pages.
12. **Immediate Session Revocation:** Removing `group_admins` record immediately terminates write privileges on active session.

---

## 🔒 Evaluation Disclaimer
All events listed in this version are demonstration records created for academic project presentation. Dates are set in the future relative to October 2026.
