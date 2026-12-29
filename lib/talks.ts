export interface TalkMeta {
  title: string
  poster: 'frame' | 'chain' | 'ship'
  venue: string
  type: string
  description: string
  youtubeUrl: string
  eventUrl?: string
  topics: string[]
}

export const TALKS: TalkMeta[] = [
  {
    title: 'NFT: A New Gold Rush',
    poster: 'frame',
    venue: 'GDG Ahmedabad',
    type: 'Conference Talk',
    description:
      'I showed the Google Developer Group how a blockchain records NFT ownership. I explained what makes NFTs a speculative asset class and how they differ from the infrastructure behind them.',
    youtubeUrl: 'https://www.youtube.com/watch?v=KYRgwRG-LF8',
    eventUrl: 'https://gdg.community.dev/events/details/google-gdg-ahmedabad-presents-nft-a-new-gold-rush/',
    topics: ['NFT Standards', 'ERC-721', 'Digital Ownership', 'Blockchain Fundamentals'],
  },
  {
    title: 'Blockchain and Decentralisation',
    poster: 'chain',
    venue: 'Centre of Excellence of ICAI · Jaipur',
    type: 'Educational Session',
    description:
      'I walked accountants through the technology behind cryptocurrency, how a blockchain works and where people use it in practice.',
    youtubeUrl: 'https://www.youtube.com/watch?v=ONUzNrt9plc',
    topics: ['Consensus Mechanisms', 'Distributed Ledgers', 'Cryptocurrency', 'Use Cases'],
  },
  {
    title: 'Getting Started with Docker',
    poster: 'ship',
    venue: 'Internal Session · SoluLab',
    type: 'Technical Workshop',
    description:
      'I showed how to package a React.js app for development, staging and production with Docker and Docker Compose.',
    youtubeUrl: 'https://www.youtube.com/watch?v=rvjnvZ6utpM',
    topics: ['Docker', 'Docker Compose', 'Multi-stage Builds', 'DevOps'],
  },
]
