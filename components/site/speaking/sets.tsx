function Spark({x,y}:{x:number,y:number}) {
  return <path transform={`translate(${x} ${y})`} className="sp-spark" fill="#fff6a1" strokeWidth="2"
    d="M0 -14Q1 -2 11 0Q1 2 0 14Q-2 2 -11 0Q-1 -2 0 -14Z"/>
}

function Pan() {
  return <>
    <path fill="#cf7620" d="M10 113L48 158Q110 192 172 158L210 113Z"/>
    <path fill="#ffdd45" d="M41 133L63 164L83 169L69 137M168 136L150 166L132 170L144 138"/>
    <ellipse cx="110" cy="111" rx="101" ry="32" fill="#ffdf45"/>
    <ellipse cx="110" cy="111" rx="87" ry="23" fill="#94401e"/>
    <g className="sp-frames">
      {[-27,27,0].map(angle => <g key={angle} transform={`rotate(${angle} 110 137) translate(0 ${angle?6:0})`}>
        <rect x="74" y="11" width="77" height="93" fill="#bc651b"/>
        <rect x="70" y="8" width="76" height="92" fill="#ffda29"/>
        <path d="M79 18H137V90H79Z" fill={angle<0?'#ff9274':angle?'#b298ff':'#74defb'}/>
        <circle cx="117" cy="39" r="12" fill="#fff2a4" strokeWidth="2"/>
        <path fill="#37cb99" d="M79 65L97 44L122 78L137 60V90H79Z"/>
        <path fill="#fff" d="M88 54L97 44L108 59L97 55Z" strokeWidth="2"/>
      </g>)}
    </g>
    {[0,1,2,3,4,5].map(i => <path key={i} transform={`translate(${43+i*25} ${i%2?111:106})`}
      fill={i%2?'#ffb027':'#ffed65'} d="M0 11L6 -1L18 -5L28 6L22 17L5 16Z"/>)}
    <Spark x={23} y={58}/><Spark x={170} y={21}/>
  </>
}

function Ledger() {
  return <>
    <g className="sp-blocks">
      {[0,1,2].map(i => <g key={i} transform={`translate(${10+i*74} ${i===1?6:25})`}>
        <path fill={['#72ebc2','#ffdc47','#ff8972'][i]} d="M0 15L26 1L52 15V46L26 60L0 46Z"/>
        <path fill="#fff8" d="M0 15L26 1L52 15L26 29Z"/>
        <path fill="#10111633" d="M26 29L52 15V46L26 60Z"/>
        {i!==2 && <rect x="41" y="23" width="44" height="11" rx="5" transform={`rotate(${i?15:-15} 59 28)`} fill="white"/>}
      </g>)}
    </g>
    <path fill="#19876d" d="M24 90L107 96L196 90L208 164L127 168Q110 182 93 168L12 164Z"/>
    {[1,-1].map(side => <g key={side} transform={side===1?'':'translate(220) scale(-1 1)'}>
      <path fill="#ffd787" d="M28 87L110 99V164Q90 155 19 157Z"/>
      <path fill="#fff8db" d="M29 81Q88 74 110 89V159Q90 148 20 150Z"/>
      <path fill="none" strokeWidth="2" d="M39 94H92M34 105H99M32 116H99M31 127H99M29 138H99M73 102V143M86 102V143"/>
    </g>)}
    <path fill="#ffb129" d="M150 121L186 64L199 72L162 129L146 138Z"/>
    <path fill="#ff776e" d="M186 64L192 54L205 62L199 72Z"/>
    <path fill="#fff" d="M150 121L162 129L146 138Z"/>
  </>
}

function Cargo({x,y,paint}:{x:number,y:number,paint:string}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width="43" height="24" fill={paint}/>
    <path strokeWidth="2" d="M8 5V19M17 5V19M26 5V19M35 5V19"/>
  </g>
}

function Ship() {
  return <>
    <path fill="#ffd431" d="M182 129V11H196V145ZM87 27V15H214V27Z"/>
    <path d="M90 15L188 3L209 15M182 27L196 42L182 57L196 72L182 87L196 102L182 117" fill="none" strokeWidth="2"/>
    <g className="sp-lift">
      <path d="M121 13V44L103 59H139L121 44" fill="none"/>
      <Cargo x={99} y={59} paint="#ff755f"/>
    </g>
    <g className="sp-hull">
      <path fill="white" d="M22 127V77H15V58H60V77H54V127ZM37 58V37"/>
      <path d="M22 68H30M35 68H43M48 68H55M28 88H46M28 98H46" strokeWidth="5"/>
      <path fill="#ff715a" d="M37 37V20L65 29Z"/>
      <Cargo x={56} y={97} paint="#70edba"/>
      <Cargo x={56} y={73} paint="#a897ff"/>
      <Cargo x={99} y={97} paint="#ffdb31"/>
      <Cargo x={142} y={97} paint="#fb7b65"/>
      <path fill="#293f83" d="M7 120H146L157 111H213L182 157H27Z"/>
      <path fill="#ff7058" d="M19 142H192L182 157H27Z"/>
      {[40,58,76,173].map(x=><circle key={x} cx={x} cy="131" r="5" fill="white" strokeWidth="2"/>)}
    </g>
    <path fill="#55d5ec" d="M5 152Q20 165 35 152Q50 165 65 152Q80 165 95 152Q110 165 125 152Q140 165 155 152Q170 165 185 152Q200 165 215 152L197 170H23Z"/>
  </>
}

// The delegates vote in turn. Their three colours echo the other pools of light.
export function Council() {
  return <g strokeLinecap="round">
    <path fill="#7760ac" d="M13 113H207V131A97 39 0 0 1 13 131Z"/>
    <ellipse cx="110" cy="113" rx="97" ry="40" fill="#c4adff"/>
    <ellipse cx="110" cy="113" rx="82" ry="30" fill="#664b98" strokeWidth="2"/>
    {['#ffda29','#70efbf','#ff9077'].map((fill,i) =>
      <g key={fill} transform={`translate(${35+75*i} ${i===1?6:31})`}>
        <path d="M-26 72V59Q-26 44 0 44T26 59V72Q0 82 -26 72Z" fill={fill}/>
        <g className="sp-vote" style={{animationDelay:i*.22+'s',transformOrigin:'0px 54px'}}>
          <rect x="-5" y="28" width="10" height="33" fill="#ffdf93"/>
          <circle cy="24" r="23" fill={fill}/>
          <path d="M-11 24L-3 32L12 16" fill="none" strokeWidth="6"/>
        </g>
      </g>)}
    <path fill="#ffc966" d="M63 73Q63 63 74 63H151Q161 63 161 83H63Z"/>
    <path fill="#fff6d4" d="M74 63H150C127 63 167 143 137 143H57C84 143 94 63 74 63Z"/>
    <path fill="#ffda7f" d="M53 126H129Q125 143 137 143H59Q48 143 53 126Z"/>
    <path fill="none" d="M98 80H129M94 90H130M91 100H111M84 117Q99 96 94 117L105 112" strokeWidth="3"/>
    <path fill="#ff755f" d="M130 119L118 149L134 144L145 155L149 119Z"/>
    <circle cx="137" cy="115" r="18" fill="#ff7059"/>
    <path fill="#ffe06b" d="M137 104L146 115L137 126L128 115Z" strokeWidth="2"/>
    <Spark x={68} y={23}/><Spark x={155} y={29}/>
  </g>
}

function Lectern() {
  return <>
    <path d="M139 57Q147 7 104 21" fill="none" strokeWidth="6"/>
    <rect x="78" y="15" width="33" height="13" rx="6" fill="#ffdb42" transform="rotate(-15 94 22)"/>
    <path fill="#9274d3" d="M48 65H172L155 156H65Z"/>
    <path fill="#c1afff" d="M48 65H158L143 156H65Z"/>
    <path fill="#ffe577" d="M36 50H184V69H36ZM49 156H171V171H49Z"/>
    <path fill="#fff" d="M104 84L129 109L104 134L79 109Z"/>
    <Spark x={104} y={109}/>
  </>
}

export const sets = {frame: Pan, chain: Ledger, ship: Ship, consensus: Council, invite: Lectern}
