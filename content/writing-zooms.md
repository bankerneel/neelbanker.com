<!--
The short texts for the Writing pages. One place for all of them.

Every article has one sentence. Articles longer than two minutes also have a shorter version, written part by part:
each ### heading repeats a ## heading of the article, so changing the zoom keeps the reader’s place. “### Start” is the
text before an article’s first heading. A part with no short text is left out of the shorter version.
These texts may only say what the article itself says. When an article changes, read its texts here again.
-->

## why-i-built-who-ate-my-tokens

I hit Claude’s 5-hour limit after running 21 threads in a day and couldn’t tell which one had used the most, so I built a local dashboard that shows me.

### Start

At 18:26 I hit Claude’s 5-hour limit. I’d run 21 threads in T3 Code that day and couldn’t tell which one had used the most, because `/usage` only showed me the account total. I wanted to see HQ, my one pinned thread, then the threads it launched and the subagents under each one, with the model each was running and what it had used today.

### A Night and a Day

I built it in a night and a day, as one Rust binary serving one page. It opens the local records in read-only mode and takes only metadata such as times, models and token counts. Message content stays out. One review caught the project totals silently dropping my two biggest days: the view showed $501 out of $1,293.

### Why the Numbers Differed

The dashboard’s own estimate said 58% while Claude’s `/usage` said 72%, because work on the web or on another device counts against the same account. It can now show Claude Code’s own percentages beside the local estimate. The account numbers tell me how much work to start. The local breakdown tells me which thread to look into.

### What I Check During the Day

I look at the 5-hour meter before I start a batch, and at the weekly one too. By the end of the day I’m more interested in the history: today against yesterday, the week, and 30 days by model family. I’ve started opening fresh threads when I switch tasks, and I try to answer a waiting thread while its cache is still warm.

### The Other Cockpits

I think of Orca and Herdr as cockpits and wamt as a fuel gauge. I watched videos of both before I chose T3 Code, and I haven’t used either hands-on. Orca already does some of the gauge work, and Herdr keeps its terminal panes alive when the client disconnects. I’d keep wamt open beside whichever cockpit I preferred.

## running-t3-code-like-a-kitchen-brigade

I run coding agents like a kitchen: one thread plans, a lead runs each batch, every build gets its own worktree, and nothing merges until a separate review has checked the actual head.

### Start

The first CLI deploy of a new Vercel project landed in production even though I passed `--environment preview`. Now I check where a first deploy actually landed before I share the address. I use the same discipline with agents: when a child reports that a pull request is ready, a separate thread checks the actual head before I merge.

### Who Does What

One pinned thread is HQ, where Claude helps me plan, writes the briefs and verifies the work. Codex takes a batch as the lead, splits it into tasks and reviews them. OpenCode with Hy4 Flash Free does most of the building. For build work it’s one task, one child, one branch and one pull request, so I can review or revert one change at a time. The merge decision stays with me.

### Inventory Before the Build

Before the build, a child does a read-only inventory: the trunk head, the open pull requests and the work already in flight. A short table is enough to keep two briefs from claiming the same file.

### Give the Child a Complete Brief

A new child starts without the planning conversation. Its brief needs the goal, the base branch, the files in scope, the rules, what counts as done and when to stop for a decision. I spell out what to send back too, and ask it to keep what it verified apart from what it inferred.

### Check the Head You Plan to Merge

The lead checks the diff against the brief, then Claude checks the pull request independently. I plant a control in every audit: a marker the scan has to catch. If it goes undetected, I fix the scan before I trust a clean result. Related pull requests get checked as a pair, because two green checks against trunk tell me very little about the handoff.

### Keep the Lead’s Context Usable

At about 70% full, I have the lead write a short handoff, and I compact between tasks. A build child that passes 80% hands back its branch and notes, and the lead can brief a fresh one. If a child keeps repeating the same failed command, I stop and check the brief, because sometimes the missing piece is something I assumed everyone understood.

## three-ways-blockchain-government

When a government wants tamper-evident credentials, the question that decides the project isn’t which chain, it’s where the network lives and who is responsible for it.

### The Question Behind the Question

Everyone asks which blockchain first. What decides the project is where the network lives. The core design stays the same: a permissioned Hyperledger Fabric network that stores only credential hashes, never raw personal data.

### Tier 1: API Gateway

The network runs in the cloud and the government system calls a verification API, for about $5K to $10K a month. It’s the fastest way to prove value, but the government is trusting an external operator.

### Tier 2: Hybrid

Shared infrastructure, with the state held inside the government’s own cloud network, for about $25K to $50K a month. It’s enough control to satisfy audit. The complexity moves into governance.

### Tier 3: On-Premise

The full network inside the government data centre, for $100K+ to set up. Maximum sovereignty, and a government IT team that has to operate all of it.

### How I’d Choose

Start at Tier 1 unless a regulation rules it out, and move up when the need is concrete. Keep personal data off the ledger and plan who can see what up front, and the next tier is a move rather than a rebuild.

## ai-as-decision-support

Let the AI suggest and explain why, but keep every decision in a boring core that has to be right every time.

## utxo-vs-account-wallet-design

Bitcoin has no balances, only chunks of value you spend whole, so the chunks a wallet picks decide both its users’ fees and their privacy.

### Two Ways to Keep a Balance

Ethereum keeps a number next to each account. Bitcoin has unspent outputs: chunks of value that can each be spent once, and always whole. A “balance” is just the sum of the ones your keys can spend.

### What Changes When You Build the Wallet

The outputs you pick set the size of the transaction, and so the fee. They set the privacy too, because spending several together links them publicly to one owner. A wallet that received many small payments carries a hidden cost.

### How We Handled It in a Multi-Chain Wallet

On a wallet I architected for Bitcoin and the EVM chains, the rule was don’t hand-roll Bitcoin. We used the Bitcoin Dev Kit, and kept the two paths as deliberately different code behind one experience.

### The Trick That Saved Real Money: Consolidate When Fees Are Low

When fees drop below a threshold, the backend merges small outputs into larger ones. Users pay a little when block space is cheap, so they don’t pay a lot when they’re in a hurry.

### What Ethereum Engineers Should Unlearn

A balance is derived, not stored. A send is something you construct, not a function you call. And every input you add says something public about the owner.

## local-llm-document-qa

If a document can’t leave the building, run every step of the question answering offline, and spend your time on how you split the text, not on the model.

### Why “Private AI” Usually Isn’t

Some documents aren’t allowed to leave the building, and most “private AI” products still phone home somewhere. The only setup I trust makes no network call after the models are downloaded.

### The Pipeline

It’s a standard retrieval pipeline with every stage running locally: split the text, embed it, store it, find the closest pieces and let a local model answer from them.

### Ingestion: Where the Quality Actually Comes From

This is the part to obsess over. The overlap between chunks stops a key sentence being cut in half. If I had to split tuning time, I’d spend 80% of it here.

### Inference on the CPU

Mistral 7B, quantised, fits in 8 GB of RAM and runs without a GPU. “Answer based only on the context below” keeps it from filling gaps with confident guesses.

### What It Costs in Latency

About 8 seconds a question on a MacBook M1, about 2 on an RTX 3080. If a team is going to query all day, put it on a GPU.

### When to Outgrow It

At around ten million chunks, move to a dedicated vector database. And test “private” by unplugging the network cable. If the pipeline still works, it’s private.

## fabric-is-not-a-database

Hyperledger Fabric gets easier once you stop treating it like a database and see it as a network of organisations that have agreed to share a set of rules.

### The Mistake Everyone Makes First

Engineers from Web2 usually arrive with a database in their head, and that works for about a week. Then a write needs endorsements from other organisations, and adding a field means an upgrade that three parties have to approve. That’s Fabric telling you what it is: a network of organisations that share a set of rules. On DocTrace, this was the whole lesson.

### Peers, Orderers, Channels: the Model That Actually Matters

A transaction isn’t “write a row”. Peers run the chaincode and sign the result, the ordering service agrees on the order, and every peer checks the endorsements and conflicts before it commits. So the design questions become who has to agree to this change, and who is allowed to see it.

### Channels Are Trust Boundaries, Not Tables

A channel is a separate ledger with its own membership. I split one credential system by institution type, because the trust relationships were different, not because the data was. Create a channel where a different group of organisations needs to agree.

### Chaincode Is Business Rules, Not a Data Layer

That system could issue, verify and revoke a credential. There was no “update document”, because chaincode encodes what the network has agreed is allowed to happen. Revocation is a new fact, not an edit.

### Immutable Is Not the Same as Versioned

The ledger has no idea of “the current version”. In DocTrace, each correction points to its parent and marks it obsolete. If your records can change, design the version chain before anything else.

### World State vs Ledger

The ledger is the history and the world state is the current value of each key. Rich queries run against the world state. The audit story comes from the ledger.

### Private Data Collections: Right Tool, Real Cost

They let some organisations share data while everyone else sees only a hash. The policy is set when the chaincode is deployed, so plan the access model before you write the first function.

### Keep Raw Data Off the Ledger

Store hashes and pointers, never raw personal data. That one constraint answered most compliance questions before they were asked.

### A Checklist Before You Design Anything

Ask who the organisations are, where trust changes, what is allowed to happen to each record and what must never touch the ledger. Fabric rewards teams that answer these first.

## designing-staking-contracts-that-wont-get-exploited

Staking contracts don’t usually fail because the attacker is creative, they fail because the design assumed friendly sequencing, perfect accounting or a careful operator that wasn’t there.

## data-sovereignty-blockchain-government

For government, start with what data may never leave the institution, because that decides whether the system is public, permissioned, hybrid or not a blockchain at all.

## why-i-audit-contracts-first

Auditing changed how I write contracts: I start with how the system breaks, and only then define the features.

## ai-augmented-engineering-with-claude

I use Claude to waste less time finding my way, debugging and preparing reviews, not to produce more code, and the architecture decisions stay with people.

## fireblocks-wallet-production-lessons

The hard part of a non-custodial wallet isn’t the cryptography, it’s staying honest with the user while security systems, the backend and the chain all move at different speeds.

## erc-4337-wallet-architecture

ERC-4337 turns the wallet into a contract with rules of its own, so your custody, signing and security model all need a plan for it before you’re mid-deployment.

## cross-chain-credential-verification

You can prove a degree is real on a public chain without showing it to anyone: keep the record on a private network and publish only its hash.

### The Problem

Universities want their degrees verifiable on public blockchains. Employers want to check one with a phone, with no login. But the data lives in a private Fabric network run by the university. So how do you prove something happened there without revealing what it was?

### Commit-Reveal Is the Answer

You publish the hash of a value before you reveal it, and you can’t change it afterwards. The university issues the credential on Fabric, an oracle carries the hash to a contract on Polygon, and a verifier asks that contract whether the hash is valid, revoked or not found. They learn nothing about the student unless the student chooses to share the credential.

### The Three-Transaction Flow

Issue on Fabric, relay to Polygon, verify on Polygon. It takes about 16 seconds end to end: 2 for the Fabric block, 3 for the relay and 11 for Polygon.

### The Oracle Is the Trust Assumption

The pattern is sound. The oracle is where you need to be careful. Ours was a Node.js service with a single signing key, which is fine for a proof of concept. For production it should be a committee that signs together, or a zero-knowledge proof, which needs no oracle but is much more complex.

### What Goes on Each Chain

Fabric holds the hash, the metadata and the full audit trail. Polygon holds only the hash and whether it was revoked. Personal data is stored on neither.

### The Data Sovereignty Guarantee

This is the part that matters for government credentials. The raw credential data never leaves the Fabric network. The Polygon contract stores only a hash, though our version also sent the salt along, and I’d keep that private next time.

### What I’d Do Differently

I’d generate the random salt in the institution’s own system, so it never appears in any event. For high-value credentials I’d wait for more confirmations. And there’s a window, seconds to minutes, where a revoked credential still appears valid on the public chain. For something like a medical licence you’d want near-instant revocation.

### The Wider Pattern

It works anywhere you need public checking, private data and an audit trail: supply chains, pharmaceutical batches, legal documents. Same pattern, different domain.

## ai-agents-on-chain

An AI agent can act on-chain safely when it never holds the private key and a policy or a person approves what it submits.

## taking-over-mid-sprint

When you take over a sprint halfway, read and listen before you touch anything, make one useful change, and save the bigger improvements for the next sprint.

## l2-chains-after-deployment

Deploying an L2 takes a week, but keeping its sequencer, bridge, oracle and L1 posting healthy is engineering that never stops.

### The Deployment Is the Easy Part

You can have a working L2 testnet in a day, because OP Stack has excellent documentation and production-tested tooling. The gap is between “it works in staging” and “it works under production load with real money.” This is what I’ve learned running a production OP Stack chain.

### The Sequencer Is a Single Point of Failure

A standard deployment has one sequencer. For practical purposes, when it’s down, the chain is down. It needs redundant infrastructure, careful failover and alerts on every metric. Ours runs on Kubernetes and restarts when blocks stop. That handles a crash. It doesn’t handle the harder case, where the sequencer keeps running and produces invalid batches.

### L1 State Posting Is Not Free

Every batch you post to L1 costs real ETH, and the cost moves with gas prices, volume and blob prices. If the batcher runs out, posting stops. Top it up automatically and alert when the balance drops.

### The Bridge Is Your Highest-Risk Component

The bridge holds user funds, so it’s a target. Audit it, cap withdrawals per day, monitor them in real time and keep a way to pause. Know how to use that pause before you need it.

### Oracle Design Is an Architecture Decision

Chainlink may not support a new L2 yet, and thin pools are easy to manipulate. On the chain I worked on, we used signed prices from two independent providers and accepted one only when both agreed within a threshold. It’s not as good as Chainlink but it’s better than a single price source.

### The Challenge Period Is 7 Days

Withdrawing to L1 takes 7 days by default, which gives verifiers time to challenge a bad state. It’s by design, and it’s terrible UX. Liquidity providers can front the funds for a fee.

### Monitoring What Matters

You need to know immediately if blocks stop, posting falls behind, bridge volume looks wrong or a wallet runs low. Set it up before launch. You will not have time during an incident.

### The Takeaway

Running an L2 is operating infrastructure at the reliability bar of a financial system. Unless you have a specific reason to own the sequencer and the chain parameters, an existing chain wins. If you do run your own, plan the operations before you launch.

## leading-blockchain-team-growth

What works for a team of 10 won’t work at 50, so write things down, spread the technical judgment and build the next structure before you need it.

### The Context

At SoluLab I led a blockchain engineering team that grew from 10 people to over 50. We built custom platforms for clients, so people needed specialist knowledge and the ability to switch between very different projects. These are the things I wish I’d known at the start.

### Hiring: What Actually Signals Blockchain Competence

Look for general engineering quality first, then honesty about trade-offs, and only then blockchain depth. The domain knowledge is learnable. I look for people who can say when not to use a blockchain. One red flag: they can explain how things work but not what could go wrong.

### The 10-to-20 Transition: Building the Foundation

At 10 people, context is shared without trying. By 20 that breaks down. You need written technical standards, explicit ownership for the 2am problem, and an engineer who can set technical direction. Find that person early.

### The 20-to-50 Transition: What Breaks

Knowledge splits into silos, debt grows where you can’t see it, and communication costs compound: 45 channels between 10 people, 1,225 between 50. You can’t solve that with meetings. You solve it with clear ownership and by writing things down. We documented every significant architecture decision with its context and reasoning.

### Technical Direction at Scale

At 50 people, one lead can’t review every significant decision. What worked for us was a small guild of 4 to 5 senior engineers with the authority to set standards and make decisions that cross teams. The leader’s job shifts to creating the conditions for others to make good ones.

### The Hardest Part: Senior-Level Attrition

Pay has to be competitive, but the engineers who stay have real ownership, keep learning and trust the technical direction. The ones who leave feel like they’re implementing tickets without understanding why. Giving senior engineers something real to own is worth more than almost any other lever.

### What I’d Do Differently

Write the decisions down from day one. Hire a technical writer earlier. Be more explicit about promotion criteria. The biggest mistake is assuming that what worked at 10 will work at 50.
