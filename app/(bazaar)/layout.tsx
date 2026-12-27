import type { Metadata } from 'next'
import Script from 'next/script'
import { Archivo, Caveat } from 'next/font/google'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Nav } from '@/components/nav'
import { Footer } from '@/components/footer'
import { siteMetadata } from '@/lib/site-metadata'
import { themeScript } from '@/lib/theme-script'
import './globals.css'
import './motion.css'

// Archivo is variable: one file (35 KB) covers every weight.
const archivo = Archivo({
  variable: '--font-archivo',
  subsets: ['latin'],
})

// Caveat is only used for short handwritten accents, so load one static
// weight — the variable file is 75 KB.
const caveat = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
  weight: ['500'],
})

export const metadata: Metadata = siteMetadata

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${caveat.variable}`} suppressHydrationWarning>
      <body className="min-h-screen font-sans text-dm-ink antialiased" suppressHydrationWarning>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <Nav />
        <main className="overflow-x-clip">{children}</main>
        <Footer />
        {/* Vercel's script endpoint only exists on Vercel. Skipping it in
            local and preview builds avoids console errors and failed fetches. */}
        {process.env.VERCEL === '1' ? <SpeedInsights /> : null}
      </body>
    </html>
  )
}
