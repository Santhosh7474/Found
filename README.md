# FOUND — Smart Campus Lost & Found

> **Lost something? Let's bring it home.**
>
> **Live Website:** https://found-campus-lost-and-found.vercel.app

**FOUND** is a browser-based, editorial Smart Campus Lost & Found platform designed to reunite students with misplaced belongings quickly, privately, and reliably. Inspired by modern university architecture, museum object catalogues, and physical luggage tags, FOUND replaces scattered group chats and overflowing campus drawers with one searchable, verification-first archive.

---

## Table of Contents

- [Project Overview & Objectives](#project-overview--objectives)
- [Implemented Features](#implemented-features)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation Instructions](#installation-instructions)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Demo Access & Expo Walkthrough](#demo-access--expo-walkthrough)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview & Objectives

On large university campuses, misplaced items such as wireless headphones, backpacks, keys, notebooks, water bottles, and student IDs often go unclaimed because lost reports and found items live across disconnected channels.

**Key objectives of FOUND:**

- **Centralize discovery:** Give students one clean, fast catalogue to browse active lost and found items across every campus building.
- **Protect student privacy:** Hide phone numbers, email addresses, and sensitive identifying marks from public listings until an ownership claim is verified.
- **Accelerate matching safely:** Use local multi-signal similarity scoring to notify students about likely matches without ever auto-approving ownership.
- **Verify human hand-overs:** Provide structured verification questions, finder review controls, admin escalation, and live campus recovery statistics.

---

## Implemented Features

- **Editorial Homepage (`/`):** Animated luggage-tag hero collage on a campus map grid with live activity markers, scrolling item marquee, interactive 4-step walkthrough, horizontal *Recently Spotted* carousel, live computed recovery statistics (`#stats`), parallax storytelling, and editorial footer.
- **Explore & Discovery (`/explore`):** Real-time keyword search across item names, categories, descriptions, and campus locations; Lost/Found type toggles; 8 category chips; expandable location, sort (`Recently reported`, `Oldest`, `Recently updated`), and status filters; Grid/List toggle; loading skeletons; and empty search states.
- **Item Details & Claim Submission (`/items/:id`):** High-resolution catalogue view with photo lightbox, copy-link sharing, community flagging modal, restricted private identifying notes (visible only to the reporter and administrators), smart match suggestions with explicit non-ownership disclaimer, and **"This is mine — Claim item"** / **"I found this item"** workflows.
- **4-Step Reporting Wizard (`/report`):** Guided multi-step flow covering Report Type (`I LOST SOMETHING` / `I FOUND SOMETHING`), Item Details with client-side image compression + sample thumbnails + protected private notes, Location & Date/Time, Review & Publish, and an instant post-publish smart match screen.
- **Local Smart Matching (`src/lib/matching.ts`):** Compares opposite-type open reports across 5 weighted signals — item name tokens/synonyms (34%), category (22%), description keywords (20%), campus location (12%), and date proximity (12%) — alerting both reporters via notifications.
- **Manual Claim Verification & Reunion Flow (`/my-claims`):** Supports the full claim lifecycle (`Submitted` → `Under Review` → `Additional Info Required` → `Approved` / `Rejected` → `Successfully Returned`), finder question/response loops, claimant escalation to admins, private contact reveal only upon approval, and a full-screen **"Back where it belongs."** celebration overlay (`Celebration.tsx`) that updates homepage statistics live.
- **Student Dashboard, My Reports & Notifications (`/dashboard`, `/my-reports`, `/notifications`):** Personal overview counters, report editing (`Modal`), closing/reopening/marking lost items as recovered, smart match alerts, and filterable notification feeds.
- **Administrator Portal (`/admin`):** Role-guarded operations console with 6 functional tabs — **Overview** (live metrics and category/location breakdowns), **Listings** (search, filter, dismiss flags, remove/restore), **Moderation** (flagged reports queue), **Claims** (escalated & all claims with side-by-side private notes), **Users** (suspend/activate and role toggles), and **Locations** (toggle visibility and add campus locations).
- **Expo Demo Mode (`DemoBar` & `/signin`):** Bottom-left control drawer and `/signin` persona switcher supporting one-click switching between Student A, Student B, seeded students, and Campus Admin, a 10-step guided expo journey, cross-tab `localStorage` sync, and instant demo data reset.

---

## Screenshots

| Homepage | Explore & Search |
| :---: | :---: |
| ![FOUND Homepage](./docs/screenshots/homepage.png) | ![FOUND Explore Page](./docs/screenshots/explore.png) |

| Item Details | 4-Step Reporting |
| :---: | :---: |
| ![FOUND Item Details](./docs/screenshots/item-detail.png) | ![FOUND Report Wizard](./docs/screenshots/report.png) |

| Student Dashboard | Administrator Portal |
| :---: | :---: |
| ![FOUND Student Dashboard](./docs/screenshots/dashboard.png) | ![FOUND Admin Portal](./docs/screenshots/admin.png) |

---

## Technology Stack

| Layer | Technology / Library | Version (from `package.json`) |
| --- | --- | --- |
| **UI Framework** | React & React DOM | `19.3.1` |
| **Language** | TypeScript | `~7.0.2` |
| **Build Tool & Dev Server** | Vite (`@vitejs/plugin-react`) | `8.4.0` (`6.3.0`) |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `4.3.5` |
| **Routing** | React Router (`react-router-dom`) | `7.18.7` |
| **Animation** | Framer Motion | `15.0.2` |
| **Icons** | Lucide React | `1.89.0` |
| **Typography (Self-hosted)** | Plus Jakarta Sans, Inter, JetBrains Mono (`@fontsource`) | `5.3.1` |
| **Linter** | Oxlint | `1.94.0` |
| **Data & Persistence** | Local Context Store (`src/lib/store.tsx`) + Seed Data (`src/lib/seed.ts`) + Browser `localStorage` | Built-in |

> **Backend & Auth Note:** FOUND is currently implemented as a self-contained frontend web application with local browser persistence (`localStorage` keys `found.demo.db` and `found.demo.session`) and a seeded dataset of 17 realistic campus reports, 7 users, 4 claims, 12 notifications, and 8 campus locations. No external backend server or database credentials are required to run it.

---

## Project Structure

```text
Found/
├── docs/
│   └── screenshots/          # Verified desktop UI screenshots
├── public/
│   ├── favicon.svg           # Brand favicon
│   └── images/
│       ├── editorial/        # Campus & handover editorial photography
│       └── items/            # Studio catalogue object photography
├── src/
│   ├── components/
│   │   ├── AccountNav.tsx    # Authenticated sub-navigation bar
│   │   ├── Celebration.tsx   # "Back where it belongs." overlay & auth guard
│   │   ├── DemoBar.tsx       # Expo persona switcher, walkthrough & reset drawer
│   │   ├── Footer.tsx        # Editorial dark footer
│   │   ├── Header.tsx        # Sticky navigation & mobile menu drawer
│   │   ├── Hero.tsx          # Interactive campus-map & object collage hero
│   │   ├── ItemCard.tsx      # Grid card, list row & loading skeleton
│   │   ├── Steps.tsx         # Interactive 4-step showcase
│   │   └── ui.tsx            # Shared UI primitives (Modal, Confirm, Toast, etc.)
│   ├── lib/
│   │   ├── matching.ts       # 5-signal local smart matching engine
│   │   ├── seed.ts           # Seeded campus items, claims, users & locations
│   │   ├── store.tsx         # React Context + localStorage persistence & actions
│   │   ├── types.ts          # TypeScript domain interfaces
│   │   └── utils.ts          # Formatters, status tokens & image compression
│   ├── pages/
│   │   ├── Admin.tsx         # Administrator portal (/admin)
│   │   ├── Dashboard.tsx     # Student overview (/dashboard)
│   │   ├── Explore.tsx       # Search, filter & discovery (/explore)
│   │   ├── Home.tsx          # Public homepage (/)
│   │   ├── HowItWorks.tsx    # Guide, matching & FAQ (/how-it-works)
│   │   ├── Info.tsx          # About, Contact, Privacy, Terms & 404
│   │   ├── ItemDetail.tsx    # Item detail, matching & claim submission (/items/:id)
│   │   ├── MyClaims.tsx      # Sent & received claim verification (/my-claims)
│   │   ├── MyReports.tsx     # Personal report management (/my-reports)
│   │   ├── Notifications.tsx # Activity & match notifications (/notifications)
│   │   ├── Report.tsx        # 4-step lost/found reporting wizard (/report)
│   │   └── SignIn.tsx        # Demo persona sign-in & email login (/signin)
│   ├── App.tsx               # Route definitions & animated layout wrapper
│   ├── index.css             # Tailwind v4 @theme palette & utility classes
│   └── main.tsx              # Application entry point & font imports
├── .env.example              # Safe environment variable template
├── .gitignore                # Git exclusion rules
├── CONTRIBUTING.md           # Contribution workflow & standards
├── DEPLOYMENT.md             # Vercel & Netlify deployment guide
├── index.html                # Document shell & metadata
├── package.json              # Scripts & dependency manifest
├── package-lock.json         # Locked dependency tree
├── tsconfig.app.json         # Strict app TypeScript config
├── tsconfig.json             # Project references config
├── tsconfig.node.json        # Node/Vite config TypeScript settings
├── vercel.json               # Vercel SPA rewrite & security headers
└── vite.config.ts            # Vite + React + Tailwind plugin config
```

---

## Prerequisites

- **Node.js:** `v20.19+` or `v22.12+` recommended (developed and verified on `v24.14.0`)
- **npm:** `v10+` (verified on `11.9.0`)
- **Git:** Any modern version for cloning and version control

---

## Installation Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Santhosh7474/Found.git
cd Found
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables (optional)

Copy `.env.example` to `.env` if you want to inspect or customize optional Vite settings:

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open in your browser

Visit `http://localhost:5173`.

---

## Environment Variables

Refer to [`.env.example`](./.env.example). **All environment variables are optional** — FOUND starts and runs completely offline/client-side without external API keys.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_APP_NAME` | Optional | `FOUND` | Optional display metadata label. |
| `VITE_DEMO_MODE` | Optional | `true` | Indicates demonstration mode context. |
| `VITE_SUPABASE_URL` | Optional | *(unset)* | Reserved placeholder if connecting a Supabase project later. |
| `VITE_SUPABASE_ANON_KEY` | Optional | *(unset)* | Reserved placeholder for a public Supabase anon key if integrated later. |
| `VITE_PUBLIC_SITE_URL` | Optional | *(unset)* | Reserved placeholder for canonical production URL metadata. |

> **Security reminder:** Never commit `.env`, service-role keys, or private credentials. Any `VITE_*` variable is bundled into public client JavaScript.

---

## Running the Project

| Task | Command | Description |
| --- | --- | --- |
| **Development server** | `npm run dev` | Starts Vite with hot module replacement at `http://localhost:5173`. |
| **Type-check & build** | `npm run build` | Runs `tsc -b` followed by `vite build`, outputting production assets to `dist/`. |
| **Preview production build** | `npm run preview` | Serves the built `dist/` bundle locally for pre-deploy inspection. |
| **Lint codebase** | `npm run lint` | Runs `oxlint` across the TypeScript and React source files. |

---

## Demo Access & Expo Walkthrough

> **Demonstration Disclaimer:** Accounts below are simulated local personas persisted only in your browser's `localStorage`. This demonstration environment is **not** secure production authentication.

You can switch accounts instantly via `/signin` (using a persona card or entering the demo email) or at any time using the **Demo mode** button in the bottom-left corner:

| Persona | Name | Demo Email | Role | Department |
| --- | --- | --- | --- | --- |
| **Student A** | Aisha Rahman | `aisha@campus.edu` | `student` | Computer Science (Year 3) |
| **Student B** | Rohan Mehta | `rohan@campus.edu` | `student` | Mechanical Engineering (Year 2) |
| **Administrator** | Campus Admin | `admin@campus.edu` | `admin` | Office of Student Affairs |
| *Seeded Student* | Priya Nair | `priya@campus.edu` | `student` | Architecture (Year 4) |
| *Seeded Student* | Daniel Joseph | `daniel@campus.edu` | `student` | Economics (Year 1) |
| *Seeded Student* | Meera Iyer | `meera@campus.edu` | `student` | Biotechnology (Year 2) |
| *Seeded Student* | Kabir Shah | `kabir@campus.edu` | `student` | Business (Year 3) |

### Try the 1-Minute Expo Demo Journey

1. Open the **Demo mode** drawer in the bottom-left corner and step through the built-in 10-step checklist, or run it manually:
2. Sign in as **Student A (Aisha)** → open **Report an Item** → report lost wireless headphones.
3. Switch to **Student B (Rohan)** → report found wireless headphones → observe the smart match detected on publish.
4. Switch back to **Aisha** → open the match notification → click **This is mine — Claim item** and submit verification evidence.
5. Switch to **Rohan** → open **My claims** (`Claims on my found items`) → **Approve claim** → click **Mark as successfully returned** to trigger the **"Back where it belongs."** celebration and watch the homepage recovery counters update live.
6. Use **Reset demo data** inside the Demo mode drawer (or Admin portal) to restore the original seeded state at any time.

---

## Deployment

FOUND is configured for zero-config deployment on **Vercel** via [`vercel.json`](./vercel.json) (which handles SPA fallback routing for `BrowserRouter` routes and security headers).

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **No required environment variables.**

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for full Vercel vs. Netlify evaluation, GitHub auto-deploy setup, and custom domain configuration instructions.

---

## Contributing

Contributions are welcome! Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) before opening a pull request.

---

## License

This project is licensed under the **MIT License** — see [`LICENSE`](./LICENSE) for full details. Anyone may view and use the software under the MIT terms, while copyright and ownership remain with **Buchala Santhosh**.
