import { test, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { getAllArticleMeta } from '@/lib/mdx'
import { scenes } from '@/components/site/writing/scenes'
import { Lens } from '@/components/site/writing/lens'

test.each(getAllArticleMeta())('nested lens for $slug',article=>{
  const {depths}=scenes[article.slug]
  expect(depths[0]).toEqual({x:0,y:0,size:600})
  depths.slice(1).forEach(({x,y,size},i)=>{
    expect(size).toBeLessThan(depths[i].size)
    expect(x).toBeGreaterThanOrEqual(depths[i].x)
    expect(y).toBeGreaterThanOrEqual(depths[i].y)
    expect(x+size).toBeLessThanOrEqual(depths[i].x+depths[i].size)
    expect(y+size).toBeLessThanOrEqual(depths[i].y+depths[i].size)
  })
  const svg=renderToStaticMarkup(<Lens article={article}/>)
  expect(svg).toContain('viewBox="0 0 600 600"')
  for(const attr of svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)) expect(attr[1]).toMatch(/^(none|var\(--ln-\w+\))$/)
  expect(svg).not.toMatch(/#[a-f\d]{3}|rgba?\(|hsla?\(/i)
})
