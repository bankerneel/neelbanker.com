import gauge from './gauge'
import pass from './pass'
import chests from './chests'
import lever from './lever'
import purse from './purse'
import drawer from './drawer'
import rules from './rules'
import jar from './jar'
import prints from './prints'
import vase from './vase'
import comb from './comb'
import clocks from './clocks'
import machine from './machine'
import rope from './rope'
import arm from './arm'
import relay from './relay'
import boat from './boat'
import rain from './rain'
import { scene, blue, gold } from './art'
export const fallback = scene(300,300,<><circle cx="300" cy="300" r="190" fill={blue}/><circle cx="300" cy="300" r="70" fill={gold}/><path d="M280 300h40m-20-20v40"/></>)
export const scenes: Record<string,typeof fallback> = {
  'why-i-built-who-ate-my-tokens': gauge,
  'running-t3-code-like-a-kitchen-brigade': pass,
  'three-ways-blockchain-government': chests,
  'ai-as-decision-support': lever,
  'utxo-vs-account-wallet-design': purse,
  'local-llm-document-qa': drawer,
  'fabric-is-not-a-database': rules,
  'designing-staking-contracts-that-wont-get-exploited': jar,
  'data-sovereignty-blockchain-government': prints,
  'why-i-audit-contracts-first': vase,
  'ai-augmented-engineering-with-claude': comb,
  'fireblocks-wallet-production-lessons': clocks,
  'erc-4337-wallet-architecture': machine,
  'cross-chain-credential-verification': rope,
  'ai-agents-on-chain': arm,
  'taking-over-mid-sprint': relay,
  'l2-chains-after-deployment': boat,
  'leading-blockchain-team-growth': rain,
}
