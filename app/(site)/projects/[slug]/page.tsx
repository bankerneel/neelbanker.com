import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { Building, projectTitle } from '@/components/site/city/building'
import { CityMount } from '@/components/site/city/mount'
import { city, stories } from '@/lib/city'
import { getProjectBySlug } from '@/lib/mdx'
import '@/components/site/city/city.css'
import '@/components/site/city/rooms.css'

type Props={params:Promise<{slug:string}>}
export const dynamicParams=false
export function generateStaticParams(){
  return stories.map(([,slug])=>({slug}))
}
export async function generateMetadata({params}:Props){
  const {slug}=await params
  const project=getProjectBySlug(slug)
  const place=city().find(p=>p.slug===slug)!
  const {name,description}=projectTitle(place,project.title)
  const title=name+' '+description
  return {title,description:project.excerpt,alternates:{canonical:place.href},
    openGraph:{title,description:project.excerpt,url:place.href,images:['/opengraph-image']}}
}
export default async function ProjectPage({params}:Props){
  const {slug}=await params
  return <>
    <SiteHeader current="/projects"/>
    {await Building(slug)}
    <SiteFooter/>
    <CityMount rooms/>
  </>
}
