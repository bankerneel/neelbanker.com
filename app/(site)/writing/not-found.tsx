import { themeScript } from '@/lib/theme-script'
import { SiteHeader, SiteFooter } from '@/components/site/site-shell'

export default function MissingArticle(){
  return <>
    <script dangerouslySetInnerHTML={{__html:themeScript}}/>
    <SiteHeader current="/writing"/>
    <main className="s">
      <h1 className="big">Page not found<i/></h1>
      <a className="more" href="/writing">All writing</a>
    </main>
    <SiteFooter/>
  </>
}
