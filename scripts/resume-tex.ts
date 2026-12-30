import { readFileSync, writeFileSync } from 'node:fs'
import { resumeTex } from '../lib/resume-tex'

const tex = resumeTex(readFileSync('scripts/resume-preamble.tex', 'utf8'))
for (const dir of ['resume', 'public/resume']) {
  writeFileSync(dir + '/neel-banker-resume.tex', tex)
}
