import type { CSSProperties } from 'react'
import { companies, destination, quarter, type Place } from '@/lib/city'
import { ObjectSign } from './objects'
import { plane, streetHeight } from './geometry'

export function House({ place:p, here=false }: {place:Place;here?:boolean}) {
  const box=plane(p)
  const shape=p.company==='hashirai'?'site':p.sign?p.kinds[0]:['gable','flat','steps'][p.number%3]
  const Tag=here?'div':'a'
  return <Tag className="ct-house" id={p.slug} data-company={p.company} {...(here?{'aria-current':'page' as const}:destination(p))}
    aria-label={here?undefined:p.name}>
    <span className="ct-lot">
      <span className="ct-front" data-shape={shape} style={{
        '--wall-height':box.wall+'px','--roof':box.roof+'px','--sign':box.sign+'px','--side':box.side+'px',
      } as CSSProperties}>
        {p.sign && <ObjectSign name={p.sign}/>}
        <span className="ct-roof" aria-hidden="true"/>
        <span className="ct-wall">
          <b>{p.name.split('.').map((word,i)=>i?<span key={i}>.<wbr/>{word}</span>:word)}</b>
          <span className="ct-windows" aria-hidden="true">
            {Array.from({length:p.floors},(_,i)=><i key={i}/>)}
          </span>
          <span className="ct-door" aria-hidden="true">{p.number}</span>
        </span>
      </span>
    </span>
    <span className="ct-note">{here && <em>You are here</em>}{p.description}<strong>{[companies[p.company],p.year].filter(Boolean).join(', ')}</strong></span>
  </Tag>
}

function StreetLife({street}:{street:string}){
  return <svg className="ct-life" aria-hidden="true" viewBox="0 0 160 48" stroke="#101116" strokeWidth="3" fill="none">
    {street==='2026'?<>
      <rect x="7" y="5" width="110" height="31" rx="7" fill="#ff7a5c"/>
      <path fill="white" d="M15 11H80V24H15ZM89 11H110V34H89ZM31 11V24M47 11V24M63 11V24"/>
      <circle cx="26" cy="37" r="7" fill="#101116"/><circle cx="76" cy="37" r="7" fill="#101116"/>
    </>:street==='2025'?<>
      <path fill="#ffda29" d="M15 11H92V24H15ZM12 29H95V36H12ZM24 36V45M83 36V45"/>
      <path stroke="currentColor" d="M112 6H138V42H112ZM112 24H138M125 6V42"/>
    </>:<>
      <g stroke="currentColor"><circle cx="23" cy="31" r="13"/><circle cx="83" cy="31" r="13"/>
      <path d="M23 31L41 12 52 31H23M52 31L73 12H41M83 31L68 4H80M32 10H47"/></g>
    </>}
    <path stroke="currentColor" d="M149 43V12M140 43H158"/><circle cx="149" cy="10" r="8" fill="#ffda29"/>
  </svg>
}

function Park() {
  return <svg className="ct-park" aria-hidden="true" viewBox="0 0 240 130" fill="none" stroke="currentColor" strokeWidth="3">
    <path strokeDasharray="6 6" d="M0 115H90Q120 115 120 85V0"/>
    {[35,81,157,207].map((x,i)=><g key={x} transform={`translate(${x} ${24+i%2*42})`}>
      <circle r="21" fill="#70f1bf" stroke="#101116"/><path stroke="#101116" d="M0 -12V30M-10 -2L0 7 10 -2"/>
    </g>)}
    <path fill="currentColor" d="M157 116V108H184V116H211V108H233V116Z"/>
  </svg>
}

export function CityMap({places}:{places:Place[]}) {
  const streets = [...new Set(places.map(p=>p.street))]
  return <>
    <script suppressHydrationWarning dangerouslySetInnerHTML={{__html:`{
      const marker=document.currentScript
      if(marker && !location.hash && matchMedia('(prefers-reduced-motion:no-preference)').matches){
        marker.dataset.fold=''
        setTimeout(()=>delete marker.dataset.fold,3500)
      }
    }`}}/>
    <div className="ct-frame" style={{'--block':streetHeight+'px'} as CSSProperties}>
    <div className="ct-sheet" aria-label="Project map" role="region">
      {streets.map(street=>{
        const row = places.filter(p=>p.street===street)
        const terrace = street===quarter
        const districts = [...new Set(row.map(p=>p.company))].map(company=>row.filter(p=>p.company===company))
        return <section key={street} className={'ct-street'+(terrace?' ct-quarter':districts.length===3?' ct-near':'')} aria-label={street}>
          {districts.map((district,i)=><div key={i} className="ct-district" data-plot={district[0].company}>
            {!terrace && <strong aria-hidden="true">{companies[district[0].company]}</strong>}
            {district.map(p=><House key={p.slug} place={p}/>)}
            {district.length===1 && district[0].company==='personal' && <Park/>}
          </div>)}
          <h2>{street}</h2>
          {!terrace && <StreetLife street={street}/>}
          {street===streets[0] && <aside aria-hidden="true"><i>N</i> Not to scale</aside>}
        </section>
      })}
    </div>
  </div></>
}
