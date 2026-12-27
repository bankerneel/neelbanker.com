import type { Metadata } from 'next'

/** Shared by both root layouts, so titles, icons and social tags change in one place. */
export const siteMetadata: Metadata = {
  metadataBase: new URL('https://neelbanker.com'),
  title: { default: 'Neel Banker, technical architect', template: '%s | Neel Banker' },
  description:
    'Neel Banker is a technical architect in Ahmedabad, India, currently at Hashirai. He writes about AI, blockchain and engineering leadership.',
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://neelbanker.com',
    siteName: 'Neel Banker',
    // app/opengraph-image.tsx sits above both root layouts, so it has to be named here.
    images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
}
