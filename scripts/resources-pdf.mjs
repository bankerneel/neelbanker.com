// Requires Playwright Chromium. Run from the repository root.
import { readdirSync, readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import matter from 'gray-matter'
import { compileMDX } from 'next-mdx-remote/rsc'
import { renderToStaticMarkup } from 'react-dom/server'
import remarkGfm from 'remark-gfm'

const css = `
@font-face{font-family:Host;src:url(public/site/fonts/HostS-500.ttf)}
@font-face{font-family:Host;font-weight:bold;src:url(public/site/fonts/HostS-800.ttf)}
@font-face{font-family:Mono;src:url(public/site/fonts/JbmS-400.ttf)}
@page{size:A4;margin:18mm 19mm 22mm;
 @bottom-left{content:"neelbanker.com";font:10pt Mono}
 @bottom-right{content:counter(page);font:10pt Mono}}
body{margin:0;font:12pt/1.42 Host;color:#101116}
header{font:11pt Mono;border-bottom:2pt solid;padding-bottom:3mm}
h1{font:bold 32pt/1.03 Host;letter-spacing:-1pt;margin:7mm 0 4mm}
h2{font:bold 17pt Host;margin:5mm 0 2mm;break-after:avoid;border-left:5pt solid #193fff;padding-left:3mm}
p,ul{margin:2mm 0}ul{padding-left:6mm;break-inside:avoid}
li::marker{content:"□  ";font-family:sans-serif}
code{font:10pt Mono}
table{border-collapse:collapse;width:100%;margin:7mm 0;break-inside:avoid}
th,td{padding:3mm;border:1pt solid;text-align:left}
th{background:#95efd2}tr:nth-child(even){background:#f2f3fa}tr{break-inside:avoid}`

const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const page = await browser.newPage()
await page.goto(pathToFileURL('package.json').href)
for (const file of readdirSync('content/resources').filter(name => name.endsWith('.mdx'))) {
  const { data, content: source } = matter(readFileSync('content/resources/' + file, 'utf8'))
  const { content } = await compileMDX({source, options:{mdxOptions:{remarkPlugins:[remarkGfm]}}})
  const input = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${data.title}</title>
  <meta name="author" content="Neel Banker"><style>${css}</style>
  <header>Neel Banker</header>${renderToStaticMarkup(content)}</html>`
  await page.setContent(input)
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({path:'content'+data.fileUrl, format:'A4', printBackground:true})
}
await browser.close()
