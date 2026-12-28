import type { CSSProperties } from 'react'
import type { ArticleMeta } from '@/types/content'
import { scenes, fallback } from './scenes'
import { ink } from './scenes/art'

export function Lens({article}: {article: ArticleMeta}) {
  const {depths,art}=scenes[article.slug] ?? fallback
  const transforms=depths.map(({x,y,size})=>`scale(${600/size}) translate(${-x}px,${-y}px)`)
  return <span className="ln-lens" aria-hidden="true" data-topic={article.pillar}
    style={{'--ln-mid':transforms[1],'--ln-near':transforms[2]} as CSSProperties}>
    <svg viewBox="0 0 600 600" fill="none" stroke={ink} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round">
      <g className="ln-picture" data-depth={Object.values(depths[1]).join(',')}>
        <rect width="600" height="600" stroke="none" fill="var(--ln-ground)"/>
        {art}
      </g>
    </svg>
    <span className="ln-ring"/>
  </span>
}

export function Inline({text}:{text:string}){
  return text.split('`').map((s,i)=>i%2?<code key={i}>{s}</code>:s)
}
