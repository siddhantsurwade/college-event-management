[![CampusPulse · College events portal · React, Supabase and PostgreSQL](docs/images/cover.svg)](https://siddhantsurwade.github.io/college-event-management/)

**[Student demo ↗](https://siddhantsurwade.github.io/college-event-management/)** &nbsp; · &nbsp; [Run locally](#run-locally) &nbsp; · &nbsp; [Code tour](#code-tour) &nbsp; · &nbsp; [More projects](https://github.com/siddhantsurwade)

Students can find a workshop and share its link. Club organizers manage their own events, while college administrators assign roles and moderate listings.

<p align="center">
  <a href="docs/images/overview.jpg"><img width="75%" src="docs/images/overview.jpg" alt="CampusPulse student catalog with search, category filters and illustrated event cards"></a>
  <a href="docs/images/mobile.jpg"><img width="22%" src="docs/images/mobile.jpg" alt="CampusPulse on a phone"></a>
</p>

## Find a robotics workshop

1. Select **Workshops** and search for **ESP32**.
2. Select **View Details** on the bootcamp. Try **Copy Direct Link** to share [this event](https://siddhantsurwade.github.io/college-event-management/#/events/embedded-robotics-bootcamp-2026).
3. Return to the list. Your search and category are still selected.

![Sample robotics bootcamp with its schedule, venue, agenda and disabled registration](docs/images/event.jpg)

The public site contains six fictional events from a sample semester. It runs without sign-in, live registration or database access. The full application also includes organizer and administrator tools.

## Run locally

Install Git and Node.js 24 with npm, then open a terminal.

```sh
git clone https://github.com/siddhantsurwade/college-event-management.git
cd college-event-management
npm ci
npm run demo
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173/). The sample catalog needs no environment file.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run Oxlint. |
| `npm run build:demo` | Build the static student site in `dist-demo/` and check it for sample data and unexpected backend code. |
| `npm run build` | Build the full application in `dist/`. This is a separate build for a configured Supabase project. |

For the full application, read [Supabase setup and role checks](docs/setup.md) before starting `npm run dev` or running integration tests. The existing integration scripts can change database records.

## Code tour

| Part | How it works |
| --- | --- |
| Student demo | [The entry point](src/main.jsx) selects [DemoApp](src/DemoApp.jsx) at build time. It uses the same [event list](src/components/EventList.jsx), [detail page](src/components/EventDetail.jsx) and [hash router](src/utils/useRouter.js) as the full app. |
| Organizer workspace | [OrganizerDashboard](src/components/OrganizerDashboard.jsx) lists assigned groups. The [data layer](src/lib/supabase.js) loads profiles, drafts and published events. |
| College administration | [CollegeAdminPanel](src/components/CollegeAdminPanel.jsx) manages organizer assignments and event moderation. The [SQL migrations](supabase/) define the relationships and database checks. |

<details>
<summary><strong>Can a coding club organizer edit a photography club event?</strong></summary>

A person assigned only to the coding club can see a public photography event but cannot edit it. The [update policy](supabase/03_organizer_permissions.sql) checks the group or organization assignment against both the original row and the proposed update. The [cancellation guard](supabase/07_event_moderation_cancel.sql) also prevents an organizer from restoring an event cancelled by administration.

</details>

CampusPulse began as a second-year Computer Engineering project. The [setup guide](docs/setup.md) maps its database, access controls and moderation features to the implementation.
