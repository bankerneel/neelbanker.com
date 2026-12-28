import type { CSSProperties } from 'react'
import { companies, destination, quarter, type Place } from '@/lib/city'
import { ObjectSign } from './objects'
import { facadeHeight, streetHeight } from './geometry'

export function House({ place:p }: {place:Place}) {
  return <a className="ct-house" id={p.slug} data-company={p.company} {...destination(p)}
    aria-label={p.name} style={{'--height':facadeHeight(p.floors)+'px'} as CSSProperties}>
    <span className="ct-lot">
      <span className="ct-front">
        {p.sign && <ObjectSign name={p.sign}/>}
        <b>{p.name.split('.').map((word,i)=>i?<span key={i}>.<wbr/>{word}</span>:word)}</b>
        <span className="ct-windows" aria-hidden="true">
          {Array.from({length:p.floors},(_,i)=><i key={i}/>)}
        </span>
        <span className="ct-door" aria-hidden="true">{p.number}</span>
      </span>
    </span>
    <span className="ct-note">{p.description}<strong>{companies[p.company]} {p.year}</strong></span>
  </a>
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
  return <div className="ct-frame" style={{'--block':streetHeight+'px'} as CSSProperties}>
    <div className="ct-sheet" aria-label="Project map" role="region">
      {streets.map(street=>{
        const row = places.filter(p=>p.street===street)
        const terrace = street===quarter
        const districts = terrace ? [row] : [row.filter(p=>p.company!=='personal'),row.filter(p=>p.company==='personal')]
        return <section key={street} className={'ct-street'+(terrace?' ct-quarter':'')} aria-label={street}>
          {districts.map((district,i)=><div key={i} className="ct-district">
            {!terrace && <strong aria-hidden="true">{i?'My own':'Tech Alchemy'}</strong>}
            {district.map(p=><House key={p.slug} place={p}/>)}
            {district.length===1 && <Park/>}
          </div>)}
          <h2>{street}</h2>
          {street===streets[0] && <aside aria-hidden="true"><i>N</i> Not to scale</aside>}
        </section>
      })}
    </div>
  </div>
}
