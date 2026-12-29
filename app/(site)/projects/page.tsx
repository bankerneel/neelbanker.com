import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { CityMap } from '@/components/site/city/map'
import { FindBar } from '@/components/site/city/find-bar'
import { IndexList } from '@/components/site/city/index-list'
import { CityMount } from '@/components/site/city/mount'
import { city } from '@/lib/city'
import '@/components/site/city/city.css'

const description = 'Each building is a project. Go inside and ride the lift down: the problem, how I built it, what came out of it and what I learned.'
export const metadata = {
  title:'Projects', description, alternates:{canonical:'/projects'},
  twitter:{card:'summary_large_image' as const,title:'Projects',description,images:['/opengraph-image']},
  openGraph:{title:'Projects',description,url:'/projects',images:['/opengraph-image']},
}

export default function Projects() {
  const places = city()
  return <>
    <a className="skip" href="#index">Skip to the index</a>
    <SiteHeader current="/projects"/>
    <main className="ct-city">
      <div className="ct-intro">
        <h1 className="big">Projects<i/></h1>
        <p>{description}</p>
        <small>Tech Alchemy names are codenames, because that is client work.</small>
      </div>
      <FindBar/>
      <CityMap places={places}/>
      <IndexList places={places}/>
      <CityMount/>
    </main>
    <SiteFooter current="/projects"/>
  </>
}
