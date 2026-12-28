/** Everything the About page says. Titles and dates follow Neel's resume; Tech Alchemy projects stay codenamed. */

export const DECISIONS = [
  {
    id: 'scales',
    project: 'Project Scales, 2026',
    question: 'Which company should hold the keys?',
    kept: 'About $29,000 a year',
    gave: 'Faster support',
    story:
      'I ran two custody providers through the same workload on paper. Security was equal for this platform, so I recommended the cheaper one, at about $23,000 a year instead of $52,000.',
  },
  {
    id: 'keystone',
    project: 'Keystone Bridge, 2025',
    question: 'Can anyone check a degree without seeing the records?',
    kept: 'Private records',
    gave: '16 seconds a check',
    story:
      'The records stay on the university’s own network. Only a fingerprint of each one goes public. A certificate can wait 16 seconds. A payment couldn’t. It runs on a test network today.',
  },
  {
    id: 'beacon',
    project: 'Project Beacon, 2025',
    question: 'Who picks the mentor, the AI or the person?',
    kept: 'Reasons you can read',
    gave: 'One simple score',
    story:
      'The first version ranked mentors with a single score. It was accurate enough and nobody trusted it. So I had the AI explain each match, and left the booking to people.',
  },
] as const

export const HAND = [
  {
    id: 'frontend',
    label: 'Frontend',
    project: 'Who Ate My Tokens',
    line: 'A dashboard with five live views. It shows what my AI agents are doing and what they cost.',
    href: 'https://whoatemytokens.vercel.app',
    link: 'Try the demo',
  },
  {
    id: 'backend',
    label: 'Backend',
    project: 'Who Ate My Tokens',
    line: 'One Rust program follows the records of three coding tools as they change. Nothing leaves my machine.',
    href: 'https://github.com/bankerneel/wamt',
    link: 'See the code',
  },
  {
    id: 'mobile',
    label: 'Mobile',
    project: 'Project Atlas',
    line: 'A wallet app in Flutter for Bitcoin and EVM chains. The private keys stay on the phone.',
    href: '/projects',
    link: 'See the projects',
  },
  {
    id: 'devops',
    label: 'DevOps',
    project: 'Clean Code Shit',
    line: 'It began as clean.sh, a script for the mess that Fabric networks left behind. Now it knows 41 kinds of mess.',
    href: 'https://github.com/bankerneel/cleancodeshit',
    link: 'See the code',
  },
  {
    id: 'desktop',
    label: 'Desktop',
    project: 'Clean Code Shit 2.0',
    line: 'The same cleaner as an app for Windows, macOS and Linux, in Rust. It’s still in development.',
    href: 'https://cleancodeshit.app',
    link: 'See the site',
  },
  {
    id: 'ai',
    label: 'AI',
    project: 'Project Herald',
    line: 'An agent that drafts a founder’s posts, then waits. Nothing goes live without a person’s yes.',
    href: '/projects',
    link: 'See the projects',
  },
  {
    id: 'blockchain',
    label: 'Blockchain',
    project: 'DocTrace',
    line: 'Records on Hyperledger Fabric that anyone can verify without an account. I was the tech lead, at SoluLab.',
    href: 'https://www.solulab.com/case-study/doctrace-blockchain-document-management/',
    link: 'Read the case study',
  },
] as const

/** Neel's own story, in the exact words he approved for the public page. Add nothing here without his yes. */
export const STORY = [
  'I learned C and C++ before 11th, while learning Photoshop and CorelDRAW.',
  'When others chose public blockchains, I chose private ones.',
  'I forked EOSIO and ran a DPoS chain on AWS.',
] as const

export const HIRING = [
  { rule: 'Good engineering first.', why: 'Clean code that someone can test and debug.' },
  { rule: 'Honesty about cost.', why: 'I want to hear when blockchain is the wrong tool.' },
  { rule: 'Blockchain last.', why: 'That part can be learned.' },
] as const

export const JOBS = [
  {
    company: 'Hashirai',
    title: 'Technical Architect',
    note: 'I own system design and technical direction for a tamper-evident record of what AI agents did and why.',
    start: '2026-04', end: null, color: 'blue',
  },
  {
    company: 'Tech Alchemy',
    title: 'Blockchain Architect',
    note: 'I work across frontend, backend, mobile, DevOps, AI and blockchain.',
    start: '2024-05', end: null, color: 'ink',
  },
  {
    company: 'SoluLab',
    title: 'Blockchain developer', promotion: 'Blockchain Team Lead / Senior Developer', fold: '2021-04',
    note: '40+ projects',
    start: '2019-07', end: '2024-05', color: 'green',
  },
] as const

export const AWARDS = [
  { name: 'Best Team Lead of the Year', from: 'SoluLab', year: '2021' },
  { name: 'Best Team Lead of the Year', from: 'SoluLab', year: '2022' },
  { name: 'Gold medal', from: 'MTech in Information Technology, Rai University', year: '' },
] as const

export const EDUCATION = [
  {
    degree: 'MTech, Information Technology',
    school: 'Rai University, Ahmedabad', note: 'I studied while working full time at SoluLab.',
    start: '2021-10', end: '2023-11',
  },
  { degree: 'BE, Information Technology', school: 'L J Institute of Engineering and Technology, Ahmedabad', start: '2016', end: '2019' },
] as const

export const TABLE = {
  facts: 'Just the facts', work: 'Work', story: 'How I got here', awards: 'Awards', education: 'Education',
  talks: 'Talks', watch: 'Watch the talk: ', now: 'now', to: ' to ',
  contact: 'Write to me', email: 'neelhbanker@gmail.com', copy: 'Copy', copied: 'Copied',
  reply: 'I usually reply within two business days.', location: 'Ahmedabad, India',
  move: 'Your move',
  intro: 'I’m open to technical architecture and engineering leadership roles. You can also hire me for a shorter job.',
  day: 'This page has a night side.', night: 'You’re on the night side.',
  turn: 'Turn it over', return: 'Turn it back to day',
}

export const RESUME = { name: 'Read my resume', href: '/resume' }
export const MOVES = [
  { name: 'Hire me for a role', line: 'Technical architecture and engineering leadership',
    back: 'Open to roles anywhere, full-time or long-term. I reply within two business days.',
    href: '/work-with-me#recruiters', color: 'blue', icon: 'case' },
  { name: 'Book a call', line: '45 minutes, with written notes after',
    back: 'Pick a time. I send a prep doc first, so the call starts with context.',
    href: '/work-with-me#book', color: 'gold', icon: 'phone' },
  { name: 'Architecture review', line: 'A written report and a 90-minute walkthrough',
    back: 'Write to me first. I read your code, map the system and rank what to change.',
    href: '/work-with-me#enquire', color: 'pink', icon: 'plan' },
  { name: 'Smart contract audit', line: 'A written report, a call and a list of fixes',
    back: 'Write to me before mainnet. I check access control, reentrancy, upgrades and oracles.',
    href: '/work-with-me#enquire', color: 'mint', icon: 'lock' },
  { name: 'Fractional CTO', line: 'A monthly retainer for a few startups',
    back: 'A call every week and Slack in between. I take two to four clients at most.',
    href: '/work-with-me#enquire', color: 'coral', icon: 'pie' },
  { ...RESUME, line: 'My jobs, skills and education on paper', back: 'Send it to whoever is hiring.',
    color: 'paper', icon: 'file' },
] as const
