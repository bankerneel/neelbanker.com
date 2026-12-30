import type { Metadata } from 'next'
import { AceStage } from '@/components/site/ace/ace-stage'
import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { Facts } from '@/components/site/table/facts'
import { Move } from '@/components/site/table/move'
import { TableMount } from '@/components/site/table/mount'
import { AWARDS, EDUCATION } from '@/lib/about'
import '@/components/site/table/table.css'

const description =
  'I’m a technical architect in Ahmedabad. I work across frontend, backend, mobile, DevOps, AI and blockchain and have led more than 50 engineers.'

export const metadata: Metadata = {
  title: 'About',
  description,
  alternates: { canonical: '/about' },
  twitter:{card:'summary_large_image' as const,title:'About',description,images:['/opengraph-image']},
  openGraph: { title: 'About Neel Banker, technical architect', description, url: '/about', type: 'profile', images: ['/opengraph-image'] },
}

const person = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: {
    '@type': 'Person',
    name: 'Neel Banker',
    jobTitle: 'Technical Architect',
    worksFor: { '@type': 'Organization', name: 'Hashirai', url: 'https://hashirai.com' },
    address: { '@type': 'PostalAddress', addressLocality: 'Ahmedabad', addressCountry: 'IN' },
    award: AWARDS.map((award) => [award.name, award.from, award.year].filter(Boolean).join(', ')),
    alumniOf: EDUCATION.map((item) => ({ '@type': 'CollegeOrUniversity', name: item.school.split(',')[0] })),
    sameAs: ['https://github.com/bankerneel', 'https://linkedin.com/in/neelbanker'],
    url: 'https://neelbanker.com/about',
  },
}

export default function AboutPage() {
  return (
    <>
      <a className="skip" href="#facts">
        Skip to the facts
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <main>
        {/* The card: four sides of ordinary text. The client part pins them and turns the card between them. */}
        <AceStage header={<SiteHeader current="/about" />} />

        <Facts now={new Date().toISOString().slice(0, 7)} />
        <Move />
        <TableMount />
      </main>
      <SiteFooter current="/about" />
    </>
  )
}
