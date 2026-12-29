# Agent Rules — neelbanker.com

Personal brand website for **Neel Banker** (technical architect, Ahmedabad).
Current stack: Next.js 16 App Router · Tailwind v4 · shadcn/ui · MDX · Resend · Cal.com embed · Vercel.

---

## Critical: Next.js 16 patterns

- All request APIs are **async**: `await cookies()`, `await headers()`, `await params`, `await searchParams`
- Use `proxy.ts` not `middleware.ts` (Next.js 16 rename)
- Turbopack config is top-level in `next.config.ts`, not under `experimental`
- Default to **Server Components**. Add `'use client'` only when you need interactivity or browser APIs
- Server Actions (`'use server'`) for mutations, Route Handlers only for public APIs
- OG images use **Node.js runtime** (not Edge) — `getAllArticleMeta` requires `fs`
- Root layout currently uses `suppressHydrationWarning` on `<html>` and `<body>` to reduce noise from browser extensions that mutate the DOM before hydration
- Root OG image is `app/opengraph-image.tsx`
- Writing detail pages exist at `app/(bazaar)/writing/[slug]/page.tsx` and article OG images at `app/(bazaar)/writing/[slug]/opengraph-image.tsx`

## Critical: Tailwind v4

- **No `tailwind.config.ts`** — this project uses CSS-first config
- All theme tokens are in `app/(bazaar)/globals.css` under `@theme inline { ... }`
- Plugins use `@plugin "..."` directive (e.g. `@plugin "@tailwindcss/typography"`)
- Do NOT create `tailwind.config.ts` or reference `plugins:` array

## Critical: Server/Client boundary

- `lib/mdx.ts` uses Node.js `fs`/`path` — **never import in `'use client'` components**
- Pure client-safe utils live in `lib/utils-date.ts`
- Shared client-safe contact validation lives in `lib/contact-schema.ts`
- Components that filter/display articles must import `parseDate` from `lib/utils-date.ts`, not `lib/mdx.ts`
- Cal.com embed code belongs in a dedicated client component (`components/site/work/calendar.tsx`), not directly in a server route

## Content

- MDX files live in `content/writing/`, `content/resources/`, `content/projects/`
- Frontmatter parsed with `gray-matter`; body rendered with `next-mdx-remote/rsc`
- Pillar slugs: `blockchain` | `ai` | `leadership`
- ISO 8601 date sort (`a.date < b.date`) is correct — lexicographic = chronological for `YYYY-MM-DD`
- Current top-level routes are `/`, `/about`, `/newsletter`, `/projects`, `/resources`, `/resume`, `/speaking`, `/work-with-me`, and `/writing` (plus the unlisted `/design-lab`)
- Content authoring instructions live in `docs/content-authoring.md` and are indexed from `docs/README.md`
- Article slugs are filename-based and resolve under `/writing/[slug]`
- Standalone pages and article pages include local navigation CTAs; preserve that flow when adding new pages
- **Project naming** (Neel, 2026-09-27, revised same day): **SoluLab** projects use their real names (no NDA with SoluLab). **Tech Alchemy** projects stay `Project <Codename> — <description>`; the codename, filename/slug, excerpt and Outcome bullets must not reveal the real name (slugs ship to the browser). **Personal** projects use a pseudonym product name (`<Pseudonym> — <description>`), never the original. Unmapped projects stay codenamed. `/resume` follows the same naming rules. The group is the `employer` frontmatter (`Tech Alchemy` | `SoluLab` | `Personal`). See `docs/content-authoring.md`

## Project Tracking Docs

- `STATES.md` is the current snapshot: what has been improved, what is in progress, and what should be reviewed next
- `MEMORY.md` is the durable working memory for important decisions, constraints, and non-obvious context learned during the build
- `ROADMAP.md` is the prioritized forward plan; update it when major workstreams change
- After every user prompt that changes project state, update these docs in the same change so the repo state stays legible
- At minimum, refresh `STATES.md`; update `MEMORY.md` and `ROADMAP.md` whenever the prompt changes decisions, constraints, or priorities

## Email (Resend)

- Client singleton in `lib/resend.ts` — uses `?? 'placeholder'` guard, no module-level throw
- Newsletter opt-in is **explicit** — only subscribe when `optIn === true`
- Always guard on `NEWSLETTER_AUDIENCE_ID` being non-empty before calling Resend Audience API
- Newsletter and gated-download emails use `NEWSLETTER_FROM_EMAIL` (current default: `Neel Banker <insights@neelbanker.com>`)
- Contact form notifications and auto-replies use `ENQUIRY_FROM_EMAIL` (current default: `Neel Banker <inquiry@neelbanker.com>`)
- Contact form submissions are delivered to `CONTACT_EMAIL`
- Env vars in use are `RESEND_API_KEY`, `RESEND_AUDIENCE_ID`, `NEWSLETTER_FROM_EMAIL`, `ENQUIRY_FROM_EMAIL`, and `CONTACT_EMAIL`
- Contacts are stored in Resend Audience; weekly campaign sending and unsubscribe-link handling are expected to be managed via Resend or a future custom sender

## Security

- Apply `escapeHtml()` to **all user-supplied fields** before HTML email interpolation
- Validate all API route inputs with **Zod**
- Keep contact form validation logic shared between client and server; do not let UI and API rules drift apart
- Never expose raw error messages to API responses — use generic user-facing messages

## Testing

- Unit tests: Vitest + React Testing Library (`npm run test`). Needs **Node ^20.19.0 || >=22.12.0** (Vite 8); `.nvmrc` says 24. A `pretest` guard (`scripts/check-node.mjs`) fails fast on older Node. Don't express this as `engines` in `package.json` — Vercel uses that field to pick the production Node version.
- E2E tests: Playwright (`npm run test:e2e`) — webServer config auto-starts the dev server (or reuses one on :3000). On Windows it runs on the system Edge (`channel: 'msedge'`), so no browser download is needed; `PW_CHANNEL` overrides. Run artifacts (`test-results/`, `playwright-report/`) are gitignored.
- E2E specs live in `e2e/` (routes, navigation, forms with mocked APIs, print, layout overflow guard, motion); interact via `gotoHydrated()` from `e2e/helpers.ts`, never before hydration. Emulate reduced motion with `page.emulateMedia({ reducedMotion })` — `test.use({ reducedMotion })` is silently ignored in this setup. The layout guard measures at rest (motion off) and separately checks that motion never makes the page scroll sideways. They are excluded from Vitest (`vitest.config.ts`) — its default pattern also matches `*.spec.ts`
- Linting: `npm run lint`
- Type checking: `npm run typecheck`
- Git hooks: Husky pre-commit runs `npm run lint` and `npm run typecheck` before a commit is created
- Useful local scripts also include `npm run prepare`, `npm run test:watch`, and `npm run test:ui`

## Design — Dream Bazaar (Direction P)

Selected 2026-09-26 by Neel and his wife from the 17 prototypes in `/design-lab`: Maximalism × Dream Collage —
overlapping torn scraps, polaroids, pattern swatches and ticket-stub chips on a dream-sky gradient, no grid,
handwritten accents. The live system is `app/(bazaar)/globals.css` + `components/bazaar/`; the frozen prototype is
`app/design-lab/dream-bazaar/page.tsx` (reference only — do not import from `app/design-lab/` into live pages).

Migration status: every page is on the new system (completed 2026-09-27 on `dev`; see `ROADMAP.md` §0).

### Theme: light + dark

- Default is light for everyone, whatever the OS says (Neel, 2026-12-27). The nav toggle
  (`components/theme-toggle.tsx`) overrides it and persists the choice in `localStorage['nb-theme']`.
- A `next/script` (`strategy="beforeInteractive"`, id `theme-init`) in `app/(bazaar)/layout.tsx` sets `data-theme` on `<html>`
  **before first paint**. Pages that call `notFound()` are rendered without it having run (dev and prod), so
  `ThemeToggle` re-applies the theme on mount when `data-theme` is unset — keep that fallback. `dark:` utilities
  key off `[data-theme="dark"]`, not a `.dark` class.
- Every colour is a `--dm-*` custom property with a light value on `:root` and a dark value on
  `:root[data-theme="dark"]`. A new colour needs both, or it breaks one theme.

### Colour

- Surfaces: the dream-sky gradient (`--dm-dream`, painted on a fixed `body::before`) and `dm-panel` paper.
- Accents: `dm-rose`, `dm-butter`, `dm-sky`, `dm-lilac`, `dm-sage`, `dm-terra` — muted and low-saturation on
  purpose. A neon version was rejected as garish; do not add saturated colours.
- **Filled surfaces use a `tone-*` class** (`tone-panel`, `tone-ink`, `tone-sage`, …). It pairs the fill with the
  text colour that passes contrast in both themes: text on accent fills is `dm-on-accent`; text on panels and
  the sky is `dm-ink` / `dm-ink-soft`.
- **`dm-accent-ink` is the only coloured text colour** (links, handwritten accents, drop caps). The accent fills
  fail as text (terra is 2.7:1 on panel) — never use `text-dm-terra`, `text-dm-rose`, etc.
- Borders use `currentColor` (`border-current`), so they always match the text of the surface they sit on.
- Pillars: blockchain = sage, ai = sky, leadership = rose (`lib/pillars.ts` → `toneClass`).
- shadcn tokens (`--background`, `--primary`, `--ring`, `--border`…) are mapped onto `--dm-*`, so `components/ui`
  primitives inherit the palette. `primary` / `ring` = `dm-accent-ink`.
- Measured contrast (keep it): ink on panel 12.2:1 light / 11.2:1 dark; on-accent on every fill ≥ 4.8:1 in both
  modes; accent-ink 5.96:1 on the light panel and 5.9:1 on the dark panel.

### Type

- **Archivo** (variable, one file) for everything. Headlines: `font-black uppercase`, tracking `-0.03em` to
  `-0.05em`, leading `0.85–0.95`. Body: 400–500.
- **Caveat** (`.hand`, one static weight) for short handwritten accents only: kickers, captions, one word in a
  headline, signatures. Never paragraphs, never UI labels, never smaller than ~1.1rem.
- `.max-outline` outlines a word; set `--stroke` if the ink colour isn't right. At most one outlined word or
  phrase per heading.
- Labels: Archivo bold uppercase, 10–12px, tracking `0.12–0.24em`. `font-mono` is a system stack for code only —
  no mono labels (that was the old system).

### Composition

- **Torn scraps** — `components/bazaar/scrap.tsx`. `clip-path` clips borders, box-shadow and focus rings on the
  element it is applied to, so `Scrap` draws its shadow as a separate layer behind the paper. Put rotation,
  links and focus rings on the scrap's wrapper (`className`), never on the paper (`paperClassName`). Use `tall`
  for long content (fixed 14px tear instead of a percentage jag).
- **Ticket chips** — `.ticket` + a `tone-*` class, tilted with `rotate-*` utilities (±1–3°).
- **Polaroids** — panel frame, accent "photo" box, handwritten caption, `shadow-hard-lg`.
- Shadows are hard offsets only (`shadow-hard`, `shadow-hard-lg`, `.dm-longshadow`) — no blur.
- Tilt decorative pieces ±1–6°. **Reading surfaces stay at 0°**: article sheets, forms, tables, code.
- Overlap with negative margins only from `lg:` up; below `lg` stack with normal gaps. Test the longest real
  title at 375px before calling a layout done (longest article title: 88 characters).
- Pattern swatches (`pat-dots` / `pat-stripes` / `pat-zig`) and arches (`surreal-arch`) are decoration:
  `aria-hidden`, `pointer-events-none`, hidden below `lg`.
- Shared pieces: `components/bazaar/page-intro.tsx` (breadcrumb tickets → kicker → h1 → wall), `components/bazaar/styles.ts`
  (`focusRing`, `tones`, `tilts`, `softTilts`, `chipLink`).
- Page container: the `page-wrap` utility (max 1400px, 20/32/48px gutters). Replaces the old 4-stop
  `max-w-5xl xl:max-w-6xl …` scale.
- `<main>` has `overflow-x-clip` as a safety net for tilted pieces; still check `scrollWidth` at 375px.
- Nav switches to the mobile menu below `lg` (1024px): the full chip row needs ~900px and overflowed at 800px.
- The header is `sticky top-0`; once the page scrolls (`useSyncExternalStore` on scroll, > 8px) a paper strip fades in
  behind it. Its height never changes (no padding animation). `html` has `scroll-padding-top: 6rem` so anchor targets
  clear it.

### Bands — section breaks (2026-09-27)

- `components/bazaar/band.tsx`: a full-bleed "set" with its own ground (`tone`: `night` / `panel` / `butter` /
  `sky`), an optional texture (`pattern`: `stars` / `ruled` / `blueprint`), a shaped top edge (`edge`: `torn` /
  `perf` / `zig` / `scallop`), an optional `bottomEdge`, and an optional pointer `spotlight`. Put `page-wrap`
  sections *inside* a band, never a band inside `page-wrap`.
- Edges are small separate strips that overlap the neighbour; the band itself is never clipped or masked (a
  clip-path on a tall band would clip every animated child and make scrolling expensive).
- `tone-night` (`--dm-night`) stays dark in both themes; `tone-ink` flips, so don't use it for a night set.
- Anything with a background inside a band must set its own text colour with a `tone-*` class (a bare
  `bg-dm-panel` inherits the band's text colour and fails contrast on the dark blueprint band). Hand-lettered
  words use `.hand-ink` (the band's text colour on coloured bands, accent ink on paper); don't put
  `text-dm-ink-soft` directly on a coloured band.
- Measured contrast on bands: lowest is dark blueprint 4.77:1; night 12.2 / 15.6, butter 9.4 / 7.5.
- Used on `/` (night: selected work, panel: notebook, butter: themes + hiring, sky: how I work), `/about`
  (experience, recognition, capabilities).

### Page header pattern

`.hand` kicker in `dm-accent-ink`, rotated −2° → h1 in Archivo 900 uppercase with a `clamp()` size and an
outlined last word → standfirst on a torn `Scrap`. See `app/(bazaar)/writing/[slug]/page.tsx`. Replaces the old
mono-label + h1 pattern.

### Long-form (MDX)

- Wrap MDX in `prose prose-lg prose-bazaar max-w-none` on a `Scrap tall` sheet. `.prose-bazaar` (globals.css)
  maps typography colours to the palette and adds the h2 highlighter, drop cap, link underline, code and table
  styles.
- `articleMdxComponents` also provides `<Callout type="note|tip|warning">` for authors and wraps `<pre>` in
  `components/bazaar/code-block.tsx` (copy button + language label). Article pages show a reading-progress bar
  (`components/bazaar/reading-progress.tsx`, tracks `#article-body`) and a same-pillar "More on …" list.
- Pass `components={articleMdxComponents}` (`components/mdx-components.tsx`) and
  `options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}` — without `remark-gfm`, markdown tables render as a
  paragraph of pipes.

### Interactive elements (accessibility — unchanged)

- All clickable elements have `cursor-pointer`; disabled ones `disabled:cursor-not-allowed`.
- All interactive elements have `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`
  (add `ring-offset-2 ring-offset-dm-panel` on coloured chips). Never `focus:ring-0`.
- Transitions: colours (`transition-colors`) or transforms only (`transition-[rotate]`, `translate`). Never
  `transition-all`; never animate padding, margin, width or height.
- Touch targets ≥ 40px on mobile (`min-h-10` / `min-h-12` on chips and menu rows).

### Motion

`app/(bazaar)/globals.css` and `app/(bazaar)/motion.css` have `prefers-reduced-motion: reduce` guards; new `@keyframes` must respect
them. framer-motion was removed — don't reintroduce it. The old `FadeUp` / `components/scroll-reveal.tsx` is gone
(2026-09-27): it hid content until hydration. Use the film's vocabulary below instead.

**Where motion goes (Neel's do / don't, 2026-09-27):**
- **Do** — `/` (the full film) and a lighter set on `/about`, `/writing`,
  `/speaking`: `PageIntro motion` (arch rises, sun drops, kicker pops, h1 slams in, wall settles,
  `hook-deal-any` lists are dealt), `FilmProgress`, title `sd-slam` + `Scribbled` underlines, night bands with
  `spotlight`, `rv-*` / `sd-*` card entrances, the living sky (`data-sky-window` sections), `<MotionStage />`.
- **Don't** — article pages (reading surfaces stay still and keep their reading-progress bar), and anything next to a form (contact form, Cal embed, subscribe and download
  forms): those blocks stay static even when the page around them moves. The footer's end card (shapes
  reassemble, sunset, reverse ticker) is site chrome below the content and plays on every page.
- Lists that React re-renders (filtered grids) use `sd-scroll` entrances — pure CSS, nothing for JS to mark —
  never `data-reveal` / `data-sd`.

**The homepage film** (`app/(bazaar)/motion.css`, imported from `app/(bazaar)/layout.tsx` — an `@import` inside `globals.css` is
silently dropped by Turbopack in dev):
- Act 0, hook (CSS only, ~1.3s): paper strips rip off the headline, *what's* writes on, NEXT. floods with ink,
  arch rises, sun drops, polaroids are dealt and their counters roll up, the hero dollies out. The hero
  paragraph is the LCP element: it may move, never start invisible.
- Act 1, scroll: native scroll-driven animations (`animation-timeline: view()/scroll()`) inside
  `@supports`; each section uses a different technique (stamp, moonrise + card flip, pin drop, camera pan,
  tape seal, blueprint scan + self-drawing diagram, sticky card stack, title slam + scribble, kinetic type
  ribbon, star-field parallax, fly-through NEXT., film-strip progress).
- Act 2, finale: the footer reassembles the hero's shapes, *staying power* writes on, the sun sets.
- Ambient: shapes breathe (paused off-screen), two tickers, and the living sky
  (`components/motion/sky-shader.ts`: one WebGL fragment shader, dawn → dusk with scroll, half resolution,
  30fps, draws only while a `[data-sky-window]` is visible, starts after load + idle, skipped under reduced
  motion / Save-Data).
- `components/motion/motion-stage.tsx` is the only JS: reveal marking (`data-reveal` time-based, `data-sd`
  fallback where scroll timelines are missing), ambient pausing, desktop-only pointer parallax / night-set
  spotlight / `data-magnetic` buttons, and starting the sky.
- Rules: animate only transform / opacity / translate / scale / rotate (plus one clip-path word, SVG strokes,
  and the shader). Nothing is hidden unless `html.motion-ready` or a scroll timeline can bring it back.
  Every new keyframe goes into the reduced-motion list at the bottom of `motion.css`.
- Canvas scenes follow the same frame discipline as the shader: one rAF per scene, no layout reads in the hot
  path. A scroll listener only stores scrollY. Rectangles are measured on resize or theme change and cached,
  and pointer handlers derive their coordinates from those cached values. `components/hero-systems/scene-coordinator.ts`
  gives the pinned sub hero priority, so the burning paper pauses while the sub hero is pinned and vice versa.
- Do not use canvas `shadowBlur` on a per frame path. Fake the glow with a wide translucent stroke or a sprite.
  Compact particles, messages and sparks in place instead of calling `.filter()` inside a frame, and reuse the
  era weight tuple instead of returning a new array. Keep the critically damped spring at omega 9 on the era value.
- The hero canvas matches the hero box, caps DPR at 1.5 on desktop and 1 on phones, and allows at most 16 scraps
  on phones. The pinned track is 340svh on desktop and 220svh on phones, with vh fallbacks and `touch-action: pan-y`.
  There is no scroll hijacking. Canvas labels are clamped inside the drawing rect so phone labels do not clip.
- Decorative canvases start only after first paint plus `requestIdleCallback` (`lib/idle.ts`), never ahead of LCP.
  The 404 particles sit directly on the site background with no box, use `--dm-*` fills in both themes, and use
  normal alpha blending in light mode and additive blending only in dark mode.
- Budgets (measured 2026-09-27, 375px, CPU 4×, slow 4G): TBT unchanged at 86 ms, CLS 0, +2.5 KB JS,
  motion CSS 3.5 KB gz, 0 janky frames. A GSAP hook (+141 ms TBT, headline ~1s late) and a Three.js sky
  (+133 KB, −27% scroll fps) were built, measured and rejected — don't reintroduce them.

### Hero systems on the homepage and 404 (2026-11-22, PR 21)

Three new scenes sit on top of the film. All three keep the Dream Bazaar rules: colours come only from
`--dm-*` tokens, there is no CDN and no external font, and decorative layers are `aria-hidden` while the
real content stays in the HTML.

- **Burning paper** (`components/hero-systems/hero-burn-slot.tsx`, `hero-burn.tsx`): a tiny client slot keeps
  an absolute, aria-hidden overlay at z-0, so layout never shifts. The engine is a dynamic import that loads
  only after the ~1.2 s CSS hook, once the hero is near the viewport and after `requestIdleCallback`, and it is
  absent from the homepage initial chunk list. This keeps the hero paragraph as LCP. It reads `--dm-ember` and
  `--dm-glow` (new tokens with light and dark values) plus the existing `--dm-*` fills. The canvas matches the
  hero box, caps DPR at 1.5 on desktop and 1 on phones, and allows at most 16 scraps on phones. It pauses off
  screen, while the sub hero is pinned, on hidden documents and on a runtime reduced-motion change, and trims
  its scrap count after sustained slow frames. Reduced motion leaves the reserved box empty. Never raise it
  above the copy or start it before the hook.
- **Pinned sub hero** (`components/hero-systems/sub-hero-slot.tsx`, `sub-hero-gate.tsx`, `sub-hero.tsx`,
  `engine.ts`, `app/(bazaar)/hero-systems.css`): a server-rendered 340svh slot on desktop and 220svh on phones owns the
  heading, canvas, readout, chip and all three real links, so none of that markup or data is duplicated in a
  client bundle. Both tracks have vh fallbacks and `touch-action: pan-y`. A tiny gate dynamic imports the engine
  once the reserved box is within 300px of the viewport and the main thread is idle after first paint, and the
  engine is absent from the homepage initial chunk list. The stage pins at the nav height and walks blockchain,
  web3 and AI agents as the visitor scrolls. Eras hold from 0-20, 40-60 and 80-100 percent and morph between.
  The era chip and readout track live scroll progress, and the chip is a real link. All three links stay in
  `.sub-sr-links` for keyboards and assistive tech. One rAF reads scroll and layout is measured only on resize
  or theme change. The canvas uses DPR 1 and 32 nodes on desktop or 16 on phones, and labels are clamped inside
  the drawing rect. Reduced motion drops the pin, hides the chip and readout, shows all three links and paints
  one still web3 frame. The blockchain readout may read the Ethereum head from the browser once every 12 s with
  a 3 s timeout, and stays labelled simulated on failure. Never call that RPC from a shell.
- **Glyph Drift on the 404 only** (`components/particles/slot.tsx`, `components/particles/glyph-drift/`,
  `app/(bazaar)/particles-404.css`): a transparent, full width slot above the destination links, with no border, tone
  or shadow, so the sky and the arch show through. The only visible 404 is the particle glyphs. A visually
  hidden `h1` says Page not found for assistive tech, and the handwritten line stays. three.js and the scene
  are dynamic imported after the slot comes within 200px of the viewport, the main thread is idle after first
  paint and a 5.2 s delay keeps the three.js parse outside the TBT window, so they are absent from every
  route's initial bundle. The slot is `aria-hidden`, cycles the
  words 404 and LOST, and reduced motion paints one still frame with no loop. Colours come from `--dm-ink`,
  `--dm-accent-ink`, `--dm-terra`, `--dm-rose`, `--dm-lilac` and `--dm-sky`. Light mode uses normal alpha
  blending because additive blending disappears on a pale ground; additive is used only in dark mode.
  `/page-not-found-preview` renders this page with status 200 for tooling and previews; the real 404 still
  returns 404. Ember Field and the rejected Particle Lab homepage placement are not shipped.

Measured 2026-11-22 from clean production builds of `origin/dev` (32e68dd) and the PR 21 head (1f5feb7), Edge
on this shared host, CPU 4x on both widths and slow 4G on the phone run. Each value is the median of 5 runs with
BEFORE and AFTER interleaved and their order alternated, which removes the time drift seen in a first pass on
a busier host. TBT here is the long-task time over 50 ms in the five seconds after FCP, not a Lighthouse TTI
run, so absolute values sit above the historic 86 ms figure. Use the before and after delta as the signal.

| | BEFORE desktop | AFTER desktop | BEFORE phone | AFTER phone |
|---|---|---|---|---|
| LCP | 1952 ms | 1752 ms | 3012 ms | 3096 ms |
| TBT estimate | 677 ms | 680 ms | 349 ms | 379 ms |
| CLS | 0 | 0 | 0 | 0 |
| Host cadence, hero, median / p95 | 16.7 / 16.9 ms | 16.7 / 17.0 ms | 16.7 / 16.9 ms | 16.7 / 16.9 ms |
| Host cadence, sub hero, median / p95 | none | 16.7 / 16.9 ms | none | 16.7 / 16.9 ms |

Initial JS gzip from the built HTML: `/` goes from 200.1 KB to 201.2 KB, the 404 from 197.8 KB to 198.5 KB,
a homepage delta of +1152 B against the +2 KB acceptance cap. The 404 delta is the ~624 B slot loader;
three.js and both homepage engines stay out of every initial chunk list. Against the earlier integration head
the homepage fell by about 8.1 KB gzip: the two engines moved into lazy chunks and the two tiny gates dropped
the next/dynamic loadable boilerplate. LCP, CLS and host frame cadence show no
regression. TBT is within noise on both widths: +3 ms desktop and +30 ms phone, smaller than the spread of
the repeated runs. No acceptance budget is relaxed. Host frame cadence comes from rAF intervals, not GPU FPS.
WebGL and canvas draws are async and there is no timer query, so no GPU frame time is claimed.

Review fix measured 2026-11-22 from clean production builds of the PR head before and after the frame changes,
Edge, 1440 desktop and 390 phone, CDP trace active throughout. Scrolling is driven in a rAF from the top
through the whole pinned track and back, so no input hit testing is mixed into the frame numbers. Frame time is
the rAF cadence captured under the trace, not a GPU timer query. A dropped frame is an interval over 32 ms.

| | Before desktop | After desktop | Before phone 4x | After phone 4x |
|---|---|---|---|---|
| Median frame, ms | 16.7 | 16.7 | 75.1 | 66.7 |
| p95 frame, ms | 16.9 | 16.9 | 108.5 | 108.5 |
| Long frames over 20 ms | 0.09% | 0% | 99.5% | 98.2% |
| Dropped frames over 32 ms, count | 0.5 | 0 | 96.5 | 104.5 |

Desktop 4x also improved from a 99.9 ms median and 166.6 ms p95 to a 75.0 ms median and 108.5 ms p95. The
long frame budget at 1440 with no CPU throttle is met at 0%. The 4x runs remain slow on this shared host;
a reduced motion control run still shows 15 to 20% long frames, so the remaining cost is not in the two
canvas scenes. Lighthouse 13.6 after the fixes is 100 for accessibility, best practices and SEO on home,
404 and an article in both presets. Performance is 100 everywhere except home mobile at 95. The 404 is
audited at `/page-not-found-preview` because a real 404 status always fails the SEO status audit.

### The new design ("Zoom"), page by page

Neel approved the Zoom homepage on 2026-12-27. The other pages move to it one at a time, each after his OK.

- **Two root layouts.** `app/(site)/` holds pages in the new design, `app/(bazaar)/` the ones still in Dream Bazaar. There
  is no `app/layout.tsx`. Each group brings its own stylesheet, so neither can leak into the other, and links between them
  are full page loads. To move a page: move its folder from one group to the other and rebuild it there.
- **One source for the shared parts.** `public/site/site.css` holds fonts, colours for day and night, type, buttons, header,
  footer, section and list styles. The static homepage links it, `app/(site)/layout.tsx` imports it. Change these things
  there only. `public/home/style.css` holds only what the homepage alone needs.
- Header and footer links: `lib/site-links.ts`, drawn by `components/site/site-shell.tsx`. The homepage repeats the footer
  in its HTML; a unit test compares the two.
- Never say how fast Neel replies, on any page, form or email (Neel, 2026-12-28).
- Every page ends its footer with "Go to top" (Neel, 2026-12-28), because the pages are long. It is the `#top` entry in
  `lib/site-links.ts` and lands on `<body id="top" tabindex="-1">`, so it needs no script and Tab starts again at the first link.
- Titles, icons and social tags for every Next.js page: `lib/site-metadata.ts`. Theme before first paint: `lib/theme-script.ts`.
- The theme button is a word in the header (`#theme`), never a floating box. On Next.js pages it turns the page over like a
  card with View Transitions and falls back to a plain switch.
- Every page works without JavaScript and with reduced motion: write the full text in the server HTML first, then let a
  client part take over. Each page gets one idea of its own (home zooms, About turns a card), in the same colours and type.
- Unmatched addresses go through `app/(bazaar)/[...missing]/page.tsx`, because a global 404 needs a single root layout.
- Facts about Neel used by `/about` live in `lib/about.ts`. His title is Technical Architect at Hashirai and Blockchain
  Architect at Tech Alchemy, never "Principal". The gold medal is shown without a rank.
- On `/about`, the stage releases its pin during the final gather. Keep the ace face through the end and
  leave the portrait on the homepage. The server sections `#facts` and `#move` live in `components/site/table/`.
  Pass one UTC month to the career ruler. Keep the approved `STORY` after Work and take talk stills and posters
  from `lib/talks.ts`. The six links own fixed hit areas while their faces move. The seventh card calls `flipTheme`.
  Table grounds stay neutral at night. Match the blue, rim and gold to `ace.css` and check both palettes in
  `__tests__/table.test.tsx`.

### Projects in Zoom

- `app/(site)/projects` serves the paper map and static story routes. Add each new MDX slug to
  `lib/city.ts` in street order with a sign in `components/site/city/objects.tsx`. House numbers follow that order.
- `lib/project-sections.ts` counts floors outside code fences. The server renders each room, the map and the full index.
  Keep filters and motion in the city engines, with still layouts for reduced motion. Test both sides in `__tests__/city.test.tsx`.
- Every building is one upright SVG in its own units (`house.tsx`, measured in `geometry.ts`). Only the flat ground recedes.
  Never put a facade inside a CSS 3D plane: it leans and stretches. Fix a shape in the geometry, not per building.
- The newest street comes first and lies along the narrow back edge, so the page, the house numbers, Tab and the index share one
  order. From 900px the title sits beside the summary, which keeps 2026 on the first screen.
- DocTrace has a local story. Other SoluLab studies link out without dates. Hashirai links out with the label “now”.

### Writing in Zoom

- `app/(site)/writing` serves the static archive, section search index and articles. Keep the native radios and full server HTML working without scripts.
- Add sentences and short parts in `content/writing-zooms.md` and register each drawing in `components/site/writing/scenes/index.tsx`. Search and reading share `articleSections` IDs. Test zooms, place keeping and scenes.
- Colour follows the topic through `data-topic` and `--ln-tone` (mint, yellow, coral). Both themes colour the same parts: label, filter, lens, tape measure, dial and headings. Dark adds a glow behind each lens.

### Work with me in Zoom

- The server page reads `lib/work.ts`. Keep the dial, service links and sheet in the same order. Scroll drives `components/site/work/pose.ts` and reduced motion selects whole stops.
- Preserve `#recruiters`, `#book` and `#enquire`. Keep badge input local, load Cal near the calendar and validate the sheet with `lib/contact-schema.ts`.

### Speaking in Zoom

- Keep `lib/talks.ts` in stage order and match each poster to a prop in `components/site/speaking/sets.tsx`. Preserve `#talks`, `#invite` and direct recording links.

### Resources in Zoom

- Keep the server books and downloads in sync. Edit `content/resources/*.mdx`, check the page breaks in `lib/resources.ts`, then run `npm run resources:pdf` with Playwright Chromium installed. Keep both PDFs in `public/resources/` and mock all submissions.

### Newsletter in Zoom

- Keep the server letter and its three anchors in `app/(site)/newsletter`. Copy lives in `lib/newsletter.ts`. Only close after a successful `/api/subscribe` response with `ok: true`. Keep native POST working and mock both Resend calls in tests.

### Resume in Zoom

- `app/(site)/resume` shares one server document across all three zooms. Keep it printable without scripts. One line and One page print the short document on one sheet. Everything prints the full document.
- Use `lib/resume.ts` for the text and follow Projects for codenames. Run `npm run resume:tex` after content changes to refresh both LaTeX copies.

### Homepage

**The homepage at `/` is the Zoom page in `public/home/` (2026-12-27).** It has its own look (Host Grotesk and
JetBrains Mono, flat poster colours, hard squares) and none of the Dream Bazaar rules apply to it.

- Edit `public/home/` directly: it is the source. `index.html` holds all text in reading order; `main.js` maps scroll to a state, `world.js` draws the 2D levels,
  `city.js` the 3D city (three.js r162, vendored), `record.js` the visitor's hash-chained record (memory only).
- Every scene is a pure function of scroll plus interaction. No clocks, no scroll hijacking.
- Never put two faces of different colours on the same plane in `city.js`: real GPUs show it as stripes.
- The 16 SoluLab case studies live twice: `lib/solulab-case-studies.ts` (for `/projects`) and `#cases` in
  `public/home/index.html` (the city and the case study panel read that list). Change both; a unit test compares them.
  They have no known dates, so never show a year for them. `40+` is all his SoluLab projects, `16` the published ones.
- The end of the page zooms back out to the top (`paintTrip` in `main.js`); "See it at night" also saves the theme.
  `window.__page.night(p)` draws any moment of it.
- Dive classes start with `dv-`; never share a class between the dive and the sections below it.
- `next.config.ts` rewrites `/` to `/home/index.html`. Don't add `app/page.tsx` back without removing the rewrite.

The rest of this section describes the previous homepage, kept at `/home-film-preview`:


- The hero (`components/home-hero.tsx`) is the approved lab prototype on real content: "Building / *what's* /
  Next." (solid / Caveat / outlined), copy scrap, stat polaroids, a straight subscribe strip, and the tech stack
  as a tilted "ticker tape" marquee (the marquee is a kept user preference; it stops under reduced motion).
- It is a static server component. Its entrance is CSS only (see Motion); the hero paragraph is the LCP element,
  so it may move but must never start invisible.
- It also carries the burning paper slot behind the copy and the pinned three era slot before the marquee.
  Both engines load on demand and are described in Motion above.
- The old dark hero, its lazy desktop constellation and `hero-logos` were removed in the redesign.
- Favicon source is `public/favicon.svg` for every page, `public/home/` included; do not reintroduce `app/favicon.ico`.
- OG images (`app/opengraph-image.tsx`, `app/(bazaar)/writing/[slug]/opengraph-image.tsx`) share `lib/og.tsx`: the light
  palette mirrored as hex (Satori can't read CSS variables — keep it in sync with `:root`), and Archivo 900 +
  Caveat fetched from Google Fonts subset to the drawn text, with a default-font fallback if the fetch fails.
  Avoid glyphs the fonts lack (e.g. ✦) — Satori has no fallback font configured.

## What NOT to do

- Do not add `tailwind.config.ts`
- Do not add `runtime = 'edge'` to OG image files
- Do not import `lib/mdx.ts` in client components
- Do not duplicate contact validation rules separately in the form and API when `lib/contact-schema.ts` can be shared
- Do not call Resend Audience API without checking `NEWSLETTER_AUDIENCE_ID`
- Do not interpolate user input into HTML without `escapeHtml()`
- Do not put Cal.com embed bootstrapping directly inside `app/work-with-me/page.tsx`; keep it inside the client component
- Do not remove or bypass the Husky pre-commit lint hook without a strong reason
- Do not remove or bypass the Husky pre-commit typecheck without a strong reason
- Do not document content under `content/articles`; the live article directory is `content/writing`
- Do not describe the brand colours as lime/cyan/orange or dark-only — that was the pre-2026-09 system; the palette is the muted Dream Bazaar set in `app/(bazaar)/globals.css`
- Do not hard-code hex colours in components — use `--dm-*` tokens via `tone-*` classes or `dm-*` utilities
- Do not put `box-shadow`, borders or focus rings on a `clip-path` element — use `Scrap` (shadow layer) and style its wrapper
- Do not add `app/favicon.ico` back unless you explicitly want Next.js to auto-inject an `.ico` favicon again
- Do not use `focus:ring-0` or `focus:outline-none` alone on inputs — always pair with `focus-visible:ring-2 focus-visible:ring-primary`
- Do not use accent fills (`text-dm-terra`, `text-dm-rose`, …) as text colours — they fail contrast; use `text-dm-accent-ink`
- Do not animate `padding`/`margin` on hover — causes layout reflow; use `transition-colors` or `transform` only
- Do not use `transition-all` on hover — always specify the property (e.g. `transition-colors duration-200`)
- Do not use `grid sm:grid-cols-2` for `ArticleCard` lists — ArticleCard is a full-width index card; stack it (`space-y-7`) and pass `index` for its tilt
- Do not add emoji as functional list-item bullets; use CSS/text markers (`→`, `—`) or styled `before:` content
