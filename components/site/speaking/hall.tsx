import { TALKS } from '@/lib/talks'
import { sets } from './sets'

function Wings() {
  return <>
    <path fill="var(--curtain)" d="M0 0H175Q158 146 68 233Q109 290 130 354Q63 373 0 350Z"/>
    <path d="M36 0Q36 156 22 206M86 0Q82 132 43 212M131 0Q120 145 55 224M23 243L39 356M55 241L86 355" fill="none"/>
    <path fill="#ffda29" d="M0 208L72 226L66 246L0 231Z"/>
    <path fill="none" d="M68 233Q113 248 101 281" />
    <path fill="#ffda29" d="M100 272L87 303H112Z"/>
  </>
}

function Backdrop() {
  return <svg viewBox="0 0 960 600">
    <path fill="var(--wall)" d="M0 0H960V600H0Z"/>
    <path fill="var(--deck)" d="M0 309H960V600H0Z"/>
    {Array.from({length:17},(_,i)=><path key={i} strokeWidth="2" opacity=".35" d={`M${i*60} 309l${(i-8)*23} 110`}/>)}
    <path fill="var(--pit)" d="M0 390H960V600H0Z"/>
    <path fill="var(--curtain)" d="M0 384H960V425H0Z"/>
    {Array.from({length:24},(_,i)=><circle key={i} cx={20+40*i} cy="404" r="7" fill="#fff09c"/>)}
    <path fill="var(--runner)" d="M450 425H510L626 600H334Z"/>
    <path fill="none" stroke="#ffda29" d="M458 427L357 600M502 427L603 600"/>
    <g transform="scale(.65 1)"><Wings/></g><g transform="translate(960) scale(-.65 1)"><Wings/></g>
    <path fill="var(--rig)" d="M0 0H960V47H0Z"/>
    <path fill="none" d={Array.from({length:16},(_,i)=>`M${60*i} 47l30 -43l30 43`).join(' ')}/>
    <path fill="var(--rig)" d="M0 40H960V50H0Z"/>
  </svg>
}

function Audience({row}:{row:number}) {
  const size = [0.66,0.86,1.05][row]
  return <svg viewBox="0 0 960 600" className="sp-row">
    {[1,-1].map(side => <g key={side} transform={`translate(480 ${440+row*33}) scale(${side*size} ${size})`}>
      {Array.from({length:[7,5,4][row]},(_,i) =>
        <g key={i} transform={`translate(${90+row*8+i*91} ${i*1.5})`}>
          <g className={(i+row)%3===1?'sp-turn':''} style={{transformOrigin:'0px 38px'}}>
            <path fill="var(--seat-side)" d="M-37 80V14Q-37 -6 0 -6Q37 -6 37 14V80Z"/>
            <rect x="-35" y="-5" width="70" height="72" rx="15" fill="var(--seat)"/>
            <path fill="none" strokeWidth="2" d="M-27 43V14Q-27 3 -13 3H13Q27 3 27 14V43"/>
            <path fill="var(--rig)" d="M-44 79V38H-31V79ZM31 79V38H44V79Z"/>
            <rect x="-12" y="15" width="24" height="9" rx="3" fill="#ffe390" strokeWidth="2"/>
          </g>
        </g>)}
    </g>)}
  </svg>
}

// All layers share the same vanishing point. Only the foreground rows travel faster.
export function Hall() {
  return <div className="sp-hall" aria-hidden="true">
    <div className="sp-window">
      <div className="sp-world">
        <Backdrop/>
        {[...TALKS.map(t => t.poster), 'invite' as const].map((id,i) => {
          const Prop = sets[id]
          const x = id === 'invite' ? 480 : 192+i*192
          return <svg viewBox="0 0 960 600" key={id} data-scene={id}>
            <g transform={`translate(${x} 0)`}>
              <g className="sp-light">
                <path fill="var(--beam)" stroke="none" d="M-17 80H17L94 333H-94Z"/>
                <ellipse cx="0" cy="333" rx="94" ry="29" fill="var(--beam)" stroke="none"/>
                <path fill="var(--rig)" d="M-5 43H5V61H-5ZM-21 55H21V80H-21Z"/>
                <path fill="var(--tone)" d="M-20 72H20L30 87H-30Z"/>
                <path stroke="white" strokeWidth="2" d="M-12 61H-5M-12 66H-5"/>
              </g>
              <ellipse cx="0" cy="333" rx="88" ry="10" stroke="none" fill="#141632" opacity=".45"/>
              <g transform="translate(-92.4 187) scale(.84)" className="sp-prop"><Prop/></g>
            </g>
          </svg>
        })}
      </div>
      {[0,1,2].map(row=><Audience row={row} key={row}/>)}
    </div>
  </div>
}
