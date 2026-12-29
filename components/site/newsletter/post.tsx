import { brief } from '@/lib/newsletter'

/** Perforated postage with a paper plane over the mountains. */
export function Stamp() {
  return <svg className="nl-stamp" aria-hidden="true" viewBox="0 0 160 184" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
    <path fill="var(--paper)" d={`M5 5${'h5a4 4 0 0 0 8 0h2'.repeat(10)}${'v5a4 4 0 0 0 0 8v3'.repeat(11)}${'h-5a4 4 0 0 0-8 0h-2'.repeat(10)}${'v-3a4 4 0 0 0 0-8v-5'.repeat(11)}Z`}/>
    <path fill="var(--sky)" d="M18 18H142V166H18Z"/>
    <circle cx="63" cy="76" r="33" fill="var(--sun)"/>
    <path fill="var(--rose)" d="M18 134L49 106L83 137L121 99L142 120V166H18Z"/>
    <path fill="var(--mint)" d="M18 147L83 116L142 147V166H18Z"/>
    <path fill="var(--paper)" d="M26 68L130 35L100 104L71 83L54 96L52 78Z"/>
    <path fill="var(--acc)" d="M52 78L130 35L65 79L54 96Z"/>
    <path fill="none" d="M65 79L71 83M33 30v14m-7-7h14m77 39v18m-9-9h18M44 151h73"/>
  </svg>
}

export function Cover() {
  return <div className="nl-mail" aria-hidden="true">
    <svg viewBox="0 0 600 400" className="nl-face" fill="none" stroke="currentColor" strokeWidth="4">
      <defs>
        <pattern id="airmail" patternUnits="userSpaceOnUse" width="78" height="78" patternTransform="rotate(35)">
          <path fill="var(--acc)" stroke="none" d="M0 0H23V78H0Z"/>
          <path fill="var(--red)" stroke="none" d="M39 0H62V78H39Z"/>
        </pattern>
      </defs>
      <path fill="url(#airmail)" stroke="none" fillRule="evenodd" d="M0 0H600V400H0Z M16 16H584V384H16Z"/>
      <path d="M16 16H584V384H16Z" strokeWidth="2"/>
      <g transform="rotate(-12 343 127)">
        <circle cx="343" cy="127" r="58"/>
        <circle cx="343" cy="127" r="48" strokeDasharray="3 5"/>
        <text x="343" y="141" textAnchor="middle" fontSize="40" fontWeight="800" stroke="none" fill="currentColor">NB</text>
        {[0,16,32,48].map(d=><path key={d} transform={`translate(0 ${d})`} d="M403 105q22 -13 44 0t44 0"/>)}
      </g>
      <g fill="currentColor" stroke="none">
        <text x="48" y="65" fontFamily="JbmS" fontSize="19">FROM</text>
        <text x="46" y="105" fontSize="34" fontWeight="700">{brief.from}</text>
        <text x="49" y="212" fontFamily="JbmS" fontSize="19">TO</text>
        <text x="42" y="314" fontSize="112" letterSpacing="-3" fontWeight="800">{brief.to}<tspan fill="var(--acc)">.</tspan></text>
      </g>
      <path d="M48 334H549"/>
      <path strokeDasharray="8 8" strokeWidth="3" d="M279 291C354 325 426 221 375 223S380 340 524 238"/>
      <path d="M499 236L529 234L520 262"/>
    </svg>
    <Stamp/>
  </div>
}
