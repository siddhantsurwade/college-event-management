# CampusPulse — College Events Portal 🎓

> **Academic Mini-Project (Second-Year Engineering)**  
> **Milestone 1:** Frontend Demonstration for Head of Department (HOD) Presentation  
> **Milestone 2:** Supabase PostgreSQL Database Foundation with Row Level Security (RLS)

---

## 📌 Project Overview & Academic Context

**CampusPulse** is a clean, mobile-first web portal for college students to discover upcoming campus activities across workshops, sports tournaments, and NSS volunteering drives.

- **Milestone 1 (Frontend):** Evaluates layout, responsive mobile design, client-side routing, and overall user experience.
- **Milestone 2 (Database & Security):** Integrates a live Supabase PostgreSQL backend (`ejetranfckepyrjmiwye`) with 6 relational tables, strict Row Level Security (RLS) policies, composite foreign keys for multi-tenant integrity, and audit preservation for moderation actions.

### Technology Stack
- **Framework:** React 19 (`react`, `react-dom`)
- **Backend & Database:** Supabase (`@supabase/supabase-js`, PostgreSQL 17)
- **Build Tool:** Vite 8 (`vite`, `@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4.3.3 (`tailwindcss`, `@tailwindcss/vite`)
- **Typography:** Outfit & Plus Jakarta Sans (Google Fonts)
- **Code Quality:** Oxlint & Built-in Behavioral Verification (`npm test`)

---

## 🚀 How to Run the Project Again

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
Open your browser and navigate to:  
👉 **[http://localhost:5173/](http://localhost:5173/)**

*(If testing on your smartphone connected to the same Wi-Fi, open: `http://10.29.31.6:5173/`)*

---

## 🛠️ Verification & Build Commands

- **Run all automated behavior checks & Supabase live query tests:**
  ```powershell
  npm test
  ```
- **Run Supabase live query test specifically:**
  ```powershell
  npm run test:supabase
  ```
- **Run linter:**
  ```powershell
  npm run lint
  ```
- **Build for production:**
  ```powershell
  npm run build
  ```
- **Preview the production build locally:**
  ```powershell
  npm run preview
  ```

---

## 📱 What is Included in Milestone 1

### Screen 1: Upcoming Events Listing (`/` or `/#/`)
- **Event Cards:** Displays event title, organizing club/department, date and time, venue/lab, category badge, and registration availability badge.
- **Search Bar:** Real-time search across event titles, organizers, and locations.
- **Category Filter Pills:** Filter by *All*, *Workshops*, *Sports*, *NSS Volunteering*, and *Technical Fest*.
- **Empty State:** Friendly empty state with icon, explanatory message, and a *"Reset Filters & Show All Events"* button when search or filters return zero matches.

### Screen 2: Event Details Page (`/#/events/:id`)
- **Direct Link Support:** Works when refreshed or opened directly in a new tab (e.g., `http://localhost:5173/#/events/ai-ml-workshop-2026`).
- **Full Event Information:** Event description, highlights & agenda, eligibility, prerequisites, venue type, and faculty coordinator/student lead contacts.
- **Registration Handling:**
  - For fictional demo events, registration is clearly marked as unavailable (**"Registration link coming soon."**) to strictly avoid redirecting students to unrelated or dead forms.
  - No fake registration success popups or false submissions.
- **Copy Direct Link Button:** Instant one-click copy to clipboard with toast confirmation for testing direct URL opening.
- **Return Navigation:** Prominent *"Back to all upcoming events"* button that smoothly returns to the listing.
- **Event Not Found Fallback:** Clean error message with a return button when an invalid event ID is accessed.

---

## 🔍 IDE & Editor Configuration Note

- **Tailwind CSS v4 Classes:** Uses canonical Tailwind v4 linear gradient syntax (`bg-linear-to-r`, `bg-linear-to-br`, `bg-linear-to-tr`).
- **`@theme` Support:** Configured narrowly via `.vscode/css-custom-data.json` and `.vscode/settings.json` so VS Code recognizes Tailwind v4 at-rules without disabling CSS validation.

---

## 🧪 Short Manual Testing Checklist for HOD Presentation

Use this quick checklist during your demonstration:

1. **Listing Page & Real-Time Filtering:**
   - Open [http://localhost:5173/](http://localhost:5173/).
   - Click category filter pills (*Workshops*, *Sports*, *NSS Volunteering*) and observe cards filter instantly.
   - Type `"Python"` or `"Badminton"` in the search box to test keyword search.
2. **Empty State Check:**
   - Type an unmatched query like `"xyz123"` in the search bar.
   - Confirm the clean empty state appears with the *"Reset Filters & Show All Events"* button. Click it to restore all events.
3. **Event Details Navigation & Information:**
   - Click on **"Hands-on Workshop: Practical Machine Learning with Python"**.
   - Confirm full event details are shown: Date, Time, Venue (`Advanced Computing Lab 3`), Agenda items, and Coordinators.
4. **Direct URL & Page Refresh:**
   - Click **"Copy Direct Link"**, paste it into a new browser tab, and refresh the page.
   - Confirm the event details page loads directly without 404 errors.
5. **Registration Integrity:**
   - Observe the registration card: it clearly displays **"Registration link coming soon."** with an honest message rather than sending students to unrelated forms.
6. **Mobile Responsiveness (360px – 390px):**
   - Press `F12` in your browser, switch to device toggle (e.g., iPhone SE or Galaxy S8 ~360–390px width).
   - Scroll both the listing and event details pages; verify readable fonts, wrapped tags, and zero horizontal scrolling.
7. **Invalid URL Resilience:**
   - Visit `http://localhost:5173/#/events/invalid-event-id`.
   - Confirm the friendly "Event Not Found" screen displays with a button to return to all events.

---

## 🔒 Evaluation Disclaimer
All events listed in this version are fictional demonstration records created for academic project presentation. Dates are set in the future relative to October 2026.
