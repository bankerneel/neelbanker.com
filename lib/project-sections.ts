export function splitSections(source: string) {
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
    else if (line.trim()) throw new Error('Start a project story with a level two heading')
  }
  return sections
}
