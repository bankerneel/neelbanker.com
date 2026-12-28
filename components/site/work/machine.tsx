import { Telephone, Desk } from './props'
import { machine } from '@/lib/work'
import { camera, plate, pose } from './pose'

function Circuit({index}:{index:number}) {
  return <svg viewBox="0 0 240 138" fill="none" stroke="currentColor" strokeWidth="3">
    {[[10,10],[230,10],[10,128],[230,128]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="4"/>)}
    <path d="M8 39H26L49 62H86M8 100H30L52 78H94M154 60H194L218 36H233M156 76H199L215 92H234"/>
    {[<g key="screen">
      <rect x="52" y="15" width="136" height="106" rx="6" fill="white"/>
      <path d="M52 38H188M61 26H66M71 26H76M81 26H86M101 55L80 78L101 99M139 55L160 78L139 99M127 50L112 106" strokeWidth="7"/>
    </g>,
    <g key="phones">{[64,128].map(x=><g key={x}><rect x={x} y="12" width="50" height="112" rx="10" fill="white"/><path d={`M${x} 32h50m-50 65h50`}/><circle cx={x+25} cy="110" r="5"/></g>)}</g>,
    <g key="servers">{[16,53,90].map(y=><g key={y}><rect x="54" y={y} width="132" height="30" fill="white"/><path d={`M68 ${y+15}h8m8 0h8m40 0h40`} strokeWidth="7"/></g>)}</g>,
    <g key="network">{[26,69,112].map(y=><g key={y}><path d={`M64 ${y}L120 36L176 ${y}L120 102Z`}/><circle cx="64" cy={y} r="10" fill="white"/><circle cx="176" cy={y} r="10" fill="white"/></g>)}<circle cx="120" cy="36" r="14" fill="white"/><circle cx="120" cy="102" r="14" fill="white"/></g>,
    <g key="chain" strokeWidth="6">{[18,96,174].map(x=><rect key={x} x={x} y="43" width="48" height="52" rx="8" fill="white"/>)}<path d="M48 69H114M126 69H192"/></g>,
    <path key="loop" d="M120 69C35 -42 35 180 120 69S205 -42 120 69Z" strokeWidth="12"/>][index]}
    {index===4 && <circle className="wk-beam" cx="40" cy="69" r="39" fill="#ffeb78" fillOpacity=".72" stroke="white" strokeWidth="5"/>}
  </svg>
}

function Drive() {
  return <svg viewBox="0 0 138 28" stroke="currentColor" strokeWidth="3">
    <rect x="12" y="3" width="114" height="22" rx="11" fill="#333845"/>
    <path className="wk-belt" d="M31 5H107" stroke="#fff" strokeDasharray="7 5"/>
    {[24,114].map(x=><g key={x} className="wk-wheel">
      <circle cx={x} cy="14" r="10" fill="var(--wk-yellow)"/>
      <path d={`M${x-8} 14h16m-8 -8v16`}/>
    </g>)}
  </svg>
}

function Review() {
  return <svg viewBox="0 0 600 440" stroke="currentColor" strokeWidth="3" fill="none">
    {[[408,124,478,94],[169,224,59,194],[406,314,510,354]].map(([x,y,a,b],i)=>
      <g key={i}>
        <path d={`M${x} ${y}H${(x+a)/2}L${a} ${b}`} stroke="white" strokeWidth="7"/>
        <path d={`M${x} ${y}H${(x+a)/2}L${a} ${b}`}/>
        <circle cx={x} cy={y} r="6" fill="currentColor"/>
        <rect x={a-24} y={b-23} width={i?48:134} height="46" fill={i?'white':'var(--wk-yellow)'}/>
        <text x={a} y={b+9} fill="currentColor" stroke="none" fontSize="26" fontWeight="800" textAnchor="middle">{i+1}</text>
        {!i && <text x={a+20} y={b+7} fill="currentColor" stroke="none" fontSize="22" fontWeight="700">{machine.first}</text>}
      </g>)}
  </svg>
}

export function Machine() {
  const start = pose(0)
  return <div className="wk-art" aria-hidden="true">
    <div className="wk-model">
      <div className="wk-camera" style={{transform:camera(start)}}>
        <div className="wk-table"/>
        {machine.layers.map((name,i)=><div key={name} className="wk-plate" style={{transform:plate(start.plates[i])}}>
          <div className="wk-lid"><Circuit index={i}/></div>
          <div className="wk-side"><Drive/></div>
          <div className="wk-front"><b>{name}</b><i/><i/><i/></div>
          <div className="wk-base"/>
        </div>)}
      </div>
      <div className="wk-scene"><Telephone/></div>
      <div className="wk-scene wk-checks">
        {machine.checks.map((check,i)=><b key={check} style={{animationDelay:i*.13+'s'}}>
          <i>{i===2?'!':'✓'}</i>{check}
        </b>)}
      </div>
      <div className="wk-scene"><Review/></div>
      <div className="wk-scene"><Desk/></div>
    </div>
  </div>
}
