import SiteLayout from './(site)/layout'
import Lost, { metadata as missing } from './(site)/lost'
import { siteMetadata } from '@/lib/site-metadata'

export const metadata = { ...siteMetadata, title: missing.title+' | Neel Banker' }

export default function GlobalNotFound(){
  return <SiteLayout><Lost/></SiteLayout>
}
