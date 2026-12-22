# Sewakunj Eco Stay — Mountain Wellness Retreat

> A warm, nature-first website and lightweight content management system for **Sewakunj Eco Stay** in Charkhole, Lulagaon Khasmahal, West Bengal, built with a zero-latency **IndexedDB cache & FIFO write queue** backed by **Google Drive JSON storage** and deployed on **Netlify**.

**Live Site:** [sewakunj.netlify.app](https://sewakunj.netlify.app)

---

## Purpose

Sewakunj Eco Stay is a family-friendly eco-retreat nestled in the hills of Charkhole. This site gives guests an inviting, tactile way to explore the retreat, check date availability, view rooms and photo highlights, read guest notes, and send custom stay inquiries — while letting the host manage rooms, gallery photos, guest reviews, calendar availability, inquiries, and site settings from a built-in `/admin` dashboard without paying for a traditional database or server.

---

## Key Features

- **Earthy Organic Retreat Design**: Warm parchment canvas (`#F4EDE0`), terracotta rust (`#A14B25`), forest sage (`#5B7345`), deep ink (`#1E211C`), condensed display typography (`Barlow Condensed`), `DM Sans` body copy, `Lora` editorial serif notes, and organic torn-paper SVG section dividers.
- **3-Day Retreat Journey**: Connected day-by-day overview (*Arrive & Unwind*, *Reconnect & Explore*, *Reflect & Renew*).
- **Stay, Play & Reset Showcase**: Featured cabin highlight and curated cards pulling dynamically from backend rooms and gallery items.
- **Interactive Availability Calendar**: Month navigation with *Available / Limited / Booked* status legend. Clicking dates pre-fills the custom inquiry form.
- **Guest Notes & Custom Inquiry Form**: Polaroid-framed guest quotes paired with a floating inquiry card supporting preferred dates, guest counts, and special requests.
- **Built-in Admin Panel (`/admin`)**: Password-protected tabs for **Overview** (live queue & cache counters + manual sync/refresh), **Rooms**, **Gallery**, **Reviews**, **Calendar Availability**, **Inquiries**, and **Site Settings**.
- **Original Branding**: Preserves Sewakunj's original logo and local `public/favicon.png`.
- **Responsive SPA Routing**: Smooth client-side routing across `/`, `/rooms`, `/gallery`, `/contact`, and `/admin` with Netlify SPA redirect rules.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, TypeScript, Vite 5 |
| **Styling & Icons** | Tailwind CSS 3, Lucide React, Google Fonts (`Barlow Condensed`, `DM Sans`, `Lora`) |
| **Routing & State** | React Router v6, Zustand |
| **Forms & Toasts** | React Hook Form, Sonner |
| **Client Cache & Queue** | Native **IndexedDB** (`sewakunj-db`) with stale-while-revalidate reads & FIFO write queue |
| **Backend & Storage** | **Google Apps Script v4.0** + **Google Drive JSON** (`Sewakunj-Eco-Stay-Data/` + `/images/<id>.json`) with legacy Google Sheets read fallback |
| **Hosting & CI/CD** | **Netlify** (`netlify.toml`) |

---

## Data & Latency Architecture

```
User Action (Inquiry / Admin Edit / Image Upload)
   │
   ▼
1. Instant Optimistic Update → IndexedDB (`cache` + `imageCache` + `writeQueue`)
   │   • Images are compressed client-side before caching
   │   • Zero perceived latency — UI updates immediately
   ▼
2. Background FIFO Sync Worker (`src/services/api.ts`)
   │   • Batches queued mutations via `syncQueue` (POST text/plain to avoid CORS preflight)
   │   • Auto-retries on reconnect (`online`) or tab focus (`visibilitychange`)
   ▼
3. Google Apps Script v4.0 → Google Drive (`Sewakunj-Eco-Stay-Data/`)
   │   • Reuses folder if it already exists, otherwise creates it
   │   • Stores data in `rooms.json`, `gallery.json`, `testimonials.json`,
   │     `settings.json`, `contacts.json`, `availability.json`
   │   • Stores uploaded images inside `images/<id>.json`
   ▼
4. Cleanup
       • Confirmed queue entries AND temporary cached image blobs are
         automatically deleted from IndexedDB after verified sync.
```

---

## Project Structure

```text
├── public/
│   └── favicon.png                 # Original Sewakunj logo as favicon
├── src/
│   ├── components/
│   │   ├── admin/                  # AdminLogin & full tabbed AdminDashboard
│   │   ├── common/                 # Button, Card, Input, Textarea, Loading, OrganicDivider
│   │   ├── contact/                # ContactForm (queue-first inquiry submission)
│   │   ├── gallery/                # GalleryGrid with lightbox viewer
│   │   ├── home/                   # Hero, RetreatJourney, StayPlayReset, AvailabilityAndCare, GuestNotesAndInquiry
│   │   ├── layout/                 # Header, Footer
│   │   └── rooms/                  # RoomCard
│   ├── config/index.ts             # API URL, Drive folder config, site defaults
│   ├── pages/                      # HomePage, RoomsPage, GalleryPage, ContactPage, AdminPage
│   ├── services/
│   │   ├── idb.ts                  # IndexedDB cache, temp image cache, FIFO writeQueue
│   │   └── api.ts                  # Queue-first API client + CORS-safe Apps Script bridge
│   ├── store/index.ts              # Zustand store with stale-while-revalidate hydration
│   ├── types/index.ts              # TypeScript interfaces
│   └── utils/index.ts              # Image compression, Drive queue helper, formatting
├── google-apps-script.js           # Backend v4.0 (Google Drive JSON + legacy Sheet fallback)
├── netlify.toml                    # Build command, publish dir, SPA redirects
└── package.json
```

---

## Local Development

```bash
npm install
npm run dev       # Starts Vite dev server
npm run build     # TypeScript check + production bundle in dist/
npm run preview   # Preview production build locally
```

### Environment Variables (optional)

Create a `.env` file from `.env.example` to override defaults:

```env
VITE_SCRIPT_URL=https://script.google.com/macros/s/<YOUR_DEPLOYMENT_ID>/exec
VITE_DRIVE_FOLDER_NAME=Sewakunj-Eco-Stay-Data
VITE_DRIVE_OWNER_EMAIL=bikrammondalrr840@gmail.com
```

### Deploying the Google Drive JSON Backend

1. Open [Google Apps Script](https://script.google.com) under your Google account (`bikrammondalrr840@gmail.com`).
2. Paste the contents of [`google-apps-script.js`](./google-apps-script.js).
3. Change `CONFIG.ADMIN_PASSWORD` to a strong password.
4. Run `setup()` once and grant Drive permissions (it automatically reuses `Sewakunj-Eco-Stay-Data` if it already exists, or creates it).
5. Deploy as a **Web App** (`Execute as: Me`, `Who has access: Anyone`) and paste the URL into `VITE_SCRIPT_URL` or `src/config/index.ts`.

### Deploying to Netlify

```bash
npm run build
netlify deploy --prod --dir=dist
```

---

## Author & Maintainer

Designed, engineered, and deployed by **ABikram Mondal** ([@vairagipanda](https://github.com/vairagipanda))

- **GitHub:** [github.com/vairagipanda](https://github.com/vairagipanda)
- **Live Project:** [sewakunj.netlify.app](https://sewakunj.netlify.app)
- **Email:** bikrammondalrr840@gmail.com

---

## License

Built for **Sewakunj Eco Stay** — Charkhole, West Bengal. All rights reserved.
