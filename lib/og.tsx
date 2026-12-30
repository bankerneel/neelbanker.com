import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

export function poster(title: string, label: string) {
  const data = readFileSync(join(process.cwd(), 'public/site/fonts/HostS-800.ttf'))
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      width: '100%', height: '100%', background: '#fff', color: '#101116', padding: 60, fontFamily: 'Host' }}>
      <div style={{ display: 'flex', alignItems: 'center', fontSize: 38 }}>
        <div style={{ width: 32, height: 32, background: '#193fff', marginRight: 18 }}/>Neel Banker
      </div>
      <div style={{ fontSize: title.length > 60 ? 64 : 80, lineHeight: 1.04, letterSpacing: '-0.035em' }}>{title}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', background: '#ffda29', padding: '12px 22px', fontSize: 32 }}>{label}</div>
        <div style={{ display: 'flex' }}>
          {['#193fff', '#ff5436', '#71f3c0', '#f5b5ec'].map(color =>
            <div key={color} style={{ width: 66, height: 66, background: color, marginLeft: 10 }}/>)}
        </div>
      </div>
    </div>,
    { ...OG_SIZE, fonts: [{ name: 'Host', data, weight: 800 }] },
  )
}
