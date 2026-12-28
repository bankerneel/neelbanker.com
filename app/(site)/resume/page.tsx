import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { Document } from '@/components/site/resume/document'
import { ResumeMount } from '@/components/site/resume/mount'
import { Printer } from '@/components/site/resume/printer'
import { FOOTER_LINKS } from '@/lib/site-links'
import { resume as r } from '@/lib/resume'
import '@/components/site/resume/resume.css'

const { title, description } = r
export const metadata = {
  title,
  description,
  alternates: { canonical: '/resume' },
  openGraph: { title, description, url: '/resume', images: ['/opengraph-image'] },
}

export default function Resume() {
  return (
    <>
      <SiteHeader current="/resume" />
      <main className="rs" data-zoom="page">
        <div className="rs-intro">
          <h1 className="big">
            {title}
            <i />
          </h1>
          <div>
            <p>{r.summary}</p>
            <div className="rs-links">
              <button className="btn rs-print">
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M6 8V2h12v6M6 18H2V8h20v10h-4M6 14h12v8H6zM17 11h2" />
                </svg>
                {r.print}
              </button>
              <a download href="/resume/neel-banker-resume.tex">
                {r.latex}
              </a>
            </div>
          </div>
        </div>
        <div className="rs-desk">
          <Printer />
          <div className="rs-output">
            <Document />
          </div>
        </div>
        <div className="rs-end">
          <div className="rs-links">
            <a href="/work-with-me#recruiters">{r.hiring}</a>
            <a href="/work-with-me#enquire">{r.write}</a>
          </div>
          <div className="rs-links">
            {['/about', '/projects', '/writing'].map((path) => (
              <a key={path} href={path}>
                {FOOTER_LINKS.find((l) => l.href === path)!.label}
              </a>
            ))}
          </div>
        </div>
        <ResumeMount />
      </main>
      <SiteFooter />
    </>
  )
}
