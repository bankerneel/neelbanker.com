import type { CSSProperties } from 'react'
import { companies, destination, quarter, type Place } from '@/lib/city'
import { bandOf, dashes, districtShares, drawing, ground, lane, laneTop, road, sheetWidth, stand } from './geometry'
import { HouseDrawing } from './house'

export function House({ place:p, here=false, spot }: {place:Place;here?:boolean;spot?:{x:number;up:number}}) {
  const d=drawing(p)
  const Tag=here?'div':'a'
  return <Tag className="ct-house" id={p.slug} data-company={p.company} {...(here?{'aria-current':'page' as const}:destination(p))}
    aria-label={here?undefined:p.name}
    style={{'--w':d.box.w,...(spot && {'--x':+(spot.x-(d.w+d.depth)/2+d.box.x).toFixed(1),'--up':spot.up-3})} as CSSProperties}>
    <span className="ct-lot">
      <svg className="ct-plot" viewBox={`0 0 ${d.box.w} 24`} aria-hidden="true"><path d={`M4 21L${d.depth+4} 3H${d.box.w-3}L${d.w+3} 21Z`}/></svg>
      <span className="ct-front"><HouseDrawing place={p}/></span>
    </span>
    <span className="ct-note">{here && <em>You are here</em>}{p.description}<strong>{[companies[p.company],p.year].filter(Boolean).join(', ')}</strong></span>
  </Tag>
}

type Section=ReturnType<typeof ground>[number]
function Ground({section:s,districts,labels}:{section:Section;districts:string[];labels:{x:number;width:number}[]}){
  const shape=(...points:[number,number][])=>'M'+points.map(([share,y])=>`${s.at(share,y).toFixed(1)} ${y}`).join('L')+'Z'
  const middle=s.band+road/2
  const right=(y:number)=>s.at(1,y)
  const car=s.street in vehicles?{x:s.at(s.street==='2026'?.855:.5,middle),width:s.street==='2026'?104:70}:undefined
  const taken=[...labels,...(car?[car]:[])].map(({x,width})=>[x-4,x+width+4] as [number,number])
  return <svg className="ct-ground" viewBox={`0 0 ${sheetWidth} ${s.height}`} aria-hidden="true">
    <path className="ct-under" d={`M${right(0)} ${s.first?10:0}L${right(0)+9} ${s.first?10:0}L${right(s.height)+9} ${s.height+(s.last?9:0)}${s.last?`H${s.at(0,s.height)+9}V${s.height}`:''}H${right(s.height)}Z`}/>
    <path className="ct-road" d={shape([0,0],[1,0],[1,s.height],[0,s.height])}/>
    {districtShares(s.street,districts.length).map(([from,to],i)=><path key={i} className="ct-plotland" data-plot={districts[i]} d={shape([from,1],[to,1],[to,s.band],[from,s.band])}/>)}
    {s.street===quarter && <path className="ct-road ct-lane" d={shape([.163,laneTop],[1,laneTop],[1,laneTop+lane],[.163,laneTop+lane])}/>}
    <path className="ct-dashes" d={dashes(s.at(.01,middle),s.at(.99,middle),taken).map(([x,long])=>`M${x.toFixed(1)} ${middle}h${long}`).join('')}/>
    <path className="ct-edge" d={`M${s.at(0,0)} 0L${s.at(0,s.height)} ${s.height}M${right(0)} 0L${right(s.height)} ${s.height}${s.first?`M${s.at(0,0)} 0H${right(0)}`:''}${s.last?`M${s.at(0,s.height)} ${s.height}H${right(s.height)}`:''}`}/>
    {car && <g transform={`translate(${car.x} ${s.band+5})`}>{vehicles[s.street]}</g>}
    {s.street==='2024' && <g transform={`translate(${s.at(.835,s.band-13)} ${s.band-13})`}><Park/></g>}
  </svg>
}

// Traffic keeps to the road and stands on its wheels.
const vehicles:Record<string,React.ReactNode>={
  '2026':<g className="ct-traffic">
    <rect x="0" y="0" width="104" height="30" rx="7" fill="#ff7a5c"/>
    <path fill="#fff" d="M8 6H70V18H8ZM80 6H98V29H80ZM24 6V18M39 6V18M55 6V18"/>
    <circle cx="20" cy="30" r="6.5"/><circle cx="68" cy="30" r="6.5"/>
  </g>,
  '2025':<g className="ct-traffic">
    <path fill="#70f1bf" d="M0 4H46V30H0Z"/><path fill="#ffda29" d="M46 11H61L70 21V30H46Z"/><path fill="#fff" d="M51 15H59L64 21H51Z"/>
    <circle cx="14" cy="30" r="6.5"/><circle cx="56" cy="30" r="6.5"/>
  </g>,
  '2024':<g className="ct-traffic ct-bike"><circle cx="12" cy="25" r="10"/><circle cx="58" cy="25" r="10"/>
    <path d="M12 25L25 9 34 25H12M34 25L50 9H25M58 25L47 5H55M20 7H30"/></g>,
}

function Park() {
  return <g className="ct-park">
    {[[0,0],[48,-9],[96,0],[142,-9]].map(([x,y],i)=><g key={x} transform={`translate(${x} ${y})`}>
      <path className="ct-trunk" d={`M0 0V-40M0 -16L${i%2?9:-9} -27`}/><circle cy="-54" r={i%2?22:26}/>
    </g>)}
    <path className="ct-bench" d="M106 -14H140M106 -7H140M111 -7V0M135 -7V0"/>
  </g>
}

export function CityMap({places}:{places:Place[]}) {
  const sections=ground([...new Set(places.map(p=>p.street))])
  return <>
    <script suppressHydrationWarning dangerouslySetInnerHTML={{__html:`{
      const marker=document.currentScript
      if(marker && !location.hash && matchMedia('(prefers-reduced-motion:no-preference)').matches){
        marker.dataset.fold=''
        setTimeout(()=>delete marker.dataset.fold,3500)
      }
    }`}}/>
    <div className="ct-frame">
    <div className="ct-sheet" aria-label="Project map" role="region">
      {sections.map(section=>{
        const {street}=section
        const row=places.filter(p=>p.street===street)
        const terrace=street===quarter
        const districts=[...new Set(row.map(p=>p.company))]
        const shares=districtShares(street,districts.length)
        const line=bandOf(street)+road/2
        const heading={x:section.at(.02,line),width:street.length*14}
        const names=terrace?[]:districts.map((company,i)=>({
          x:section.at(street==='2026'?[.105,.35,.74][i]:street==='2025'?[.15,.675,.853][i]:shares[i][0]+.15,line),width:companies[company].length*14,
        }))
        return <section key={street} className={'ct-street'+(terrace?' ct-quarter':'')} aria-label={street} style={{'--h':section.height} as CSSProperties}>
          <Ground section={section} districts={districts} labels={[heading,...names]}/>
          {districts.map((company,i)=><div key={company} className="ct-district" data-plot={company}>
            {!terrace && <strong aria-hidden="true" style={{'--x':names[i].x} as CSSProperties}>{companies[company]}</strong>}
            {row.filter(p=>p.company===company).map(p=><House key={p.slug} place={p} spot={stand(places,p,section.at)}/>)}
          </div>)}
          <h2 style={{'--x':heading.x} as CSSProperties}>{street}</h2>
        </section>
      })}
    </div>
  </div></>
}
