const ink = 'var(--black)', sun = 'var(--gold)', blue = 'var(--blue)', paper = 'var(--paper)'
const spot = 'var(--coral)', mint = 'var(--mint)'

// Small screen prints. Each silhouette has a second block of colour cut into it.
const pictures = {
  case: <>
    <path d="M50 36V19H90V36M14 36H126V100H14Z" fill={sun}/>
    <path d="M14 36H126V61L70 76 14 61Z" fill={paper}/>
    <path d="M62 63H78V83H62Z" fill={spot}/>
  </>,
  phone: <>
    <path fill={spot} d="M18 15H43L53 42 38 52Q44 70 69 79L80 62 108 73V97Q87 111 49 86T18 15Z"/>
    <path d="M74 16A49 49 0 0 1 123 65M74 33A32 32 0 0 1 106 65M74 50A15 15 0 0 1 89 65"/>
  </>,
  plan: <>
    {[0,1,2].map(i=><g key={i} transform={'translate(0 '+(i*21)+')'}>
      <path fill={[blue,paper,sun][i]} d="M11 34L70 7 129 34 70 61Z"/>
      <path d="M41 20L100 47M70 61V45L101 31"/>
    </g>)}
  </>,
  lock: <>
    <path strokeWidth="13" d="M45 54V37A25 25 0 0 1 95 37V54"/>
    <path d="M29 45H111V103H29Z" fill={blue}/>
    <path d="M52 72L66 86 91 60" stroke={paper} strokeWidth="9"/>
  </>,
  pie: <>
    <path fill={paper} d="M64 15A45 45 0 1 0 109 60H64Z"/>
    <path fill={sun} d="M78 5A45 45 0 0 1 123 50H78Z"/>
    <path fill={blue} d="M64 60H109A45 45 0 0 1 32 92Z"/>
  </>,
  file: <>
    <path fill={blue} d="M25 20H99V104H25Z"/>
    <path fill={paper} d="M40 8H94L115 29V92H40Z"/>
    <path fill={sun} d="M94 8V29H115ZM53 25H76M53 46H102M53 59H102M53 72H81"/>
  </>,
  sun: <>
    <circle cx="70" cy="56" r="30" fill={sun}/>
    {Array.from({length:12},(_,i)=><path key={i} transform={'rotate('+30*i+' 70 56)'} d="M70 3V17"/>)}
  </>,
  moon: <>
    <path fill={sun} d="M79 9A47 47 0 1 0 116 82A50 50 0 0 1 79 9Z"/>
    <path fill={paper} d="M102 12L107 31 125 36 107 41 102 60 97 41 79 36 97 31Z"/>
  </>,
  nib: <>
    <path fill={sun} d="M16 95L23 42 54 22 89 57 69 88Z"/>
    <path d="M16 95L49 62M49 19L61 7 104 50 92 62Z" fill={blue}/>
    <circle cx="49" cy="62" r="6" fill={ink}/>
    <path strokeWidth="8" d="M101 65L85 81 101 97M115 65L131 81 115 97"/>
  </>,
  network: <>
    <path d="M34 29L12 79H56ZM82 79L104 29 128 79" />
    {[[34,29],[12,79],[56,79],[82,79],[104,29],[128,79]].map(([x,y])=><circle key={x} cx={x} cy={y} r="9" fill={x<70?spot:mint}/>)}
  </>,
  branch: <>
    <path d="M43 14V100M43 83C43 51 98 69 98 28" strokeWidth="9"/>
    {[[43,19],[43,95],[98,25]].map(([x,y])=><circle key={y} cx={x} cy={y} r="13" fill={x===98?sun:mint}/>)}
  </>,
  record: <g stroke="var(--on-blue)" strokeWidth="8">
    <path d="M23 18H93V86H23ZM44 39H114V102H44Z"/>
    <path stroke={sun} d="M61 68L75 82 100 55"/>
  </g>,
  medal: <>
    <path d="M26 4H54L84 61H56ZM114 4H86L56 61H84Z" fill={blue}/>
    <circle cx="70" cy="71" r="35" fill={sun}/>
    <path d="M70 49L77 63 93 65 81 76 84 92 70 84 56 92 59 76 47 65 63 63Z" stroke="none" fill={ink}/>
  </>,
  cap: <>
    <path fill={mint} d="M35 49V84L70 98 105 84V49Z"/>
    <path fill={blue} d="M8 43L70 16 132 43 70 70Z"/>
    <path stroke={spot} d="M70 43L118 59V96"/>
  </>,
  book: <>
    <path fill={sun} d="M10 24H130V96H10Z"/>
    <path fill={paper} d="M21 15Q46 11 70 26Q94 11 119 15V81Q94 77 70 93Q46 77 21 81ZM70 26V93"/>
    <path stroke={blue} d="M56 36L37 48 56 61M84 36L103 48 84 61"/>
  </>,
  frame: <>
    <path fill={sun} d="M13 9H127V103H13Z"/>
    <path fill={blue} d="M24 20H116V92H24Z"/>
    <circle cx="88" cy="42" r="11" stroke="none" fill={sun}/>
    <path fill={mint} d="M24 92V75L51 46 81 76 97 62 116 81V92Z"/>
  </>,
  chain: <>
    {[0,1,2].map(i=><g key={i} transform={'translate('+i*47+' '+(i===1?-14:12)+')'}>
      <path d="M4 24H42V80H4Z" fill={[sun,paper,spot][i]}/>
      <path d="M12 38H34M12 50H28"/>
    </g>)}
    <path d="M23 73H56M84 73H117" strokeWidth="9"/>
  </>,
  ship: <>
    <path fill={spot} d="M12 62H132L113 90H26Z"/>
    {[0,1,2,3,4].map(i=><g key={i} transform={'translate('+(26+i%3*30)+' '+(i<3?41:20)+')'}>
      <rect width="30" height="21" fill={i%2?sun:mint}/><path d="M10 5V16M20 5V16" strokeWidth="3"/>
    </g>)}
    <path d="M6 99H134" stroke={paper}/>
  </>,
  mail: <path fill={sun} d="M8 16H132V96H8ZM8 16L70 66 132 16"/>,
}

export function Art({icon}: {icon: keyof typeof pictures}) {
  return <svg aria-hidden="true" viewBox="0 0 140 112" fill="none" stroke={ink} strokeWidth="5">{pictures[icon]}</svg>
}
