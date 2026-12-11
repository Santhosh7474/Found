# Contributing to FOUND

Thank you for your interest in contributing to **FOUND** — Smart Campus Lost & Found!

## Getting Started

1. **Fork the repository** on GitHub and clone your fork locally:

   ```bash
   git clone https://github.com/<your-username>/found-campus-lost-and-found.git
   cd found-campus-lost-and-found
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the local development server:**

   ```bash
   npm run dev
   ```

   Open `http://localhost:5173` in your browser.

---

## Development Workflow

1. Create a feature or fix branch from `main`:

   ```bash
   git checkout -b feat/your-feature-name
   ```

2. Make small, focused changes that fit the existing **Contemporary Campus Editorial** design system in `src/index.css` (`#F7F6F2` paper, `#172321` ink, `#214D40` forest, `#C9E6D7` mint, `#E4EDE6` sage, `#F29A62` orange).
3. Respect TypeScript compiler constraints configured in `tsconfig.app.json`:
   - `verbatimModuleSyntax: true` — use `import type` for type-only imports.
   - `noUnusedLocals: true` and `noUnusedParameters: true` — keep code free of unused bindings.
   - `erasableSyntaxOnly: true` — avoid runtime TypeScript enums or parameter properties.
4. Keep demo privacy rules intact:
   - Never expose `email`, `phone`, or `privateDetails` publicly.
   - Contact details are unlocked only after a claim reaches `approved` or `returned`.
   - Algorithmic similarity in `src/lib/matching.ts` must never be presented as confirmed ownership.

---

## Verification Before Submitting a PR

Run both type-checking/build and linting before committing:

```bash
npm run build
npm run lint
```

- `npm run build` runs `tsc -b && vite build` and must succeed cleanly.
- `npm run lint` runs `oxlint` and must report `0` errors.
- Manually verify affected routes on both desktop (`1440px`) and mobile (`390px`) viewports with no horizontal overflow or console errors.

---

## Security & Sensitive Data

- **Never commit** `.env`, `.env.*` (except `.env.example`), API keys, passwords, database tokens, or personal credentials.
- Any configuration exposed to the client via Vite must be safe for public browsers (`VITE_*` prefix).
- If you discover a security concern, avoid opening a public issue with exploit details and contact the repository maintainers privately.

---

## Pull Request Checklist

- [ ] Changes build (`npm run build`) and lint (`npm run lint`) with zero errors.
- [ ] UI preserves desktop and mobile responsiveness without horizontal scrollbars.
- [ ] Documentation (`README.md`, `.env.example`, or `DEPLOYMENT.md`) is updated if behavior or configuration changed.
- [ ] Commit messages follow concise conventional prefixes (`feat:`, `fix:`, `docs:`, `chore:`).
