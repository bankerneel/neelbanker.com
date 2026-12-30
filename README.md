# neelbanker.com

Personal brand website for Neel Banker, a technical architect. The site is built around a simple funnel: writing and resources feed newsletter growth and consulting enquiries.

Live: https://neelbanker.com

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 App Router |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Fonts | Syne + JetBrains Mono via `next/font/google` |
| Content | MDX via `next-mdx-remote/rsc` + `gray-matter` |
| Email | Resend |
| Validation | Zod |
| Testing | Vitest + React Testing Library, Playwright |
| Scheduling | Cal.com React embed |
| Analytics | Vercel Analytics + Speed Insights |
| Deployment | Vercel |

## Current Structure

```text
app/
  about/page.tsx
  newsletter/page.tsx
  projects/page.tsx
  resources/page.tsx
  work-with-me/page.tsx
  writing/page.tsx
  api/
    contact/route.ts
    download/route.ts
    subscribe/route.ts
  layout.tsx
  opengraph-image.tsx
  robots.ts
  sitemap.ts
components/
  cal-booking-embed.tsx
  contact-form.tsx
  newsletter-form.tsx
  nav.tsx
  footer.tsx
  article-card.tsx
  resource-card.tsx
  project-card.tsx
  pillar-badge.tsx
  pillar-filter.tsx
content/
  writing/
  resources/
  projects/
docs/
  content-authoring.md
public/
  favicon.svg
lib/
  contact-schema.ts
  mdx.ts
  pillars.ts
  resend.ts
  utils-date.ts
e2e/
__tests__/
.husky/pre-commit
```

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | Resend API key |
| `RESEND_AUDIENCE_ID` | Yes for newsletter/download opt-in | Audience/list ID used for newsletter subscriptions |
| `NEWSLETTER_FROM_EMAIL` | Recommended | Sender used for newsletter, subscription, and gated download emails |
| `ENQUIRY_FROM_EMAIL` | Recommended | Sender used for website enquiries and contact-form auto-replies |
| `CONTACT_EMAIL` | Recommended | Destination inbox for contact form submissions |

Example:

```bash
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
RESEND_AUDIENCE_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
NEWSLETTER_FROM_EMAIL="Neel Banker <insights@neelbanker.com>"
ENQUIRY_FROM_EMAIL="Neel Banker <inquiry@neelbanker.com>"
CONTACT_EMAIL=inquiry@neelbanker.com
```

## Scripts

```bash
npm run dev         # Start local dev server
npm run build       # Production build
npm run start       # Run built app
npm run lint        # ESLint
npm run typecheck   # TypeScript checking
npm run test        # Vitest unit tests
npm run test:e2e    # Playwright end-to-end tests
npm run prepare     # Install Husky Git hooks
```

## Git Hooks

Husky is configured with a pre-commit hook:

```text
.husky/pre-commit
```

That hook runs:

```bash
npm run lint
npm run typecheck
```

If lint fails, the commit is blocked before it is created.

## Content Model

All content lives in `content/` as MDX files with frontmatter.

- Articles: `content/writing/*.mdx`
- Resources: `content/resources/*.mdx`
- Projects: `content/projects/*.mdx`

Pillar slugs are:

- `blockchain`
- `ai`
- `leadership`

Dates use ISO `YYYY-MM-DD` format, which means lexicographic string sort is chronological.

Detailed authoring instructions live in [docs/content-authoring.md](/home/dexter/projects/neelbanker.com/docs/content-authoring.md).

## Key Implementation Notes

- Default to Server Components; only use `'use client'` for interactive UI.
- Do not import `lib/mdx.ts` into client components because it uses Node `fs` and `path`.
- Client-safe date helpers live in `lib/utils-date.ts`.
- Contact form validation is shared between client and server via `lib/contact-schema.ts`.
- OG image generation stays on the Node.js runtime.
- Root OG image lives at `app/opengraph-image.tsx`; article OG images live at `app/(bazaar)/writing/[slug]/opengraph-image.tsx`.
- Tailwind v4 is CSS-first in `app/(bazaar)/globals.css`; there is no `tailwind.config.ts`.
- The booking widget on `/work-with-me` uses `@calcom/embed-react` via `components/cal-booking-embed.tsx`.
- The site uses `public/favicon.svg` as the favicon source; `app/favicon.ico` is intentionally absent.
- Standalone pages and article pages include in-page navigation CTAs so users do not rely only on browser back buttons.
- Newsletter emails use `NEWSLETTER_FROM_EMAIL`; contact emails and auto-replies use `ENQUIRY_FROM_EMAIL`.
- Contacts are stored in Resend Audience, but a custom weekly send/unsubscribe flow has not been built in this repo yet.
- The contact form performs client-side validation and highlights invalid fields before submitting to `/api/contact`.

## UI/UX Design System

### Editorial header pattern (all inner pages)

Every inner page opens with an `<section className="border-b border-border">` containing:
1. Breadcrumb row — `font-mono text-xs uppercase tracking-[0.14em]`
2. Section label — `font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground mb-4`
3. Display h1 — `font-extrabold text-4xl sm:text-5xl md:text-6xl uppercase tracking-tighter leading-[0.9]`

### Interactive element rules

- `cursor-pointer` on all buttons and link-styled elements
- `disabled:cursor-not-allowed` on disabled states
- Focus: `focus-visible:ring-2 focus-visible:ring-primary` — **never** `focus:ring-0`
- Hover animation: `transition-colors duration-200` only — no `transition-all`, no layout-shifting properties

### Motion preferences

`app/(bazaar)/globals.css` includes `@media (prefers-reduced-motion: reduce)` that freezes all animations. The homepage marquee pauses. Any new `@keyframes` must be guarded by this rule.

### ArticleCard layout

`ArticleCard` is a full-width horizontal row. Never put it in a multi-column grid. Use a plain stacked `<div>` wrapper.

### Grid dividers

Use `grid gap-px bg-border` + `bg-background` cells for hairline dividers — this is the pattern used in service cards and project cards.

## Testing

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
```

Playwright starts the dev server automatically using the `webServer` config in [playwright.config.ts](/home/dexter/projects/neelbanker.com/playwright.config.ts).

## Deployment

The site is intended for Vercel deployment.

Typical flow:

```bash
vercel link
vercel env add RESEND_API_KEY production
vercel env add RESEND_AUDIENCE_ID production
vercel env add NEWSLETTER_FROM_EMAIL production
vercel env add ENQUIRY_FROM_EMAIL production
vercel env add CONTACT_EMAIL production
vercel --prod
```

## Maintenance Notes

- Publish each guide by moving its PDF from `content/resources/` to `public/resources/` and removing `comingSoon` from its MDX.
- Keep Cal.com link/namespace in sync with the real booking setup.
- Validate all route inputs with Zod and avoid exposing raw error details in API responses.
- Escape user input before interpolating into HTML emails.
