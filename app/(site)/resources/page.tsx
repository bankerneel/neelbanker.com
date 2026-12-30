import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { Cover, Illustration, Stationery } from '@/components/site/resources/art'
import { Reader } from '@/components/site/resources/reader'
import { Slip } from '@/components/site/resources/slip'
import { guides, library } from '@/lib/resources'
import '@/components/site/resources/books.css'

const { title, description } = library
export const metadata = {
  title, description, alternates: { canonical: '/resources' },
  twitter:{card:'summary_large_image' as const,title,description,images:['/opengraph-image']},
  openGraph: { title, description, url: '/resources', images: ['/opengraph-image'] },
}

export default function Resources() {
  const books = guides()
  const available = books.filter(book => !book.comingSoon).length
  return <>
    <a className="skip" href="#available">Skip to books</a>
    <SiteHeader current="/resources"/>
    <main className="bk">
      <div className="bk-intro">
        <h1 className="big">Resources<i/></h1>
        <p>{available === 0 ? library.writing : available === books.length ? library.intro : library.mixed}</p>
      </div>
      <div className="bk-desk" id="available" data-closed={!available || undefined}>
        <Stationery/>
        {books.map(({slug, title, vault, pages, comingSoon}, index) => comingSoon ?
          <article key={slug} id={slug} className={vault ? 'bk-vault' : 'bk-check'}>
            <div className="bk-book">
              <h2 className="dv-sr">{title}</h2>
              <Cover {...{title, vault, index}} stamp={library.pending}/>
            </div>
          </article> :
          <article key={slug} className={vault ? 'bk-vault' : 'bk-check'}>
            <a className="bk-book" href={'#'+slug} aria-label={'Open '+title}>
              <Cover {...{title, vault, index}}/>
            </a>
            <section id={slug} className="bk-reader" aria-label={title}>
              <div className="bk-bar">
                <button data-close>← Books</button>
                <span aria-live="polite"/>
                <button data-back aria-label="Previous page">←</button>
                <button data-next aria-label="Next page">→</button>
              </div>
              <h2 tabIndex={-1}>{title}</h2>
              {pages.map((source,i) => <div className="bk-page" key={i}>
                {vault && i === 0 && <Illustration vault/>}
                <MDXRemote source={source} options={{mdxOptions:{remarkPlugins:[remarkGfm]}}}
                  components={{h2: props => <h3 {...props}/>}}/>
              </div>)}
              <div className="bk-page"><Slip slug={slug}/></div>
              <button className="bk-corner" aria-label="Turn page"/>
            </section>
          </article>)}
        {available > 0 && <Reader/>}
      </div>
    </main>
    <SiteFooter current="/resources"/>
  </>
}
