import { machine } from '@/lib/work'

export function Telephone() {
  return <svg viewBox="0 0 600 440" stroke="currentColor" strokeWidth="5" strokeLinejoin="round">
    <path stroke="var(--wk-rim)" fill="none" d={'M80 317Q79 365 137 365'+
      'c20 0 6 -31 -3 -16s12 16 17 16'.repeat(12)+'q92 0 62 -62L354 252'}/>
    <g transform="translate(110 107)">
      <circle cx="5" cy="6" r="65" fill="currentColor"/>
      <circle r="65" fill="white" stroke="var(--wk-rim)"/>
      <path d="M0 0V-55A55 55 0 1 1 -55 0Z" fill="var(--wk-yellow)" stroke="none"/>
      {Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${i*30})`} d="M0 -60v9"/>)}
      <path d="M0 -45V0H-43" fill="none"/>
      <circle r="5"/>
      <text y="33" textAnchor="middle" fontSize="19" fontWeight="800" stroke="none">{machine.time}</text>
    </g>
    <g transform="translate(31 257) rotate(-13)">
      <g className="wk-ring">
        <path d="M0 72Q1 0 117 0T234 72V97H169L158 63Q117 48 76 63L65 97H0Z" fill="currentColor"/>
        <path d="M0 58Q1 -13 117 -13T234 58V78H169L158 45Q117 31 76 45L65 78H0Z" fill="var(--wk-coral)"/>
        <path d="M0 58H69M166 58H234M13 88H53M181 88H221" stroke="white"/>
        <path d="M25 26Q50 1 113 1" fill="none" stroke="white" strokeWidth="7"/>
        <path stroke="var(--wk-rim)" d="M96 -30L86 -53M133 -32L140 -55M164 -22L183 -41"/>
      </g>
    </g>
  </svg>
}

export function Desk() {
  return <svg viewBox="0 0 600 440" stroke="currentColor" strokeWidth="5" strokeLinejoin="round">
    <g transform="translate(407 7)">
      <rect width="187" height="50" stroke="var(--wk-rim)" fill="white"/>
      {machine.weeks.map((week,i)=><g key={week} transform={`translate(${i*45+6} 5)`}>
        <rect className="wk-week" width="40" height="40" fill="var(--wk-mint)" stroke="none" style={{animationDelay:i+'s'}}/>
        <text x="20" y="26" textAnchor="middle" stroke="none" fontSize="17" fontWeight="800">{week}</text>
      </g>)}
    </g>
    <g transform="translate(66 101) scale(.78)">
    <path d="M118 286H373L425 319V365H95V319Z" fill="var(--wk-blue)"/>
    <path d="M95 319L118 286H373L425 319Z" fill="#e3e7f1"/>
    <path d="M146 304H192M278 304H324" strokeWidth="13"/>
    {[190,314].map(x=><g key={x} transform={`translate(${x} 347)`}>
      <path stroke="var(--wk-rim)" d="M0 0V61M-33 72L0 60L33 72" fill="none" strokeWidth="9"/>
      <rect x="-42" y="17" width="84" height="22" rx="10" fill="var(--wk-coral)"/>
      <rect x="-38" y="-31" width="76" height="58" rx="12" fill="var(--wk-yellow)"/>
      <path d="M-22 -15H22"/>
    </g>)}
    </g>
  </svg>
}

