import { ROLE_BY_EMPLOYER } from './roles'
import { getProjectBySlug } from './mdx'
import { splitSections } from './project-sections'
import { CASE_STUDY_BASE, SOLULAB_CASE_STUDIES } from './solulab-case-studies'

export const kinds = {
  wallets: 'Wallets', chains: 'Chains', contracts: 'Contracts and tokens', ai: 'AI',
  platforms: 'Platforms', tools: 'Developer tools', leadership: 'Leadership',
}
export const companies = { hashirai: 'Hashirai', 'tech-alchemy': 'Tech Alchemy', solulab: 'SoluLab', personal: 'My own', freelance: 'Freelance' }
export const roles = {
  hashirai: 'Technical Architect', 'tech-alchemy': ROLE_BY_EMPLOYER['Tech Alchemy'],
  solulab: ROLE_BY_EMPLOYER.SoluLab, personal: ROLE_BY_EMPLOYER.Personal, freelance: ROLE_BY_EMPLOYER.Freelance,
}
type Kind = keyof typeof kinds
type Company = keyof typeof companies
type Address = readonly [string, string, readonly Kind[], string]
export const stories = [
  ['Herald','herald-social-post-agent',['ai'],"An agent that drafts a founder’s posts and waits for a yes"],
  ['Scales','scales-custody-evaluation',['wallets','leadership'],'Fireblocks against BitGo, with the real costs'],
  ['Clean Code Shit','clean-code-shit',['tools'],'A disk cleaner that asks before it deletes'],
  ['Who Ate My Tokens','wamt-token-observability',['tools','ai'],'Shows which coding agents are using your tokens'],
  ['Beacon','beacon-ai-mentoring',['ai','platforms','leadership'],'Matches people with mentors, with AI help'],
  ['Coffer','coffer-token-vault',['contracts'],'A token vault that can be upgraded on Ethereum and Base'],
  ['Enclave','enclave-offline-doc-qa',['ai'],'Answers questions about documents with the network unplugged'],
  ['Relay','relay-marketplace-platform',['platforms','leadership'],'Ordering and delivery for many restaurants'],
  ['Forge','forge-product-system',['leadership'],'The product plan before anyone writes code'],
  ['Harbor','harbor-embedded-wallet',['wallets','leadership'],'A wallet inside another app, built on Fireblocks'],
  ['StayWise','staywise-hotel-recommendations',['ai'],'Finds a hotel from a sentence'],
  ['CredSeal','credseal-credential-verification',['chains','leadership'],'Checks a certificate without storing it on the chain'],
  ['Sentinel Audit','sentinel-contract-audit',['contracts','leadership'],'Four critical bugs found before launch'],
  ['Keystone Bridge','keystone-fabric-polygon-bridge',['chains','contracts'],'Links a private chain to a public one'],
  ['Vector','vector-presale-dapps',['platforms','contracts'],'Token sales and apps around a wallet'],
  ['Orbit','orbit-presale-crm-dapps',['platforms','contracts','leadership'],'A token sale, its customer system and apps'],
  ['Pulse','pulse-move-to-earn',['contracts','platforms','leadership'],'A fitness app that rewards movement'],
  ['Atlas','atlas-multichain-wallet',['wallets','leadership'],'One wallet for Bitcoin, Ethereum and other chains'],
  ['Ember','ember-op-stack-l2',['chains','contracts','leadership'],'An Ethereum layer 2 chain with its own bridge'],
  ['Ignite','ignite-ido-platform',['contracts','platforms','leadership'],'A token launch platform that also takes cards through Stripe'],
  ['Canopy Chain','canopy-custom-evm-chain',['chains'],'A blockchain with its own way of agreeing'],
  ['DocTrace','doctrace-fabric-documents',['chains','platforms','leadership'],'Certificates and permits anyone can check'],
] as const satisfies readonly Address[]
export type Sign = typeof stories[number][0] | 'Hashirai'
export type Place = {
  number: number; name: string; slug: string; href: string; company: Company; year: string
  street: string; kinds: readonly Kind[]; description: string; sign?: Sign; floors: number; stack: string[]
}
const site: Place = {
  name: 'Hashirai', sign: 'Hashirai', slug: 'hashirai', number: 1, company: 'hashirai',
  street: '2026', year: 'now', kinds: ['ai'], href: 'https://hashirai.com', stack: [], floors: 1,
  description: "I’m building this now: a tamper-evident record of what AI agents did and why.",
}

export const quarter = 'SoluLab quarter, 2019 to 2024'
export function city(): Place[] {
  const places = stories.map(([name,slug,kinds,description], i): Place => {
    const { employer, date, content, stack } = getProjectBySlug(slug)
    if (!employer) throw new Error('Missing project employer for '+slug)
    const company = employer === 'Tech Alchemy' ? 'tech-alchemy' : employer === 'Personal' ? 'personal' : employer === 'Freelance' ? 'freelance' : 'solulab'
    const year = date.slice(0,4)
    return {
      name, slug, kinds, description, company, year, stack, sign: name, number: i+2,
      href: '/projects/'+slug, floors: splitSections(content).length, street: company === 'solulab' ? quarter : year,
    }
  })
  const terrace = SOLULAB_CASE_STUDIES.slice(1).map(({name, what, path}, i): Place => ({
    name, slug: path, href: CASE_STUDY_BASE+path+'/', number: places.length+2+i,
    description: what, company: 'solulab', year: '', street: quarter, floors: 1, stack: [],
    kinds: name === 'Aladin' ? ['chains','platforms'] : name === 'Alacrity' ? ['chains'] :
      name === 'Sosh' ? ['wallets'] : ['Tangible Gold','NFTY'].includes(name) ? ['contracts'] : ['platforms'],
  }))
  return [site, ...places, ...terrace]
}

export function destination(p: Place) {
  return p.href.startsWith('https:') ? { href:p.href, target:'_blank', rel:'noopener' } : { href:p.href }
}
