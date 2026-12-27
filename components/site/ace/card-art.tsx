import { HAND } from '@/lib/about'

function Index() {
  return <>
    <text x="18" y="49" fontSize="43" fontWeight="800">N</text>
    <path fill="var(--gold)" d="M27 58h14v14H27z" />
  </>
}

export function AceArt({ photo = false }: { photo?: boolean }) {
  return <svg viewBox="0 0 280 400" fill="white" aria-hidden="true">
    <Index />
    <g transform="rotate(180 140 200)"><Index /></g>
    {photo ? <image href="/home/img/neel.webp" x="30" y="90" width="220" height="220" preserveAspectRatio="xMidYMid slice" /> :
      <path d="M140 78 226 164A53 53 0 0 1 151 239Q154 275 187 298H93Q126 275 129 239A53 53 0 0 1 54 164Z" />}
    <rect x="119" y={photo ? 289 : 181} width="42" height="42" fill="var(--gold)" />
    <text x="140" y="375" fontSize="18" fontWeight="700" textAnchor="middle">Hukum ka Ekka</text>
  </svg>
}

export function Plan() {
  return <svg viewBox="0 0 280 400" fill="none" stroke="white" strokeWidth="1.6">
    <path d="M16 14H264V386H16ZM24 22H256V378H24Z" />
    <path strokeDasharray="5 5" d="M140 0V400M0 200H280M48 0V400M232 0V400" />
    <path strokeWidth="4" d="M48 45H232V355H48ZM48 110H165M191 110H232M48 290H95M121 290H232M116 45V110M164 290V355M48 164H92V236H48M232 164H188V236H232" />
    <path d="M165 110V84A26 26 0 0 1 191 110M95 290V316A26 26 0 0 0 121 290M48 60H116M48 75H116M48 90H116M164 305H232M164 320H232M164 335H232" />
    <circle cx="140" cy="200" r="39" /><rect x="124" y="184" width="32" height="32" />
  </svg>
}

function Icon({ i }: { i: number }) {
  return <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="miter">
    <path d={[
      'M2 5H34V31H2ZM2 13H34',
      'M3 3H33V14H3ZM3 22H33V33H3ZM8 8H13M8 27H13',
      'M8 2H28V34H8ZM14 27H22',
      'M2 7L13 18 2 29M17 29H34',
      'M2 4H34V26H2ZM18 26V33M8 33H28',
      'M18 4L22 14 32 18 22 22 18 32 14 22 4 18 14 14Z',
      'M2 11H15V25H2ZM21 11H34V25H21ZM9 18H27',
    ][i]} />
  </g>
}

function Drawing({ i }: { i: number }) {
  if (i === 0 || i === 4) {
    const file = i === 0 ? 'now' : 'ccs'
    return <>
      <path fill="currentColor" d="M13 105H267V277H13Z" />
      <path fill="var(--face)" d="M21 113h7v7h-7zm13 0h7v7h-7zm13 0h7v7h-7z" />
      {['light', 'dark'].map(theme => <image key={theme} className={'ac-' + theme}
        href={`/home/img/${file}-${theme}.webp`} x="19" y="127" width="242" height="144" preserveAspectRatio="xMidYMin slice" />)}
      <text x="140" y="306" textAnchor="middle" fontWeight="700" fontSize="22">{i === 0 ? 'Demo data' : 'Sample data'}</text>
    </>
  }
  return <g stroke="currentColor" strokeWidth="9" fill="none">
    {i === 1 && <>
      {[96, 173, 250].map(y => <g key={y} transform={`translate(29 ${y})`}>
        <rect width="72" height="52" /><path d="M14 18H58M14 34H40" />
      </g>)}
      <path d="M101 122H136V276H101M101 199H174M174 154H254V244H174Z" />
      <path stroke="var(--spot)" d="M194 177L217 199 194 221M220 220H238" />
    </>}
    {i === 2 && <>
      <rect x="72" y="74" width="136" height="231" rx="10" />
      <path d="M117 92H163M122 285H158" />
      <g stroke="var(--spot)" transform="rotate(37 140 185)">
        <circle cx="140" cy="151" r="23" /><path strokeWidth="14" d="M140 173V245M140 235H163M140 211H156" />
      </g>
    </>}
    {i === 3 && <>
      <path d="M24 113H256V272H24Z" />
      <text fontFamily="JbmS,monospace" fill="currentColor" stroke="none" x="44" y="179" fontSize="34">$ clean</text>
      {[0, 1, 2, 3, 4].map(k => <rect key={k} x={46 + k * 39} y="212" width="24" height="24" strokeWidth="5" fill={k < 2 ? 'var(--spot)' : 'none'} />)}
    </>}
    {i === 5 && <>
      <path d="M43 85H119V183H43ZM161 85H237V183H161ZM58 111H104M58 131H94M176 111H222M176 131H212M23 297V215H257V297" />
      <circle cx="140" cy="226" r="43" fill="var(--face)" />
      <path stroke="var(--spot)" strokeWidth="12" d="M115 225L134 244 166 207" />
    </>}
    {i === 6 && <>
      <path d="M23 124H112V213H23ZM168 124H257V213H168ZM69 168H211M68 213V256H212V213" />
      <circle cx="140" cy="256" r="46" fill="var(--face)" />
      <path stroke="var(--spot)" strokeWidth="13" d="M113 254L134 275 168 235" />
    </>}
  </g>
}

export function Skill({ i }: { i: number }) {
  return <svg viewBox="0 0 280 400" fill="currentColor">
    <g transform="translate(17 18)"><Icon i={i} /></g>
    <g transform="translate(263 382) rotate(180)"><Icon i={i} /></g>
    <text x="140" y="62" fontSize="31" fontWeight="800" textAnchor="middle">{HAND[i].label}</text>
    <Drawing i={i} />
  </svg>
}
