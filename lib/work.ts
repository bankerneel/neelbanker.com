export const work = {
  title: 'Work with me',
  description: 'Work with me on a call, a smart contract audit, an architecture review or as your fractional CTO. I’m also open to roles.',
  heading: 'Work with me',
  summary: 'Some jobs need one good call. Others need someone beside you every week. Turn the dial and see what fits.',
  scope: 'I work across frontend, backend, mobile, DevOps, AI and blockchain.',
  dial: 'How closely should we work?',
  get: 'You get',
  hiring: 'Hiring for a role?',
  roles: 'I’m open to technical architecture and engineering leadership roles anywhere, full-time or long-term. Principal architect, staff-plus, CTO-track and senior distributed systems roles are all a good fit.',
  teams: 'I help most where architecture, delivery and several teams have to work together.',
  book: 'Book a call',
  prep: 'Pick a time below. I send a short prep doc after you book, so we start with context.',
  calendar: 'Calendar not loading?', open: 'Open it on Cal.com',
  write: 'Write to me', enquire: 'Or write to me',
  brief: 'Best for audits, reviews, longer work or a role. Tell me what you’re building and what’s in the way.',
  mail: 'Rather use your own mail?',
  links: [['/projects','See the projects'],['/writing','Read my writing']],
  roleLinks: [['/resume','Read my resume'],['/about','About me']],
}

export const services = [
  {
    id:'call', stop:'One call', title:'1:1 strategy call', option:'1:1 Strategy Call',
    text:'Bring one hard question. We spend 45 minutes on it, and I read up before we start.',
    label:'Good for', detail:'Architecture questions, choosing a stack, hiring advice',
    items:['A 45-minute video call','A short prep doc before it','Written notes after'],
    button:'Pick a time', href:'#book',
  },
  {
    id:'audit', stop:'One contract', title:'Smart contract audit', option:'Smart Contract Audit',
    text:'I read your Solidity contracts before they go to mainnet and look for what could go wrong.',
    label:'I check', detail:'Reentrancy, access control, upgrade risks, oracles and missing events',
    items:['A written audit report','A 60-minute call to go through it','A checklist of fixes'],
    button:'Write to me about an audit', href:'#enquire',
  },
  {
    id:'review', stop:'One system', title:'Architecture review', option:'Architecture Review',
    text:'I read your code, map how the system fits together and write down what I’d change first.',
    label:'Good for', detail:'Blockchain and backend systems that got hard to change',
    items:['A written architecture report','A 90-minute walkthrough','Recommendations, ranked by priority'],
    button:'Write to me about a review', href:'#enquire',
  },
  {
    id:'cto', stop:'Every month', title:'Fractional CTO', option:'Fractional CTO / Advisor',
    text:'For startups that need senior technical leadership but not a full-time hire. We talk every week, and I help with the big decisions.',
    items:['A 60-minute call every week','Slack in between','Help with architecture and hiring decisions'],
    note:'I keep it to a few teams, so yours gets real time.',
    button:'Write to me about this', href:'#enquire',
  },
]
export const options = [...services, {id:'role',title:'Leadership / recruiter enquiry',option:'Leadership / Recruiter Enquiry'}, {id:'unsure',title:'Not sure yet',option:'Not sure yet'}]
export function serviceOption(id: string | null) {
  return options.find(item => item.id === id && id !== 'unsure')?.option ?? ''
}
export const sheet = {
  name:'Name', email:'Email', company:'Company / Project', service:'Which service interests you?',
  description:"Brief description of what you’re building", source:'How did you hear about me?',
  select:'Select a service', send:'Send message →', sending:'Sending…',
  error:'Something went wrong. Try again or email me directly.',
  received:'Message received', thanks:'Thanks for writing.',
}
export const badge = {
  name:'Neel Banker', title:'Technical architect', company:'Your company',
  label:'Your company’s name', hint:'It only changes the badge.',
}
export const machine = {
  name:'YOUR SYSTEM', layers:['FRONTEND','MOBILE','BACKEND','AI','BLOCKCHAIN','DEVOPS'],
  checks:['Reentrancy','Access control','Upgrades','Oracles','Missing events'],
  first:'fix first', time:'45 min', weeks:['W1','W2','W3','W4'],
}
