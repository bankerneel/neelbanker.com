/**
 * Header and footer links for the new design. The static homepage (public/home/index.html) carries the same footer;
 * `__tests__/lib/site-links.test.ts` fails when the two differ.
 */
export const HEADER_LINKS = [
  { href: '/projects', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/writing', label: 'Writing' },
  { href: '/work-with-me', label: 'Contact' },
]

export const FOOTER_LINKS = [
  { href: 'https://github.com/bankerneel', label: 'GitHub' },
  { href: 'https://linkedin.com/in/neelbanker', label: 'LinkedIn' },
  { href: '/newsletter', label: 'The Architect’s Brief' },
  { href: '/resources', label: 'Free guides' },
  { href: '/about', label: 'About' },
  { href: '/resume', label: 'Resume' },
  { href: '/projects', label: 'Projects' },
  { href: '/writing', label: 'Writing' },
  { href: '/speaking', label: 'Speaking' },
  // On every page: <body id="top" tabIndex={-1}> takes the focus, so the next Tab starts at the first link again.
  { href: '#top', label: 'Go to top' },
]
