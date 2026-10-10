# Project Brief: CampusPulse College Events Portal

**Academic Level:** Second-Year Engineering Mini-Project  
**Timeline:** 1 to 2 Weeks  
**Current Phase:** Milestone 1 (Working Frontend Demonstration)  
**Future Technology:** Supabase Backend & Multi-Organization Architecture  

---

## 1. Executive Summary

CampusPulse is a centralized digital events discovery hub created to eliminate fragmented noticeboard flyers and scattered WhatsApp group announcements in college campuses.

Engineering students frequently miss workshops, hackathons, sports trials, and NSS volunteering drives because announcements are posted across disparate department notices or informal chat groups. CampusPulse solves this by providing a unified, accessible, mobile-first calendar and event information hub.

---

## 2. Milestone 1 Scope (Current Demonstration)

The objective of Milestone 1 is to provide a fully functional, highly polished frontend prototype to showcase to the Head of Department (HOD) for initial academic review and approval.

### Included in Milestone 1:
- **Upcoming Events Listing Screen:**
  - Responsive event card grid designed mobile-first.
  - Interactive search filtering by title, organizer, or venue.
  - Category filters: *Workshops*, *Sports*, *NSS Volunteering*, *Technical Fest*.
  - Built-in empty state handling for zero-event conditions, including a demo toggle to simulate empty state during evaluation.
- **Event Details Screen:**
  - Full metadata breakdown: Title, Organizer, Faculty & Student Coordinators, Date & Time, Venue & Room, Eligibility, Prerequisites, and Key Agenda.
  - Direct URL opening and browser refresh resilience via client routing (`/#/events/:id`).
  - Clear external registration link integration (e.g. Google Forms / external club portals).
  - Explicit **"Registration link coming soon."** state for events without active registration forms (avoiding any deceptive fake registration success flow).
- **Demo Data Integrity:**
  - Curated, realistic demo events with future dates relative to October 2026.
  - Prominent academic demonstration badges clarifying records are fictional for presentation.

### Excluded from Milestone 1 (Intentionally Deferred):
- No database connections or remote APIs.
- No user accounts or authentication.
- No admin creation panels.
- No payment processing, ticketing, or QR code scanning.
- No live hosting/deployment yet (hosted on local preview).

---

## 3. Technology Stack & Design Decisions

| Layer | Chosen Tool | Rationale |
| :--- | :--- | :--- |
| **Framework** | React 19 | Standard modern component library with clean declarative state. |
| **Build Tool** | Vite 8 | Ultra-fast local development server and zero-config build pipeline. |
| **Styling** | Tailwind CSS v4 | Utility-first styling with modern `@theme` design tokens and responsive mobile layout. |
| **Routing** | Custom `useRouter` Hook | Zero external routing dependencies; synchronizes with `window.location.hash` (`/#/events/:id`) and `popstate`, ensuring pages refresh and open directly from bookmark/link without 404 rewrite issues. |
| **Typography** | Inter & Outfit (Google Fonts) | Contemporary, legible typography tailored for academic interfaces. |

---

## 4. Future Architecture & Backend Roadmap (Milestone 2+)

Following HOD review and approval of this frontend demonstration, the project will expand into full-stack capabilities:

### Backend Platform: Supabase
- **Database:** Supabase PostgreSQL with relational tables (`colleges`, `organizations`, `events`, `registrations`, `users`).
- **Row Level Security (RLS):** Enforcing access boundaries so club leads can only manage their own organization's events.
- **Storage:** Secure media bucket for event posters and club logos.
- **Authentication:** Supabase Auth supporting student email verification (`@college.edu`).

### Multi-Organization Architecture Plan:
1. **Phase 1 (Single College Pilot):**
   - Single college tenant with multiple campus entities:
     - Department student chapters (e.g., Computer Science, Electronics, Mechanical)
     - Campus clubs (Coding Society, Robotics Club, Eco Club)
     - Institutional units (NSS, Sports Board, Incubation Center)
2. **Phase 2 (Multi-College Expansion):**
   - Organization tenant scoping (`college_id`), allowing the same portal codebase to host multiple campuses or regional inter-college leagues.
