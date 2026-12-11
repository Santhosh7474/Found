# Deployment Guide — FOUND

FOUND is a single-page React + Vite + TypeScript web application (`BrowserRouter` client-side routing, static assets in `public/`, bundled CSS/JS output in `dist/`).

---

## Hosting Platform Evaluation: Vercel vs. Netlify

Both Vercel and Netlify support Vite static/SPA projects cleanly, and **Vercel** is selected as the primary hosting platform for FOUND:

| Criterion | Vercel (Selected) | Netlify |
| --- | --- | --- |
| **Vite Framework Detection** | Zero-config detection (`vite build` → `dist`) | Zero-config detection (`vite build` → `dist`) |
| **SPA Client Routing** | Declarative `rewrites` in `vercel.json` | `_redirects` or `netlify.toml` |
| **Security Headers** | Configured natively alongside rewrites in `vercel.json` | Configured in `netlify.toml` or `_headers` |
| **Edge Asset Caching** | Automatic immutable caching on Vite hashed `/assets/*` | Automatic immutable caching on hashed assets |
| **GitHub Workflow** | Native GitHub App with automatic `main` deploys & PR preview URLs | Native GitHub App with deploy previews |
| **Future Backend Path** | Direct upgrade path to Vercel Functions / Next.js / Supabase integration | Netlify Functions / Supabase integration |

**Why Vercel is appropriate here:** FOUND has no SSR server or Express backend today, builds to static bundles in ~400 ms, uses `react-router-dom` `BrowserRouter` routes requiring reliable SPA fallback rewrites (`/(.*) -> /index.html`), and benefits from Vercel's unified `vercel.json` rewrite + security header setup and zero-friction GitHub CI/CD previews.

---

## Build & Output Settings

| Setting | Value |
| --- | --- |
| **Framework Preset** | Vite |
| **Root Directory** | `.` (repository root) |
| **Install Command** | `npm install` |
| **Build Command** | `npm run build` (`tsc -b && vite build`) |
| **Output Directory** | `dist` |
| **Node.js Version** | 20.x / 22.x / 24.x (tested on Node `v24.14.0`) |

SPA routing and security headers are preconfigured in [`vercel.json`](./vercel.json):

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

---

## Deploying to Vercel (GitHub Integration)

1. Push this repository to GitHub on `main`.
2. Sign in to [vercel.com](https://vercel.com) and click **Add New → Project**.
3. Import your GitHub repository (`found-campus-lost-and-found`).
4. Confirm **Framework Preset** is **Vite**, **Root Directory** is `.`, **Build Command** is `npm run build`, and **Output Directory** is `dist`.
5. **(Optional)** Under **Environment Variables**, add values from `.env.example` if desired (`VITE_APP_NAME=FOUND`, `VITE_DEMO_MODE=true`). No environment variables are required for demo operation.
6. Click **Deploy**.
7. Every subsequent `git push origin main` will trigger an automatic production deployment, and pull requests will receive isolated preview URLs.

### Deploying via Vercel CLI

```bash
npx vercel login
npx vercel
npx vercel --prod
```

---

## Connecting a Custom Domain (Optional)

Once your project is deployed on Vercel (assuming you own a domain):

1. Open your project in the **Vercel Dashboard → Settings → Domains**.
2. Enter your domain (e.g., `found.yourcampus.org`) and click **Add**.
3. Follow the DNS instructions shown by Vercel:
   - For an apex domain (`example.com`), add an `A` record pointing to Vercel's IP (`76.76.21.21` or the IP shown in the Vercel UI).
   - For a subdomain (`found.example.com`), add a `CNAME` record pointing to `cname.vercel-dns.com` (or the target displayed in the Vercel UI).
4. Vercel automatically provisions and renews TLS/HTTPS certificates once DNS propagates.

---

## Alternative Deployment on Netlify

If you prefer Netlify instead of Vercel:

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- Create `public/_redirects` with `/*  /index.html  200` (or add a `netlify.toml` redirect rule) so direct route refreshes work with React Router.

---

## Post-Deployment Verification Checklist

After deploying to production, visit the live URL and verify:

- [ ] `/` renders hero photography, counters, marquee, and footer cleanly.
- [ ] Direct navigation and page refresh work on `/explore`, `/items/itm-earbuds`, `/report`, `/how-it-works`, `/signin`, `/dashboard`, and `/admin` (confirms SPA rewrite).
- [ ] All images in `/images/items/*` and `/images/editorial/*` load with HTTP `200`.
- [ ] Search, category/location filters, sorting, and grid/list views function on `/explore`.
- [ ] Full demo flow works end-to-end (Lost report → Found report → Smart match → Ownership claim → Approval → Marked returned celebration → Updated live `#stats` → Demo reset).
- [ ] Zero browser console errors and responsive layout verified on desktop (`1440px`) and mobile (`390px`).
