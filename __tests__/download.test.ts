// @vitest-environment node
import { NextRequest } from 'next/server'
import { beforeEach, expect, it, vi } from 'vitest'
import * as mdx from '@/lib/mdx'
import { POST } from '@/app/api/download/route'

const {send, subscribe} = vi.hoisted(() => ({
  send: vi.fn().mockResolvedValue({error:null}),
  subscribe: vi.fn().mockResolvedValue({}),
}))

vi.mock('@/lib/resend', () => ({
  NEWSLETTER_AUDIENCE_ID:'test',
  NEWSLETTER_FROM_EMAIL:'test@example.com',
  resend:{emails:{send},contacts:{create:subscribe}},
}))

const input = {email:'reader@example.com',slug:'blockchain-custody-guide'}
function post(body:BodyInit) {
  return POST(new NextRequest('https://example.com/api/download', {method:'POST',body}))
}
beforeEach(() => vi.clearAllMocks())

it.each(mdx.getAllResourceMeta().filter(book => book.comingSoon))('blocks $slug before either Resend call', async ({slug}) => {
  for (const body of [JSON.stringify({...input,slug,optIn:true}),new URLSearchParams({...input,slug,optIn:'on'})]) {
    const result = await post(body)
    expect(result.status).toBe(409)
    expect(await result.json()).toEqual({error:'This guide is coming soon.'})
  }
  expect(send).not.toHaveBeenCalled()
  expect(subscribe).not.toHaveBeenCalled()
})

function publish() {
  const books = mdx.getAllResourceMeta().map(book => ({...book,comingSoon:undefined}))
  vi.spyOn(mdx,'getAllResourceMeta').mockReturnValueOnce(books)
}

it('keeps newsletter consent separate from PDF delivery', async () => {
  publish()
  const result = await post(JSON.stringify({...input,optIn:false}))
  expect(await result.json()).toEqual({url:'/resources/blockchain-custody-guide.pdf'})
  expect(send).toHaveBeenCalledOnce()
  expect(subscribe).not.toHaveBeenCalled()
})

it('accepts a native form and redirects to the same PDF', async () => {
  publish()
  const result = await post(new URLSearchParams({...input,optIn:'on'}))
  expect(result.status).toBe(303)
  expect(result.headers.get('location')).toBe('https://example.com/resources/blockchain-custody-guide.pdf')
  expect(subscribe).toHaveBeenCalledOnce()
})

it('rejects a filled honeypot and invalid consent before delivery', async () => {
  expect((await post(new URLSearchParams({...input,website:'spam'}))).status).toBe(400)
  expect((await post(JSON.stringify({...input,optIn:'true'}))).status).toBe(400)
  expect(send).not.toHaveBeenCalled()
  expect(subscribe).not.toHaveBeenCalled()
})
