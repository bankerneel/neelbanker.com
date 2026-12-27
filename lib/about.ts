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
    dates: 'Apr 2026 to now',
  },
  {
    company: 'Tech Alchemy',
    title: 'Blockchain Architect',
    note: 'I work across frontend, backend, mobile, DevOps, AI and blockchain.',
    dates: 'May 2024 to now',
  },
  {
    company: 'SoluLab',
    title: 'Blockchain Team Lead and Senior Developer',
    note: '40+ projects. Blockchain developer from Jul 2019, team lead from Apr 2021.',
    dates: 'Jul 2019 to May 2024',
  },
] as const

export const AWARDS = [
  { name: 'Best Team Lead of the Year', from: 'SoluLab', year: '2021' },
  { name: 'Best Team Lead of the Year', from: 'SoluLab', year: '2022' },
  { name: 'Gold medal, MTech in Information Technology', from: 'Rai University', year: '' },
] as const

export const EDUCATION = [
  {
    degree: 'MTech, Information Technology',
    school: 'Rai University, Ahmedabad. I studied while working full time at SoluLab.',
    dates: 'Oct 2021 to Nov 2023',
  },
  { degree: 'BE, Information Technology', school: 'L J Institute of Engineering and Technology, Ahmedabad', dates: '2016 to 2019' },
] as const
