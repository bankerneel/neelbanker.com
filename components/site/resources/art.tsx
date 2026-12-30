const gold = 'var(--gold)', mint = 'var(--mint)', red = 'var(--red)', white = 'var(--paper)'
const black = 'var(--line)', lilac = 'var(--lilac)'

function Vault() {
  return <>
    <g transform="rotate(-7 145 114)">
      <path fill={black} d="M58 176v19h26v-19m86 0v19h26v-19"/>
      <rect x="65" y="37" width="159" height="146" rx="14" fill={lilac}/>
      <rect x="40" y="37" width="159" height="146" rx="14" fill={white}/>
      <rect x="53" y="50" width="133" height="120" rx="8" fill={lilac}/>
      {[68,129].map(y=><rect key={y} x="46" y={y} width="14" height="24" rx="3" fill={red}/>)}
      <circle cx="124" cy="112" r="44" fill={black}/>
      <circle cx="119" cy="108" r="44" fill={gold}/>
      <circle cx="119" cy="108" r="32" strokeDasharray="3 7" strokeWidth="8"/>
      <circle cx="119" cy="108" r="23" fill={white}/>
      <path fill={black} d="M116 109a7 7 0 1 1 6 0l3 11h-12z"/>
      <path d="M212 60v48m0 9v9"/>
    </g>
    <g transform="rotate(34 237 111)">
      <path d="M230 100v98h28v-13h-12v-13h9v-14h-9v-58z" fill={red}/>
      <circle cx="238" cy="99" r="24" fill={red}/>
      <path d="M229 93h18"/>
    </g>
    <g transform="rotate(-27 256 130)">
      <path fill={gold} d="M248 136v72h28v-13h-12v-12h9v-14h-9v-33a26 26 0 1 0-16 0z"/>
      <circle cx="256" cy="105" r="8" fill={white}/>
    </g>
    <path d="M202 71a32 32 0 1 1 57 34" strokeWidth="10"/>
    <path d="M202 71a32 32 0 1 1 57 34" stroke={white} strokeWidth="4"/>
  </>
}

function Contract() {
  return <>
    <g transform="rotate(9 144 112)">
      <rect x="68" y="22" width="144" height="184" rx="6" fill={red}/>
      <path fill={white} d="M80 34h120v160H80z"/>
      <path fill={lilac} d="M110 45V16h18a12 12 0 0 1 24 0h18v29z"/>
      <path d="M130 32h20"/>
      {[64,104,144].map(y=><g key={y} transform={`translate(94 ${y})`}>
        <rect width="21" height="21" fill={mint}/>
        <path d="m3 6 8 8L28 -6M36 3h45M36 15h29"/>
      </g>)}
    </g>
    <g transform="rotate(-39 217 116)">
      <rect x="208" y="149" width="18" height="40" fill={white}/>
      <rect x="202" y="174" width="30" height="55" rx="10" fill={lilac}/>
      <path d="M211 187v22" stroke={white}/>
      <circle cx="217" cy="116" r="54" fill={mint}/>
      <circle cx="217" cy="116" r="42" fill={white}/>
      <path strokeWidth="5" d="M187 108q5-16 22-21"/>
      <path transform="rotate(45 217 116)" fill={mint} d="m189 117 9-9 13 13 25-28 10 9-35 39z"/>
    </g>
  </>
}

export function Illustration({vault}:{vault:boolean}) {
  return <svg aria-hidden="true" viewBox="0 0 340 226" fill="none" stroke={black} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    {vault ? <Vault/> : <Contract/>}
    <path fill={white} d="M27 22q0 18 15 18-15 0-15 18 0-18-15-18 15 0 15-18ZM295 44q0 22 19 22-19 0-19 22 0-22-19-22 19 0 19-22Z"/>
    <path stroke="var(--binding)" d="M29 128H13m18 13-11 7M278 30l9-13M265 28V17"/>
  </svg>
}

export function Cover({title,vault,index,stamp}:{title:string;vault:boolean;index:number;stamp?:string}) {
  return <span className="bk-face" aria-hidden={stamp ? undefined : true}>
    <span className="bk-spine" aria-hidden="true"><b>NB</b><span>{vault?'Custody':'Security'}</span>0{index+1}</span>
    <strong aria-hidden="true">{title}</strong>
    <Illustration vault={vault}/>
    <span className="bk-credit">Neel Banker {stamp ? <b>{stamp}</b> : <span>↗</span>}</span>
  </span>
}

export function Stationery() {
  return <div className="bk-tools" aria-hidden="true">
    <svg viewBox="0 0 36 320" stroke={black} strokeWidth="3" fill={gold} strokeLinejoin="round">
      <rect x="3" y="2" width="30" height="65" rx="8" fill={red}/>
      <path d="M3 40h30v222l-15 55L3 262Z" fill={white}/>
      <path d="M3 40h30v222l-8-6-7 6-7-6-8 6z"/>
      <path d="M11 40v216M25 40v216M3 32h30M3 49h30"/>
      <path d="M13 300h10l-5 17z" fill={black}/>
    </svg>
    {[0,1].map(i=><svg key={i} viewBox="0 0 44 100" fill="none" strokeLinecap="round">
      {[black,i?red:lilac].map((color,j)=><path key={j} d="M39 68V23a17 17 0 0 0-34 0v59a12 12 0 0 0 24 0V27a7 7 0 0 0-14 0v41" stroke={color} strokeWidth={j?4:8}/>)}
    </svg>)}
  </div>
}
