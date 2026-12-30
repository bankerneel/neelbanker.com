import { expect, it } from 'vitest'
import { splitSections } from '@/lib/project-sections'

it('keeps headings inside both kinds of fences, including shorter nested markers',()=>{
  const code=['````sh','# a comment','## not a floor','```','## still code','````','~~~','## neither','~~~'].join('\n')
  expect(splitSections('## First\r\n'+code+'\n## Second\n### Detail')).toEqual([
    {name:'First',body:code+'\n'},{name:'Second',body:'### Detail\n'},
  ])
})
