import type { Metadata } from 'next'
import Script from 'next/script'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { siteMetadata } from '@/lib/site-metadata'
import { themeScript } from '@/lib/theme-script'
import '@/public/site/site.css'

// Root layout of the new design. Pages that still use Dream Bazaar live in app/(bazaar)/ with their own root layout,
// so neither stylesheet can reach the other. Moving a page over = moving its folder here.

export const metadata: Metadata = siteMetadata

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body id="top" tabIndex={-1}>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
        {children}
        {process.env.VERCEL === '1' ? <SpeedInsights /> : null}
      </body>
    </html>
  )
}
