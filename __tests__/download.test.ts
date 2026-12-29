// @vitest-environment node
import { NextRequest } from 'next/server'
import { beforeEach, expect, it, vi } from 'vitest'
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

it('keeps newsletter consent separate from PDF delivery', async () => {
  const result = await post(JSON.stringify({...input,optIn:false}))
  expect(await result.json()).toEqual({url:'/resources/blockchain-custody-guide.pdf'})
  expect(send).toHaveBeenCalledOnce()
  expect(subscribe).not.toHaveBeenCalled()
})

it('accepts a native form and redirects to the same PDF', async () => {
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
