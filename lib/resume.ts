/** Everything the resume says: on screen at three zooms, in print and in the LaTeX file.
 *  Titles, dates and claims agree with lib/about.ts. Tech Alchemy projects stay codenamed here too. */
import { JOBS, EDUCATION, TABLE } from './about'
import { TALKS } from './talks'

export type Topic = 'architecture' | 'leading' | 'ai' | 'product' | 'devops' | 'blockchain'

/** `page` marks the lines that also stand on the one-page version. */
export type Line = { text: string; topics: Topic[]; page?: boolean }

export const RESUME_TOPICS: { id: Topic; label: string }[] = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'leading', label: 'Leading teams' },
  { id: 'ai', label: 'AI' },
  { id: 'product', label: 'Frontend, backend, mobile' },
  { id: 'devops', label: 'DevOps' },
  { id: 'blockchain', label: 'Blockchain' },
]

export const resume = {
  title: 'Resume',
  description:
    'Neel Banker’s resume in one line, on one page or in full. Technical architect across frontend, backend, mobile, DevOps, AI and blockchain.',
  summary: 'Read it in one line, on one page or in full. Pick a marker to find what you’re hiring for.',
  zooms: [
    { id: 'line', label: 'One line' },
    { id: 'page', label: 'One page' },
    { id: 'everything', label: 'Everything' },
  ],
  marker: 'What are you hiring for?', clear: 'Clear', found: (n: number) => `${n} ${n === 1 ? 'line' : 'lines'} marked`,
  copy: 'Copy the line', copied: 'Copied', print: 'Print or save as PDF', latex: 'LaTeX source',
  hiring: 'Hiring for a role?', write: 'Write to me',

  name: 'Neel Banker',
  role: 'Technical Architect',
  scope: 'Frontend, backend, mobile, DevOps, AI and blockchain',
  line: 'Neel Banker is a technical architect who builds products end to end, from the first screen to the servers behind it, and grew one team from 10 to more than 50 engineers.',
  contact: {
    phone: '+91 90331 25898', email: TABLE.email, location: 'Ahmedabad, Gujarat, India',
    linkedin: 'https://www.linkedin.com/in/neelbanker', github: 'https://github.com/bankerneel', site: 'https://neelbanker.com',
  },
  headings: {
    profile: 'Profile', jobs: 'Experience', projects: 'Selected projects', skills: 'Skills',
    education: 'Education', awards: 'Awards', talks: 'Talks', learning: 'Courses', languages: 'Languages',
  },
  profile:
    'I spent more than seven years on production blockchain systems, and now I build AI products. I work across frontend, backend, mobile, DevOps, AI and blockchain. I’m open to technical architecture and engineering leadership roles anywhere.',

  jobs: [
    {
      company: JOBS[0].company, place: 'Remote', href: 'https://hashirai.com',
      roles: [{
        title: JOBS[0].title, start: JOBS[0].start, end: JOBS[0].end,
        lines: [
          { text: 'I own system design and technical direction for a tamper-evident record of what AI agents did and why, made for regulated companies.', topics: ['architecture', 'ai', 'leading'], page: true },
          { text: 'I designed the data pipeline that turns raw, unstructured AI activity from an SDK and a desktop app into one standard record.', topics: ['architecture', 'ai', 'product'], page: true },
          { text: 'I design for privacy and security first, across AI models and vendors, backend services and SDKs.', topics: ['architecture', 'ai', 'product'], page: true },
        ],
      }],
    },
    {
      company: JOBS[1].company, place: 'Pune and remote', href: '/projects',
      roles: [{
        title: JOBS[1].title, start: JOBS[1].start, end: JOBS[1].end,
        lines: [
          { text: 'I run architecture and delivery for several live platforms: Ethereum Layer 2, cross-chain systems, custody and payments.', topics: ['architecture', 'leading', 'blockchain'], page: true },
          { text: 'I led an OP Stack Layer 2 with its bridge and the oracle between the two chains, for a live token launch (Project Ember).', topics: ['architecture', 'leading', 'blockchain'], page: true },
          { text: 'I delivered a production wallet on Fireblocks where users hold their own keys (Project Harbor).', topics: ['product', 'blockchain'], page: true },
          { text: 'I built AI products: mentor matching that explains each pick (Project Beacon), an agent that drafts posts and waits for a yes (Project Herald) and document answers with no internet (Project Enclave).', topics: ['ai', 'product'], page: true },
          { text: 'I built pipelines that extract mentors’ skills and match them to mentees, with RAG on Google Vertex AI and Weaviate, for a platform used by 50+ schools and colleges.', topics: ['ai', 'product', 'architecture'], page: true },
          { text: 'I compared two custody providers on the same workload. Security was equal, so I recommended the one at about $23,000 a year instead of $52,000 (Project Scales).', topics: ['architecture', 'blockchain'] },
          { text: 'I connected Solana apps to Node.js backends, AWS and EVM contracts in six weeks.', topics: ['product', 'devops', 'blockchain'] },
          { text: 'I set the engineering standards for security, compliance and reliability, mentor engineers and take part in senior hiring.', topics: ['leading'], page: true },
          { text: 'I brought AI-assisted engineering into daily work, with several models and vector databases, while keeping our standards.', topics: ['ai', 'leading'] },
        ],
      }],
    },
    {
      company: JOBS[2].company, place: 'Ahmedabad, India', href: 'https://www.solulab.com',
      roles: [
        {
          title: JOBS[2].promotion, start: JOBS[2].fold, end: JOBS[2].end,
          lines: [
            { text: 'I built the blockchain team from 10 to more than 50 engineers and set its standards for security, documentation and code quality.', topics: ['leading'], page: true },
            { text: 'I worked on more than 40 projects in five years.', topics: ['architecture', 'leading'], page: true },
            { text: 'I won Best Team Lead of the Year in 2021 and again in 2022.', topics: ['leading'], page: true },
            { text: 'I was tech lead on DocTrace, records on Hyperledger Fabric that anyone can verify without an account.', topics: ['architecture', 'leading', 'blockchain'], page: true },
            { text: 'I advised startups and mid-sized companies on architecture for DeFi, enterprise blockchain and Web3.', topics: ['architecture', 'blockchain'] },
            { text: 'I designed and shipped platforms on Hyperledger Fabric, Ethereum, Layer 2 chains and EOSIO, including Sosh Wallet, and kept long client relationships in North America.', topics: ['architecture', 'blockchain'] },
          ],
        },
        {
          title: JOBS[2].title, start: JOBS[2].start, end: '2021-03',
          lines: [
            { text: 'I designed networks and set up public and private blockchains on AWS and Azure.', topics: ['devops', 'architecture', 'blockchain'], page: true },
            { text: 'I wrote and audited smart contracts for international clients.', topics: ['blockchain'] },
          ],
        },
      ],
    },
  ] as { company: string; place: string; href: string; roles: { title: string; start: string; end: string | null; lines: Line[] }[] }[],

  projects: [
    { name: 'Who Ate My Tokens', href: 'https://github.com/bankerneel/wamt', stack: 'Rust, SQLite, Server-Sent Events', topics: ['ai', 'product'], page: true,
      text: 'A local dashboard that shows what my AI coding agents are doing and what they cost.' },
    { name: 'Clean Code Shit', href: 'https://github.com/bankerneel/cleancodeshit', stack: 'Bash, Docker, Rust for 2.0', topics: ['devops', 'product'], page: true,
      text: 'A disk cleaner for developers that asks first. It knows 41 kinds of mess. The desktop app is in development.' },
    { name: 'Keystone Bridge', href: '/projects/keystone-fabric-polygon-bridge', stack: 'Go, Solidity, JavaScript', topics: ['architecture', 'blockchain'], page: true,
      text: 'Checks a degree on a public chain while the records stay on the university’s own network. A check takes about 16 seconds on a test network.' },
    { name: 'CredSeal', href: '/projects/credseal-credential-verification', stack: 'Hyperledger Fabric, Go, AWS EKS, Kubernetes, CouchDB', topics: ['architecture', 'devops', 'blockchain'],
      text: 'Credential checks on Hyperledger Fabric that keep the raw documents inside the issuer’s own systems.' },
    { name: 'Sentinel Audit', href: '/projects/sentinel-contract-audit', stack: 'Solidity, OpenZeppelin, Hardhat', topics: ['blockchain'],
      text: 'A review of three upgradeable contracts. I found four critical issues before mainnet.' },
    { name: 'Access Control Registry', href: '', stack: 'Solidity, Hardhat', topics: ['blockchain', 'architecture'],
      text: 'An Ethereum Improvement Proposal I wrote for one on-chain place to manage who may do what across many contracts.' },
  ] as { name: string; href: string; stack: string; topics: Topic[]; page?: boolean; text: string }[],

  skills: [
    { label: 'AI', topics: ['ai'], items: 'Claude API, Google Vertex AI, RAG, LangChain, Ollama, Llama.cpp, GPT4All, Weaviate, Chroma, multi-model workflows' },
    { label: 'Backend', topics: ['product'], items: 'Node.js, NestJS, TypeScript, Python (Django, FastAPI, Flask), Go, Rust, REST, WebSocket, microservices' },
    { label: 'Frontend and mobile', topics: ['product'], items: 'React, Next.js, Angular, Flutter, Tailwind CSS' },
    { label: 'DevOps and cloud', topics: ['devops'], items: 'AWS (EKS, S3, CloudFront, CloudHSM, IAM), GCP, Azure, Docker, Kubernetes' },
    { label: 'Blockchain', topics: ['blockchain'], items: 'Hyperledger Fabric, Hyperledger Besu, Ethereum, Solidity, OP Stack, Arbitrum, Polygon, Solana, Bitcoin (BDK), EOSIO, SKALE' },
    { label: 'Custody and wallets', topics: ['blockchain', 'architecture'], items: 'Fireblocks, BitGo, WalletConnect, AWS CloudHSM, GCP Cloud HSM' },
    { label: 'Databases', topics: ['product'], items: 'PostgreSQL, MongoDB, CouchDB, DynamoDB, SQLite' },
    { label: 'Tools', topics: ['product', 'devops'], items: 'Git, GitHub, GitLab, Hardhat, Truffle, Jira, Confluence' },
  ] as { label: string; topics: Topic[]; items: string }[],

  education: EDUCATION,
  medal: 'Gold medal. I studied while working full time at SoluLab.',
  paper: 'Review paper: Blockchain & Web3 in Carbon Credits',
  awards: [
    { name: 'Best Team Lead of the Year', from: 'SoluLab', year: '2021 and 2022' },
    { name: 'Gold medal, MTech in Information Technology', from: 'Rai University', year: '' },
  ],
  talks: TALKS.map(({ title, venue, youtubeUrl, poster }) => ({ title, venue, href: youtubeUrl ?? `/speaking#${poster}` })),
  learning: 'Solidity security, Ethereum internals and Rust, online, 2021 to 2022.',
  languages: 'Gujarati (native), English and Hindi (full professional proficiency)',
}
