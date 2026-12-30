import { FOOTER_LINKS, HEADER_LINKS } from '@/lib/site-links'
import { ThemeButton } from '@/components/site/theme-button'

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="site-head">
      <a className="site-me" href="/">
        Neel Banker
      </a>
      <nav aria-label="Main">
        {HEADER_LINKS.map((link) => (
          <a key={link.href} href={link.href} aria-current={link.href === current ? 'page' : undefined}>
            {link.label}
          </a>
        ))}
      </nav>
      <ThemeButton />
    </header>
  )
}

export function SiteFooter({ current }: { current?: string }) {
  return (
    <footer>
      {FOOTER_LINKS.map((link) => (
        <a key={link.href} href={link.href} aria-current={link.href === current ? 'page' : undefined} {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
          {link.label}
        </a>
      ))}
    </footer>
  )
}
