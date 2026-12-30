export function splitSections(source: string, allowIntro = false) {
  const sections: { name: string; body: string }[] = []
  let fence = ''
  for (const line of source.split(/\r?\n/)) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
    if (marker) {
      if (!fence) fence = marker[1]
      else if (marker[1].startsWith(fence) && !marker[2].trim()) fence = ''
    }
    if (!fence && line.startsWith('## ')) sections.push({ name: line.slice(3).trim(), body: '' })
    else if (sections.length) sections[sections.length - 1].body += line + '\n'
    else if (line.trim() && allowIntro) sections.push({ name: 'Start', body: line + '\n' })
    else if (line.trim()) throw new Error('Start a project story with a level two heading')
  }
  return sections
}

export function articleSections(source: string) {
  const used = new Set<string>()
  return splitSections(source, true).map(({ name, body }) => {
    const id = headingId(name, used)
    return { id, heading: name, body }
  })
}

// Keep published fragment URLs stable when the wording of a heading changes.
const publishedIds = new Map([
  ['Peers, Orderers, Channels: the Model That Actually Matters', 'peers-orderers-channels--the-model-that-actually-matters'],
  ['Hours 1 to 4: Don’t touch the sprint', 'hour-14-dont-touch-the-sprint'],
  ['Hours 4 to 8: Build your KT checklist', 'hour-48-build-your-kt-checklist'],
  ['2. Reward maths drift', '2-reward-math-drift'],
])

export function headingId(heading: string, used: Set<string>) {
  const base = publishedIds.get(heading) || heading.toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-') || 'section'
  let id = base
  for (let i = 1; used.has(id); i++) id = base + '-' + i
  used.add(id)
  return id
}
