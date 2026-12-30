import { OG_SIZE, poster } from '@/lib/og'

export const size = OG_SIZE
export const contentType = 'image/png'
export const runtime = 'nodejs'
export const alt = 'Neel Banker, technical architect'

export default function OGImage() {
  return poster('I build software that asks first.', 'Technical Architect at Hashirai')
}
