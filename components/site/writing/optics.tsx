import type { ArticleMeta } from '@/types/content'
import { reading } from '@/lib/writing-zooms'
import { Lens } from './lens'

export function Loupe({articles}:{articles:ArticleMeta[]}){
  const run=articles.map(a=>reading(a).sentence).join('  ').replaceAll('`','')
  return <svg className="ln-loupe" aria-hidden="true" viewBox="0 0 345 102">
    <defs>
      <clipPath id="ln-glass"><circle r="46"/></clipPath>
      <clipPath id="ln-letters">
        <text transform="translate(-482.6 -108.7)" fontSize="164.7" y="141.6" letterSpacing="-3.62" fontFamily="HostS" fontWeight="800">Writing</text>
      </clipPath>
    </defs>
    <g className="ln-hand" transform="translate(300 66) scale(.85)" stroke="var(--ln-rim)" strokeWidth="5">
      <g transform="translate(4 5)" fill="var(--ln-rim)">
        <circle r="49"/><path d="M35-28L84-57" strokeWidth="19" strokeLinecap="round"/>
      </g>
      <path d="M38-30L84-57" strokeWidth="21" strokeLinecap="round"/>
      <path d="M38-30L84-57" stroke="var(--ln-yellow)" strokeWidth="12" strokeLinecap="round"/>
      <circle r="49" fill="var(--ln-ground)"/>
      <g stroke="none" clipPath="url(#ln-glass)">
        <g clipPath="url(#ln-letters)">
          <rect x="-50" y="-50" width="100" height="100" fill="var(--ink)"/>
          {Array.from({length:22},(_,i)=><text key={i} x="-51" y={-46+i*4.6} fontFamily="HostS" fontWeight="700" fontSize="4.1"
            letterSpacing="0" textLength="102" lengthAdjust="spacingAndGlyphs" fill="var(--bg)">{run.slice(i*50,i*50+50)}</text>)}
        </g>
      </g>
      <path d="M-38-10Q-34-30-15-36" stroke="var(--ln-yellow)" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </g>
  </svg>
}

const lists=[
  {title:'L2 operations, wallet flows and smart contract risk',items:[
    'l2-chains-after-deployment','fireblocks-wallet-production-lessons','why-i-audit-contracts-first','designing-staking-contracts-that-wont-get-exploited',
  ]},
  {title:'Private chains and regulated systems',items:[
    'cross-chain-credential-verification','data-sovereignty-blockchain-government','erc-4337-wallet-architecture',
  ]},
]
export function Benches({articles}:{articles:ArticleMeta[]}){
  return <section className="ln-benches">
    <h2>Read these in order</h2>
    {lists.map(({title,items})=><div key={title}>
      <h3>{title}</h3>
      <ol>{items.map((slug,i)=>{
        const article=articles.find(a=>a.slug===slug)
        return article && <li key={slug} data-topic={article.pillar}><a href={'/writing/'+slug}>
          <span className="ln-stand"><Lens article={article}/><b>{i+1}</b></span>
          <span>{article.title}</span>
        </a></li>
      })}</ol>
    </div>)}
  </section>
}
