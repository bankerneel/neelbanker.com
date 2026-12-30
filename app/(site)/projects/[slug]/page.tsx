import { notFound } from 'next/navigation'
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
  const place=city().find(p=>p.slug===slug && p.href==='/projects/'+slug)
  if(!place) notFound()
  const project=getProjectBySlug(slug)
  const {name,description}=projectTitle(place,project.title)
  const title=name+': '+description
  return {title,description:project.excerpt,alternates:{canonical:place.href},
    twitter:{card:'summary_large_image' as const,title,description:project.excerpt,images:['/opengraph-image']},
    openGraph:{title,description:project.excerpt,url:place.href,images:['/opengraph-image']}}
}
export default async function ProjectPage({params}:Props){
  const {slug}=await params
  return <>
    <a className="skip" href="#content">Skip to content</a>
    <SiteHeader current="/projects"/>
    {await Building(slug)}
    <SiteFooter/>
    <CityMount rooms/>
  </>
}
