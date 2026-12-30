import SiteLayout from './(site)/layout'
import Lost, { metadata as missing } from './(site)/lost'
import { siteMetadata } from '@/lib/site-metadata'

export const metadata = { ...siteMetadata, ...missing, robots: { index: false }, title: missing.title+' | Neel Banker' }

export default function GlobalNotFound(){
  return <SiteLayout><Lost/></SiteLayout>
}
