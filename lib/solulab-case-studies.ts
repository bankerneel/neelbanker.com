// SoluLab publishes these case studies; Neel is not under NDA with SoluLab, so
// they carry the real product names (2026-09-27). DocTrace leads: Neel rates it
// among his best work. Every href returned 200 on 2026-09-27.
//
// The static homepage carries its own copy of this list (public/home/index.html, #cases), because it is
// plain HTML. Change both: __tests__/lib/solulab-case-studies.test.ts fails when they differ.
export const CASE_STUDY_BASE = 'https://www.solulab.com/case-study/'
export const SOLULAB_CASE_STUDIES = [
  { name: 'DocTrace', what: 'File-less records on Hyperledger Fabric', path: 'doctrace-blockchain-document-management', favourite: true },
  { name: 'Aladin', what: 'DPoS blockchain and dApp marketplace', path: 'aladin' },
  { name: 'XinFin', what: 'Virtual-reality NFT marketplace', path: 'xinfin-nft-marketplace' },
  { name: 'Sosh', what: 'Hyperledger group wallet', path: 'blockchainwallet' },
  { name: 'AnRKeyX', what: 'DeFi gaming studio', path: 'anrkeyx' },
  { name: 'Tangible Gold', what: 'Gold and silver tokens redeemable for delivery', path: 'tangible-gold' },
  { name: 'MultiVAC', what: 'NFT marketplace for crypto trading', path: 'multivac-a-next-gen-nft-marketplace-for-crypto-trading' },
  { name: 'Alacrity', what: 'User-friendly next-gen blockchain', path: 'alacrity-your-next-generation-user-friendly-blockchain' },
  { name: 'Cloud 9', what: 'Crowdfunding and ICO marketplace', path: 'cloud-9-remodeling-the-way-of-crowdfunding' },
  { name: 'NFTY', what: 'Reputation token for NFT marketplaces', path: 'nfty-a-token-for-promoting-quality-in-nft-marketplaces' },
  { name: 'Liquid Craft', what: 'NFT marketplace for craft spirits', path: 'an-nft-marketplace-revolutionizing-the-beverage-industry' },
  { name: 'SportVerse', what: 'Cross-chain sports metaverse', path: 'sportverse-a-cross-chain-metaverse-revolutionizing-the-gaming-space' },
  { name: 'EnverX', what: 'Carbon-credit marketplace', path: 'enverxug' },
  { name: 'Morpheus.Network', what: 'Supply-chain compliance SaaS', path: 'morpheus-network' },
  { name: 'Borrowland', what: 'Crypto lending and borrowing', path: 'borrowland' },
  { name: 'Mogul', what: 'Fractional real-estate investing', path: 'mogul' },
]
