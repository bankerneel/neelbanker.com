import type { ReactNode } from 'react'
import type { Sign } from '@/lib/city'

const gold='var(--ct-gold)', blue='var(--ct-blue)', red='#ff7a5c', mint='#70f1bf'
const pink='#f5b3ea', white='#fff', ink='#101116'
// For lines with nothing behind them but the ground: they turn pale at night, where ink would vanish.
const loose='var(--ct-loose)'

// Each group is a separate screen print. Keep the mounting point at (60,112).
const signs: Record<Sign, Record<string, ReactNode>> = {
  Hashirai: {
    tower: <path fill={gold} d="M20 112V24L34 7 48 24V112ZM20 42L48 64 20 86 48 108M48 42L20 64 48 86 20 108"/>,
    jib: <path fill={gold} d="M5 22H114V37H5ZM8 22L25 37 42 22 59 37 76 22 93 37 110 22"/>,
    cabin: <path fill={blue} d="M31 38H60V61H31ZM39 53V45H52V53Z" fillRule="evenodd"/>,
    cargo: <><path stroke={loose} d="M88 37V62L65 82M88 62L110 82"/><path fill={red} d="M57 82H116V98H57Z"/></>,
  },
  Herald: {
    tubing: <><path fill={gold} d="M7 39H77V68Q77 82 61 82H33Q13 82 13 63Q13 51 24 48H7ZM33 59C23 59 23 70 33 70H62V59Z" fillRule="evenodd"/><path stroke={loose} d="M4 33V54M29 26V54M43 26V54M57 26V54M24 26H34M38 26H48M52 26H62"/></>,
    bell: <><path fill={gold} d="M63 39Q91 36 103 11V81Q86 56 63 54Z"/><ellipse fill={red} cx="104" cy="46" rx="9" ry="35"/></>,
    flag: <><path fill={blue} d="M36 59H83V110L59 98 36 110Z"/><path fill={white} d="M59 67L63 76 73 80 63 84 59 93 55 84 45 80 55 76Z"/></>,
  },
  Scales: {
    stand: <path fill={blue} d="M54 30H66V92L88 101V111H32V101L54 92Z"/>,
    beam: <><path fill={gold} d="M13 29L106 14 108 24 15 39Z"/><circle fill={red} cx="60" cy="27" r="10"/></>,
    left: <><path stroke={loose} d="M3 77L23 36 43 77"/><path fill={mint} d="M3 77H43A20 19 0 0 1 3 77Z"/></>,
    right: <><path stroke={loose} d="M77 66L97 24 117 66"/><path fill={pink} d="M77 66H117A20 19 0 0 1 77 66Z"/></>,
  },
  'Clean Code Shit': {
    handle: <path fill={red} d="M31 75L64 7Q73 1 74 12L43 79Z"/>,
    brush: <><path fill={gold} d="M26 58L53 70 47 111 4 94Z"/><path d="M21 68L52 81M16 98L27 83M30 103L36 89"/></>,
    pail: <><path fill={blue} d="M58 61H114L106 109H66Z"/><path stroke={loose} d="M65 61V52A21 22 0 0 1 107 52V61"/><path fill={mint} d="M55 58H117V69H55Z"/></>,
    bubbles: <><circle fill={white} cx="91" cy="41" r="10"/><circle fill={mint} cx="105" cy="19" r="6"/></>,
  },
  'Who Ate My Tokens': {
    edge: <path fill={red} d="M81 15A51 51 0 1 0 111 54L90 58ZM19 89H50M29 100H60M57 113V94M74 111V92M90 104V83"/>,
    coin: <path fill={gold} d="M77 11A50 50 0 1 0 107 54Q87 58 89 40Q73 43 77 29Q63 24 77 11Z"/>,
    stamp: <path fill={white} d="M24 41H69V52H53V84H40V52H24Z"/>,
    crumbs: <path fill={gold} d="M94 6L105 12 97 23 88 17ZM104 33L115 29 113 41Z"/>,
  },
  Beacon: {
    beams: <path fill={gold} d="M49 29L4 14V58L49 42ZM71 29L116 14V58L71 42Z"/>,
    tower: <><path fill={white} d="M43 47H77L89 110H31Z"/><path fill={red} d="M40 60L78 51 81 67 37 78ZM34 94L84 82 87 98 31 110Z"/></>,
    lantern: <><path fill={gold} d="M43 23H77V45H43Z"/><path fill={blue} d="M33 23L60 5 87 23ZM34 44H86V53H34Z"/></>,
    port: <path fill={ink} d="M53 110V98A7 7 0 0 1 67 98V110Z"/>,
  },
  Coffer: {
    shell: <path fill={blue} d="M9 26L26 11H111V91L96 106H9ZM9 26H96V106M96 26L111 11"/>,
    door: <><path fill={mint} d="M18 36H87V96H18Z"/><path fill={white} d="M6 43H22V55H6ZM6 77H22V89H6Z"/></>,
    locks: <>{[39,70].map(x=><g key={x}><circle fill={gold} cx={x} cy="66" r="14"/><path strokeWidth="5" d={`M${x} 60v12`}/></g>)}</>,
  },
  Enclave: {
    lid: <><path fill={blue} d="M10 15H97V79H10Z"/><path fill={mint} d="M19 24H88V70H19Z"/></>,
    file: <path fill={white} d="M38 32H58L69 43V63H38ZM58 32V44H69M45 51H61M45 57H56"/>,
    base: <path fill={pink} d="M4 79H102L95 93H11ZM42 79V85H62V79"/>,
    plug: <><path stroke={loose} strokeWidth="5" d="M23 93Q22 114 51 108L78 99"/><path stroke={loose} d="M96 89L110 84M100 98L114 93"/><path fill={red} d="M74 91L94 84 101 103 81 111Z"/></>,
  },
  Relay: {
    wheels: <>{[26,94].map(x=><g key={x}><circle fill={ink} stroke={loose} cx={x} cy="89" r="17"/><circle fill={white} cx={x} cy="89" r="7"/></g>)}</>,
    frame: <><path fill={red} d="M6 83Q7 56 30 56H46L55 76H66Q83 58 70 32L82 29 102 79 88 84 81 68 71 89H47Q39 70 6 83Z"/><path stroke={loose} d="M77 34L70 19H54" strokeWidth="6"/></>,
    parcel: <path fill={gold} d="M8 24H47V56H8ZM23 24V38H33V24"/>,
    light: <path fill={mint} d="M94 17V40H82Q66 23 94 17Z"/>,
  },
  Forge: {
    foot: <path fill={blue} d="M38 73H80Q73 87 96 99V110H22V99Q44 90 38 73Z"/>,
    iron: <path fill={mint} d="M4 48H114V65H94L78 81H37L32 69Q13 68 4 48ZM32 48V69"/>,
    plan: <><path fill={white} d="M32 48Q24 15 41 15H93Q108 15 104 48ZM93 15Q80 18 86 48"/><path fill={gold} d="M40 15Q54 16 50 48H31Q24 16 40 15ZM36 48Q32 25 42 29L43 38"/></>,
  },
  Harbor: {
    shank: <path fill={blue} d="M53 32H67V91H53Z"/>,
    crown: <path fill={gold} d="M4 56L36 68 25 74Q60 106 95 74L84 68 116 56 108 89 102 83Q89 103 60 113 31 103 18 83L12 89Z"/>,
    stock: <path fill={red} d="M27 39H93V51H27Z"/>,
    ring: <path fill={mint} fillRule="evenodd" d="M60 5A16 16 0 1 0 60 37A16 16 0 1 0 60 5M60 15A6 6 0 1 0 60 27A6 6 0 1 0 60 15"/>,
  },
  StayWise: {
    base: <path fill={blue} d="M6 85H114V103H6ZM15 94H105"/>,
    button: <path fill={red} d="M54 46V27H43V17H77V27H66V46Z"/>,
    dome: <><path fill={gold} d="M13 85A47 49 0 0 1 107 85Z"/><path stroke={white} strokeWidth="7" d="M29 70Q32 57 48 51"/></>,
    sound: <path stroke={loose} strokeWidth="5" d="M9 49L20 54M19 26L29 39M111 49L100 54M101 26L91 39"/>,
  },
  CredSeal: {
    paper: <path fill={white} d="M9 68L87 12Q116 16 111 45L32 103Q6 106 9 68Z"/>,
    roll: <><ellipse fill={gold} cx="21" cy="85" rx="12" ry="21" transform="rotate(-30 21 85)"/><path d="M15 77Q27 74 27 95L20 90"/></>,
    ribbons: <path fill={blue} d="M42 44L56 34 87 70 109 96 90 92 86 112 69 80 56 113 50 98 37 101 56 64Z"/>,
    seal: <><circle fill={red} cx="66" cy="65" r="21"/><circle fill={gold} cx="66" cy="65" r="11"/></>,
  },
  'Keystone Bridge': {
    river: <path fill={mint} d="M6 96Q19 84 33 96T60 96T87 96T114 96V110H6Z"/>,
    span: <path fill={pink} d="M5 35H115V93H96A36 36 0 0 0 24 93H5ZM5 54L30 72M115 54L90 72M27 35L44 61M94 35L77 61"/>,
    rail: <path fill={blue} d="M5 28H115V38H5ZM12 28V15H108V28M36 15V28M84 15V28"/>,
    stone: <path fill={gold} d="M42 25H78L70 63H50Z"/>,
  },
  'Sentinel Audit': {
    shield: <path fill={blue} d="M51 6Q67 20 96 20V52Q95 87 51 109 7 85 7 52V20Q35 20 51 6Z"/>,
    lens: <><path fill={gold} d="M74 84L86 72 115 101 103 113Z"/><circle fill={white} cx="54" cy="53" r="36"/></>,
    bug: <><path d="M46 38L39 27M62 38L69 27M31 45L76 66M31 66L76 45M30 55H78" strokeWidth="4"/><ellipse fill={red} cx="54" cy="55" rx="15" ry="21"/><path d="M40 48H68M54 48V76"/></>,
  },
  Vector: {
    dial: <><circle fill={mint} cx="60" cy="60" r="53"/><circle fill={white} cx="60" cy="60" r="41"/><path d="M60 8V26M60 94V112M8 60H26M94 60H112"/></>,
    south: <path fill={blue} d="M20 100L46 46 74 74Z"/>,
    north: <path fill={red} d="M100 20L46 46 74 74Z"/>,
    pivot: <circle fill={gold} cx="60" cy="60" r="8"/>,
  },
  Orbit: {
    orbit: <ellipse transform="rotate(-27 60 60)" fill={gold} cx="60" cy="60" rx="60" ry="18"/>,
    planet: <><circle fill={pink} cx="60" cy="60" r="38"/><path fill={red} d="M23 52Q58 55 81 28L91 38Q71 66 23 67Z"/></>,
    belt: <path fill={gold} d="M6 87Q48 91 110 29L114 37Q77 86 12 94Z"/>,
    moon: <circle fill={mint} cx="20" cy="19" r="10"/>,
  },
  Pulse: {
    upper: <path fill={red} d="M9 39Q28 61 43 25L80 61Q113 62 114 86H7Z"/>,
    sole: <path fill={white} d="M6 78Q63 76 72 83L114 77V91L95 98H6ZM15 88H52"/>,
    patch: <path fill={blue} d="M9 55L36 76H7ZM29 61L43 55 62 75H44Z"/>,
    laces: <><path strokeWidth="5" d="M55 36L44 44M66 46L55 54M77 56L66 64"/><path stroke={loose} strokeWidth="5" d="M3 17H26M11 27H31"/></>,
  },
  Atlas: {
    ring: <circle cx="60" cy="34" r="26" strokeWidth="8" stroke={loose}/>,
    left: <path fill={mint} d="M40 35A15 15 0 1 1 23 59L5 94 19 102 24 93 31 97 36 87 29 82 42 59Q51 46 40 35ZM31 47H36"/>,
    right: <path fill={pink} d="M80 35A15 15 0 1 0 97 59L115 94 101 102 96 93 89 97 84 87 91 82 78 59Q69 46 80 35ZM84 47H89"/>,
    centre: <path fill={gold} d="M52 76A18 18 0 1 1 68 76V89H77V99H68V113H52ZM55 59H65" strokeWidth="4"/>,
  },
  Ember: {
    step: <path fill={blue} d="M6 95H21V82H99V95H114V111H6ZM21 95H99"/>,
    flame: <path fill={red} d="M55 89Q15 83 26 37L41 52Q33 29 63 5 62 33 78 44L84 26Q116 82 69 89Z"/>,
    core: <path fill={gold} d="M61 89Q34 81 61 49 87 82 61 89Z"/>,
    logs: <path fill={white} d="M20 85L91 71 96 83 25 97ZM24 71L99 85 94 97 19 83Z"/>,
  },
  Ignite: {
    fire: <path fill={gold} d="M44 80Q45 100 60 115 75 99 76 80ZM60 83V99"/>,
    fins: <path fill={red} d="M40 50Q14 59 13 98L48 80H72L107 98Q106 59 80 50Z"/>,
    hull: <><path fill={white} d="M60 5Q93 31 77 83H43Q27 31 60 5Z"/><path fill={red} d="M43 28Q49 13 60 5 72 14 77 28Z"/></>,
    glass: <><circle fill={blue} cx="60" cy="50" r="13"/><path stroke={mint} d="M52 50L60 42"/></>,
  },
  'Canopy Chain': {
    root: <path fill={gold} d="M15 95H105V111H15ZM34 95V111M86 95V111"/>,
    crown: <><path fill={mint} d="M18 9H102V79H18Z"/><path fill={blue} d="M18 9H102L113 20V90L102 79V9ZM102 79L113 90H29L18 79Z"/></>,
    trunk: <path fill={red} d="M53 100V69L29 45 38 36 53 51V25H67V55L85 37 94 46 67 73V100Z"/>,
  },
  DocTrace: {
    page: <path fill={white} d="M12 7H84L104 27V110H12ZM84 7V27H104"/>,
    text: <path strokeWidth="5" d="M25 26H68M25 39H79M25 52H51M25 94H48"/>,
    stamp: <circle fill={mint} cx="80" cy="76" r="32"/>,
    tick: <path fill={gold} d="M54 75L64 65 76 77 101 49 112 59 77 98Z"/>,
  },
}

export function ObjectParts({ name }: { name: Sign }) {
  return <g fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round">
    {Object.entries(signs[name]).map(([part, drawing]) => <g key={part} data-part={part}>{drawing}</g>)}
  </g>
}

/* With posts, the object stands on two, as it does on its roof. */
export function ObjectSign({ name, posts }: { name: Sign; posts?: { top:number; apart:number } }) {
  return <svg aria-hidden="true" className="ct-object" preserveAspectRatio="xMidYMax meet" viewBox={`0 0 120 ${posts?130:120}`}>
    {posts && <path className="ct-post" d={`M${60-posts.apart} 131V${posts.top}M${60+posts.apart} 131V${posts.top}`}/>}
    <ObjectParts name={name}/>
  </svg>
}
