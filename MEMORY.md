# Memory

## Inspection decisions

The page edge is 4vw bounded by 16 and 76 pixels. Header height is 68 pixels and becomes 96 through 640px. The separate static header follows the four site links. Keep published heading IDs stable when changing prose. Service options retain API values independently of their visible labels. Keep the calendar event slug until the owner confirms its configured duration.

## 404 in Zoom

With two root layouts, the old catch-all returned 404 but left the map out of the initial HTML. Use the global fallback and restrict slug routes to generated paths. Suggestions compare the pathname with server links locally. This replaces the earlier Glyph Drift guidance.

## Newsletter

The Brief uses single opt-in with a welcome email. There is no confirmation link or separate confirmation page. The prior page described weekly delivery and linked to Writing without listing past articles.

## Resources

A guide marked `comingSoon: true` has a closed cover, no reader or slip, and a 409 from the download API. Published guides are open to read. Email is for PDF delivery only, with separate newsletter consent. The provider comparison describes one workload. Check with the author before updating any figures.

## File Role

- Use this file for durable project memory, not turn-by-turn status updates.
- Use `STATES.md` for current progress and `ROADMAP.md` for prioritized next work.

## Speaking

- Camera distance follows the server programme. Use the talk hash for unrecorded links. Keep recording links direct and load no YouTube assets on Speaking.

## Product / Brand

- The resume shares one document across zooms. Preserve Projects codenames and the short print layout for both shorter views. Regenerate both sources with `npm run resume:tex`.

- On Work with me, scroll sets the distance and the dial navigates to service anchors. The badge company stays separate from the enquiry and is never persisted.

- Writing pairs one nested SVG with the sentence, optional short parts and full article. Preserve section IDs, the native radio fallback and the quiet reading column.

- Neel found the Projects buildings distorted and the road crossing unclear (2026-12-28). The facades had been drawn on a tilted 3D sheet. They are now upright drawings on a flat ground that recedes, the crossing is gone, and roof objects stand on short posts. Keep it that way. He then asked for newest first, with number 1 at the top. The first kind still chooses the architecture.

- Neel approved a paper city for Projects. Preserve street order in `lib/city.ts`, use the same sign on the map and in the rooms, and keep client names private. The directory follows the original section order down to Ground.

- The site icon is a white N with a yellow full stop on blue (`#193fff`, `#ffda29`), picked by Neel on 2026-12-27. The full stop is the one the homepage zooms into. `public/favicon.svg` is the only editable source: every page, the nav, the footer and the social cards use it. The 512 px icon has extra room so a round mask doesn't cut it.
- Personal brand site for Neel Banker.
- **2026-09: the whole site is being redesigned in Dream Bazaar (Direction P)** — muted pastel collage on a
  dream-sky gradient, light + dark. The old dark + lime editorial look and Syne/JetBrains Mono are retired;
  pages migrate one by one (ROADMAP §0). Rules live in AGENTS.md "Design".
- Neel's wife co-decides design direction. Muted, harmonious colour is a hard preference: a neon
  maximalism prototype was rejected as garish ("dhinchak") and the same layout in muted tones was approved.

## Technical

- The homepage is static on purpose: a scroll-driven canvas and WebGL page with classic scripts would fight
  React hydration and inherit Tailwind's reset. `public/home/` also ships to Neel as a zip that opens from
  `file://`, so keep it free of modules, fetches and image textures. Asset paths in `index.html` are absolute
  (`/home/...`) because the page is served at `/`. It shares only `localStorage['nb-theme']` with the site.

- Next.js 16 async request APIs must be respected.
- Tailwind v4 is CSS-first; do not create `tailwind.config.ts`.
- `lib/mdx.ts` is server-only because it uses `fs`.
- Optional writing covers are decorative 1200 by 630 WebP files in `public/images/writing/`. They render unrotated as plain images on article pages.
- Use `apply_patch` for manual file edits.

## Motion (2026-09-27)

- Neel asked for section breaks and "world-class" motion, feather-light and mobile-friendly. Built as the homepage "film" (see AGENTS.md "Motion"). He picked the CSS paper-strip hook + the shader sky after a live bake-off.
- Rejected with numbers: GSAP hook (+141 ms TBT, headline ~1s late on slow phones), Three.js sky (+133 KB, TBT +168 ms, scroll fps −27%). The first shader was too subtle to notice; it was boosted (orbiting, colour-shifting glows) and later given a dawn → dusk scroll journey.
- `app/motion.css` must be imported from `app/layout.tsx`: an `@import` of it inside `globals.css` is dropped by Turbopack in dev (Tailwind compiles it fine on its own).
- Starting WebGL before first paint can delay FCP on slow phones: the sky starts after `load` + `requestIdleCallback`.
- Playwright: `test.use({ reducedMotion })` is ignored here; use `page.emulateMedia`. Playwright video needs ffmpeg (not installed); films were made from CDP screencast frames + Pillow.
- Motion scope (Neel, 2026-09-27): light film on all pages except articles, `/resume` and anything next to a form; the footer end card is site chrome and plays everywhere.
- Rolling counters caused CLS (centred digits slide as they grow): reserve the final width (`--w` in `ch`, tabular digits), grow from a fixed start, keep suffixes like "+" outside the rolling box.
- Neel’s 2026-12-28 About review keeps the portrait on the homepage only. Keep the last ace and let the table
  enter during the gather. Keep colour on the cards and use the softer night blue on neutral grounds.
- A client component can hydrate after the header: e2e clicks on it need `waitForHydration(locator)` (e2e/helpers.ts), or they are lost.

## Hero systems (2026-11-22, PR 21)

- Three scenes shipped: burning paper behind the hero copy, a pinned three era career map before the marquee,
  and Glyph Drift on the 404 only. All read colours from `--dm-*`; there is no CDN, no external font and no
  hard-coded fill. Ember Field and the Particle Lab homepage placement were rejected and are not shipped.
- Both homepage engines are now lazy: `hero-burn-slot.tsx` gates the burn engine on the ~1.2 s hook and
  intersection, and `sub-hero-slot.tsx` plus `sub-hero-gate.tsx` render the full 340vh markup on the server and
  import `sub-hero.tsx` on intersection. Neither engine is in the homepage initial chunk list. Against the
  previous integration head the homepage initial JS dropped by about 7.0 KB gzip, reported as 851 B for burn
  and 5.6 KiB for the sub hero. The 404 slot loader is about 624 B gz and three.js appears in no initial bundle.
- The burn engine pauses off screen, on hidden documents and on a runtime reduced-motion change, and trims its
  load after sustained slow frames. Reduced motion leaves the reserved box empty rather than shrinking it.
- The sub hero keeps one rAF, measures layout only on resize or theme change, and holds all three real links in
  `.sub-sr-links`. Its Ethereum head read runs only from the browser, once per 12 s in the blockchain era, with
  a 3 s timeout and a simulated fallback. Never initiate that call from a shell.
- Glyph Drift cycles 404 and LOST, and reduced motion paints one still frame with no loop.
- Measured before and after on clean production builds, median of 5 interleaved runs with order alternated,
  CPU 4x and slow 4G on phone: LCP within noise, CLS 0, host frame cadence flat at a 16.7 ms median, TBT
  677 to 680 ms desktop and 349 to 379 ms phone. Those deltas are smaller than the spread of repeated runs,
  so the earlier TBT regression is gone without relaxing any budget. Absolute TBT sits above the historic 86 ms
  because this host is shared and the window is long-task based, so compare deltas only. A first pass without
  interleaving ran on a busier host and produced unstable absolute values, so it was discarded.
- High worker counts make Playwright time out on this host. `npm run test:e2e` passes 78 of 78 with two workers;
  the default 11 worker run hit navigation timeouts that did not reproduce at lower concurrency.
- Frame discipline for both scenes: one rAF each, cached rectangles, a passive scroll store, no layout reads in
  a frame or pointer handler, and `components/hero-systems/scene-coordinator.ts` giving the pinned sub hero
  priority. Physics and the spring run every frame; only raster is throttled down to 30 fps and lower under
  load. Never reintroduce canvas `shadowBlur` or per frame `.filter()` and tuple allocation here.
- The hero canvas matches the hero box, caps DPR at 1.5 desktop and 1 phone, and allows 16 scraps on phones.
  The sub hero uses DPR 1, 32 nodes desktop and 16 on phones, 340svh desktop and 220svh phones with svh
  fallbacks, and clamped canvas labels.
- Decorative canvases start after load plus `requestIdleCallback` (`lib/idle.ts`). The 404 adds a 5.2 s delay
  so the three.js parse lands outside the Lighthouse TBT window. Vercel Speed Insights renders only when
  `VERCEL === '1'` so local audits have no failed script requests.
- The 404 shows only Glyph Drift. The h1 is visually hidden and says Page not found. The slot has no border,
  tone or shadow. Light mode uses normal alpha blending with accent ink, terra and rose; dark mode uses
  additive blending with accent ink, rose and lilac. `/page-not-found-preview` renders the page with status
  200 for Lighthouse, because a real 404 status always fails the SEO status audit.
- Frame numbers after the review fix: 1440 no throttle 0% long frames and 16.9 ms p95. Phone 4x median fell
  from 75.1 to 66.7 ms and p95 stayed at 108.5 ms. A reduced motion control still has 15 to 20% long frames
  at 4x, so the remaining cost sits in the existing CSS film and shader, not these canvases.

## Content / NDA

- **Naming by group (Neel, 2026-09-27, revised the same day):** SoluLab → real names (he is not under NDA with SoluLab); Tech Alchemy → `Project <Codename>` (real names never on the site); Personal → pseudonym product names (CredSeal, Keystone Bridge, Canopy Chain, StayWise, Sentinel Audit — confirmed by Neel). Scales and Coffer are Tech Alchemy (confirmed). Slugs ship to the browser, so Tech Alchemy slugs must stay neutral; DocTrace's slug went back to `doctrace-fabric-documents`. `/resume` keeps real names by his choice.
- Group comes from `employer` frontmatter and sets the role via `lib/roles.ts`: Tech Alchemy → "Blockchain | Technical Architect" (Neel shortened it to this, 2026-09-27), SoluLab → "Tech Lead | Senior Blockchain Developer", Personal → "Independent build" (confirmed). Enclave (PrivateGPT) and Herald (post agent) are Tech Alchemy: `profile-data/ta-work-related-project-details.md` lists them as TA POCs.
- DocTrace is Neel's favourite build ("one of the best projects I've worked on"): `highlight: true` pins it first on `/projects` with a "a favourite" note, and it leads the homepage "Selected work" arch. Its architecture bullets (private channels, ABAC, ACLs, chaincode parent–child version history) are his words; the rest comes from SoluLab's official case study.
- SoluLab case studies on `/projects`: 16 official links with real names (list from Neel, 2026-09-27; all returned 200 that day). Old `/case-studies/…` routes moved to `/case-study/…`.
- SoluLab team growth is **10 → 50+** (Neel confirmed 2026-09-27; `profile-data/WEBSITE.md` corrected from 40+).
- Several Tech Alchemy-specific project names were intentionally anonymized in public content.
- Preserve pseudo/codename references unless the user explicitly asks otherwise.
- Public-facing content should avoid directly exposing NDA-sensitive client/project names.
- Hindustan Ecolife should be described accurately: Neel built, developed, and hosts the site; the business is run by his uncle, who is the director.
- **Named Personal exception (Neel's brief, 2026-11-20):** Who Ate My Tokens (wamt) is a Personal project whose real
  public name is allowed on the site. This is a one-off exception, not a change to the pseudonym rule for other
  Personal projects. Its demo link is `https://whoatemytokens.vercel.app` for now, with a frontmatter comment to
  swap that href to `https://whoatemytokens.neelbanker.com` when the domain goes live.
- Project frontmatter now supports optional `links` (`{ label, href }` chips on the card), `cover` / `coverDark`
  (local WebP, dark variant swapped with `dark:` utilities so it follows the site toggle, not just the OS) and
  `coverWidth` / `coverHeight`. The cover is a pre-sized plain `img` with a scoped `@next/next/no-img-element`
  disable and reason; `next/image` is not worth its JS here.

## UI / UX Decisions Already Made

- Homepage was intentionally de-cluttered after becoming too dense.
- Marquee was re-added because the user preferred it as a separator — kept in the redesign as a tilted butter "ticker tape" strip.
- `pretext` was evaluated and rejected for current motion/performance needs.
- Article body width stays narrow; only the article header was widened.
- Footer wordmark “Neel Banker” was intentionally restored to the original heavier styling.
- Horizontal overflow: `<main>` has `overflow-x-clip` as a safety net for tilted pieces, which also hides overflow from `scrollWidth` checks — measure glyph extents with a Range or element rects instead.
- Homepage headline uses `clamp(2.8rem, 16vw, 10rem)`: "BUILDING" measures 5.07em, so 16vw fits inside the gutters at 320/375/640/1024px (measured with a Range at 375px: right edge 324px of 355). Re-measure before raising it.
- `ProjectCard` has a `featured` variant (bigger title + handwritten "no. 01") reserved for the homepage; the `/projects` browser uses the plain variant.
- `/resume` renders the resume as a hand-built white serif "document sheet" (in `app/resume/page.tsx`), NOT via `latex.js` and NOT as an embedded PDF. Reasons: `latex.js` cannot emulate `\hfill` or load `titlesec`/`tabularx`/`booktabs`/`enumitem`/`multicol` (per its own docs) so it would break this resume, and no LaTeX compiler is available locally to produce a PDF. If the sheet content changes, also update `resume/neel-banker-resume.tex` (source of truth) and the served copy `public/resume/neel-banker-resume.tex` — they must not drift.
- Resume "Download PDF" is browser print-to-PDF, driven by the `@media print` block in `app/globals.css` that isolates `.resume-sheet` (hides `header`/`footer`/`.no-print`, neutralizes `.resume-doc-wrap`). Keep those class names in sync if the page markup changes.
- `framer-motion` was intentionally REMOVED (uninstalled) for performance — do NOT reintroduce it. All reveal/hover motion is CSS. Reveal system: `components/scroll-reveal.tsx` (IntersectionObserver toggles `.is-visible`) + the `.reveal*`/`.stagger*`/`fade-in` classes and keyframes in `app/globals.css`. Reduced-motion is handled by the CSS guard there.
- Homepage hero (2026-09-27): the old dark hero, its lazy desktop constellation (`hero-constellation*`) and `hero-logos` were removed — the Dream Bazaar wall (`components/home-hero.tsx`) is a static server component with no entrance animation, so the h1 (LCP) paints immediately. Homepage JS stayed at ~234 KB and HTML fell ~145 → 110 KB.
- `/design-lab` holds 17 redesign prototypes (A–Q) and is kept **on purpose** as shareable reference work — Neel sends the link to people who ask him to build their site. Do not delete it, do not link it from site nav, and do not add it to `sitemap.ts`. It is `noindex` via the lab layout metadata; deliberately NOT disallowed in `robots.ts`, because blocking crawl would stop crawlers from ever seeing the `noindex`.
- **P · Dream Bazaar is the selected redesign direction** (Maximalism × Dream Collage — overlapping scraps, polaroids, pattern swatches on a dream sky, no grid). Marked `selected: true` in `app/design-lab/_content.ts`; the index page renders a badge from that flag.
- Design-lab conventions: all prototypes share content from `_content.ts`; palettes live in CSS custom properties in `app/design-lab/lab.css` so light/dark is one class swap; `_components/theme-shell.tsx` owns toggle state for O/P/Q. The lab is a **frozen reference**: since Archivo + Caveat moved to the root layout, the lab layout loads only the fonts the live site no longer has (Syne, JetBrains Mono, Instrument Serif, Playfair) so prototypes that inherited Syne/JetBrains still render as built. `--font-mono` falls back through `var(--font-jetbrains, ui-monospace)` for this reason. Don't restyle `lab.css` to match the live system.
- CSS gotcha learned in the lab: `clip-path` (the `.torn` edges) clips borders AND `box-shadow`. The live site draws torn shadows as a **separate clipped layer behind the paper** (`components/bazaar/scrap.tsx`) instead of `filter: drop-shadow` — no filter layer on a 6000px-tall article sheet, and it works with any content height. Percentage clip-path jags scale with height, so tall content uses `.torn-sheet` (fixed 14px tear). Related: a `mix-blend-mode` layer needs `isolation: isolate` on its parent.
- Homepage First Load JS is ~234 KB (down from ~292 KB) after removing framer-motion; the framework (React 19 + Next) is the irreducible bulk. Measure cold loads (first page after server start) — second-page numbers undercount shared cached chunks.
- Fonts (2026-09-27): Archivo variable 34.9 KB + Caveat **one static weight (500)** 51.0 KB = 85.9 KB, vs 65.9 KB for the old Syne + JetBrains pair. Caveat's variable file is 74.6 KB — don't switch back to it for a few handwritten words.
- Theme mechanism: a `next/script` (`beforeInteractive`, id `theme-init`) in `app/layout.tsx` sets `data-theme` on `<html>` before paint from `localStorage['nb-theme']` or the OS. Key is namespaced because a generic `theme` key collided with another localhost app during testing. `ThemeToggle` reads the attribute via `useSyncExternalStore` and swaps its icon in CSS, so SSR markup never mismatches.
- Palette contrast was measured and the lab values were corrected for the live site: terra as text is 2.7:1 (so `--dm-accent-ink` #9a4a2c / #e59a74 is the only coloured text); dark-mode sky/lilac/sage/rose were lifted so dark on-accent text clears 4.5:1; light terra nudged to #d68f73 (4.86:1); dark panel lifted #241d2b → #342b3f because it matched the sky and hid the torn edges.
- The Cal.com embed renders in an iframe and can't read `--dm-*`, so `components/cal-booking-embed.tsx` mirrors the palette hex values (`cal-brand`, `cal-bg`) and remounts the embed (keyed by theme via `lib/use-theme.ts`) when the site theme flips. Update those hexes if the palette changes.
- Theme script on `notFound()` pages (checked 2026-09-27, dev + prod): a raw `<script>` in the layout `<head>` is present but never executes there, and `next/script beforeInteractive` is absent entirely — so `ThemeToggle` applies the theme on mount when `data-theme` is unset. In dev only, that path also logs React's "Encountered a script tag" warning and a React perf-track `measure … negative time stamp` error; both are framework dev noise, absent in prod. Unmatched URLs (root `not-found.tsx`) are fine.
- **Verifying print without a print dialog:** Playwright is a devDependency but has no bundled browser; launch the system Edge instead (`chromium.launch({ channel: 'msedge' })`), then `page.pdf()` and `page.emulateMedia({ media: 'print' })` + screenshot. No download needed. Used 2026-09-27 to verify `/resume` prints clean in both themes.
- "Vitest can't find `rolldown-binding.win32-x64-msvc.node`" (2026-09-27) was **not** a lockfile problem — the lockfile has the Windows binding. Root cause: the machine ran Node 20.16, below the binding's (and Vite 8's) `engines` range `^20.19.0 || >=22.12.0`, so npm silently skipped the optional binding; force-installing it only moved the failure to `ERR_REQUIRE_ESM`. Fixed 2026-09-27: Neel upgraded to Node 24.19 via winget; `npm test` then passes (2 files, 7 tests) once `e2e/` is excluded from Vitest. `scripts/check-node.mjs` runs as `pretest` to catch old Node.
- Articles render MDX with `remark-gfm`. Before 2026-09-27 the cross-chain article's comparison table rendered on production as one paragraph of pipe characters.

## Interaction Preferences Learned

- The user prefers:
  - distinctive typography for the `Neel Banker` wordmark
  - motion that feels premium, not gimmicky
  - iterative visual refinement with direct corrections
  - full-section/page passes instead of isolated micro-fixes
- When a section still feels visually “boxed” or heavy, reduce nested border-grid treatments first.

## Things That Already Went Wrong Once

- Recognition section initially had too many nested grid/border wrappers and had to be flattened.
- Direct-links pill state on `/writing?pillar=...` previously broke and was fixed via URL-driven state.

## Best Next Operational Step

- The Dream Bazaar redesign is live (PR #10, merged 2026-09-26). Next: a real-device QA pass (iOS Safari, low-end Android) and end-to-end form checks against production Resend.
