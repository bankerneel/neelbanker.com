export function Sign(){
  return <svg className="lost-sign" aria-hidden="true" viewBox="0 0 300 180" fill="var(--ink)">
    <defs>
      <pattern id="newsprint" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.7"/><circle cx="6" cy="6" r="1.7"/>
      </pattern>
      <path id="four" fillRule="evenodd" d="M58 36H90V98H101V121H90V144H64V121H23V98ZM64 66L46 98H64Z"/>
    </defs>
    <g className="lost-frame" stroke="currentColor" strokeWidth="5">
      <rect x="10" y="14" width="284" height="160" rx="16"/>
      <rect x="5" y="9" width="284" height="160" rx="16" fill="var(--lemon)"/>
      <rect x="14" y="18" width="266" height="142" rx="10" strokeWidth="2" fill="none"/>
    </g>
    <g className="lost-digits"><use href="#four"/><use href="#four" x="174"/></g>
    <ellipse cx="150" cy="90" rx="42" ry="56"/>
    <ellipse cx="150" cy="90" rx="36" ry="50" fill="var(--coral)"/>
    <ellipse cx="150" cy="90" rx="36" ry="50" fill="url(#newsprint)"/>
    <ellipse cx="150" cy="90" rx="19" ry="33"/>
    <ellipse cx="150" cy="90" rx="13" ry="27" fill="var(--lemon)"/>
    <g className="lost-frame">{[25,269].map(x=><g key={x}><circle cx={x} cy="29" r="4"/><circle cx={x} cy="149" r="4"/></g>)}</g>
  </svg>
}

export function Ground(){
  return <svg aria-hidden="true" className="lost-ground" viewBox="0 0 1200 500" preserveAspectRatio="none" fill="none" stroke="currentColor">
    <defs>
      <path id="streets" d="M-20 108L320 190L900 124L1220 205M-20 410L350 340L880 388L1220 260M180 -10L75 520M280 -10L508 520M825 -10L712 510M1060 -10L1140 510"/>
      <path id="river" d="M530 -40Q530 80 370 172T272 360T150 540"/>
      <pattern id="blocks" width="85" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(-13)">
        <rect x="4" y="4" width="77" height="56" rx="6" strokeWidth="2"/>
      </pattern>
    </defs>
    <rect width="1200" height="500" fill="url(#blocks)" opacity=".15"/>
    <use href="#river" strokeWidth="76"/><use href="#river" strokeWidth="71" stroke="var(--water)"/>
    <use href="#river" strokeWidth="3" strokeDasharray="15 12"/>
    <use href="#streets" strokeWidth="24"/><use href="#streets" strokeWidth="19" stroke="var(--road)"/>
    <use href="#streets" strokeDasharray="6 6"/>
  </svg>
}

// The nine rooflines follow the links in map order.
const outlines=[
  'M9 32L40 7L71 32H63V60H17V32ZM34 60V40H46V60M50 14V8H60V22',
  'M12 14H68V56H12ZM22 45Q32 32 42 45M32 24a6 6 0 1 0 .1 0M48 27H60M48 36H60M48 45H56',
  'M8 59V26H30V9H53V35H72V59ZM18 36V41M18 49V51M41 18V22M41 31V35M41 44V48M62 44V48',
  'M6 15Q22 8 40 18Q58 8 74 15V56Q58 50 40 60Q22 50 6 56ZM40 18V60M15 26L30 29M15 36L30 39M50 29L65 26',
  'M8 22H28L63 7V52L28 38H8ZM28 22V38M15 38L21 58H33L27 38M71 22L76 18M71 36L76 40',
  'M18 6H48L63 21V60H18ZM48 6V21H63M28 19H36M28 30H53M28 39H53M28 48H45',
  'M8 60V13H26V60ZM26 60V7H44V60ZM55 60L44 18L61 14L72 56ZM13 24H21M31 18H39M13 49H21M31 49H39',
  'M6 25L40 5L74 25V59H6ZM6 25L40 45L74 25M6 59L30 39M50 39L74 59',
  'M8 20H72V58H8ZM26 20V9H54V20M8 32L40 40L72 32M35 35H45V45H35Z',
]
export function Landmark({index}:{index:number}){
  return <svg aria-hidden="true" viewBox="0 0 80 66" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" stroke="currentColor">
    <path d={outlines[index]} fill="var(--ink)" transform="translate(2 3)"/>
    <path d={outlines[index]} fill="var(--paint)"/>
  </svg>
}
