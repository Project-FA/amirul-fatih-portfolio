# FIQTOR — clone research brief

Source: `https://fiqtor.pages.dev/` (Vite + React SPA, rolled-up bundles).
Target: Next.js 16 App Router project in this repo.

## Routes

| Source (SPA) | Local (Next.js) | Notes |
| --- | --- | --- |
| `/` | `src/app/page.tsx` → `HomeView` | Hero dot-portrait canvas, tech strip, featured projects, about + stack, testimonials, services table, process + FAQ, live numbers, featured certs, GitHub activity, CTA |
| `/projects` | `src/app/projects/page.tsx` → `ProjectsView` (`ProjectsFilter`) | Client-side category filter + search; non-featured cards open modal with `#<id>` hash, 5 featured link to detail page |
| `/projects/:id` | `src/app/projects/[slug]/page.tsx` → `ProjectDetailView` | Static params for all 41 projects, prev/next navigation, screenshots, stack/tags |
| `/career` | `src/app/career/page.tsx` → `CareerView` | Timeline with scroll progress rail, expandable highlights, résumé links |
| `/certificates` | `src/app/certificates/page.tsx` → `CertificatesView` (`CertsArchive`) | Search, "verified only" toggle, flagship grid, grouped archive with "show all" |
| `/contact` | `src/app/contact/page.tsx` → `ContactView` | WhatsApp/email/social cards with copy, brief form + live preview + completeness meter, pricing with currency selector, process, FAQ |
| any other | `src/app/not-found.tsx` → `NotFoundView` | 404 page with page cards, archive search, requested-URL display |

## Content & data

- Original content extracted from source `Seo.js` payload into `src/data/fiqtor.json`: profile, socials, services (with IDR starting prices), process, FAQ, testimonials, 41 projects, 30 certificate entries (with counts/groups), career timeline, contact options, budgets, timelines.
- Embedded datasets extracted verbatim:
  - `src/data/dot-portrait.json` — 6,586 sampled points (114.8 × 120.1 space) for hero portrait canvas.
  - `src/data/hero-config.json` — dot-portrait physics constants (fill, hoverRadius, push, spring, damping, grow, breathe, introMs, burst).
  - `src/data/tech-icons.json` — 19 inline SVG tech icons matched to stack chips.
- 168 source assets (~9.5 MB) downloaded to `public/` mirroring site-root paths (`/img/...`, project screenshots, certificate images, logos, résumé PDFs).
- Font: self-hosted Unbounded 800 (`public/fonts/Unbounded-800.woff2`), preloaded.

## Styling

- Original stylesheet ported directly to `src/app/globals.css` (with `@font-face` prepended). No Tailwind utilities; components use original class names/DOM structure.
- Dark/light theme via `data-theme` on `<html>`, persisted in `localStorage` (`fiqtor.theme`), boot script applies before paint; toggle uses View Transitions circular bloom when supported.
- Language EN / ID / 中文 via `localStorage` (`fiqtor.lang`) + `?lang=` param; persisted in URL via `history.replaceState`.

## Interactions replicated

- First-visit preloader on `/` only (`sessionStorage` key `fiqtor.seen`, skipped for reduced motion); wordmark, progress bar, 6-column curtain.
- Reveal-on-scroll (`.rv` → `.in`), split-title per-character hover, count-up stats, marquee tech strip, live WIB clock.
- Nav pill indicator, hide-on-scroll-down/show-on-scroll-up, mobile burger menu.
- Cursor FX: magnetic buttons, tilt cards, cursor label (`data-cur`).
- Catalog modal for projects/certs: keyboard nav (←/→/Esc), focus trap, deep links via `#<id>`, cert lightbox (zoom, prev/next, Esc closes only lightbox).
- AI chat widget: rule-based local replies (services, projects, pricing, contact, etc.) matching source fallback UX.
- Contact form: validation, live WhatsApp-formatted preview, completeness ring, copy message, submit opens `wa.me` with composed brief and shows success view; social cards copy-to-clipboard with toasts.
- Currency selector for contact pricing (IDR base + static rates from source).

## Local fallbacks (external APIs unreachable offline)

- Crypto cards show "Price feed offline" note (no CoinGecko fetch).
- Social reach shows last known figures with stale note.
- WakaTime card shows maintenance note + profile link.
- GitHub heatmap uses deterministic placeholder grid (seed 7) with offline note; live values not fetched.
- Contact form omits reCAPTCHA (no site key configured in source config); validation + WhatsApp handoff only.

## Known gaps

- Loader/reveal animations are simplified reimplementations (no GSAP timeline; CSS/WAAPI equivalents).
- View-transition bloom falls back to an instant theme swap where unsupported.
- Live external data requires network access; static fallbacks shown offline.
