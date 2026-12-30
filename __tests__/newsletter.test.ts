// @vitest-environment node
import { NextRequest } from 'next/server'
import { beforeEach, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/subscribe/route'

const { send, create } = vi.hoisted(() => ({ send: vi.fn(), create: vi.fn() }))
vi.mock('@/lib/resend', () => ({
  NEWSLETTER_AUDIENCE_ID: 'test',
  NEWSLETTER_FROM_EMAIL: 'test@example.com',
  resend: { contacts: { create }, emails: { send } },
}))

const email = 'reader@example.com'
function post(body: BodyInit = JSON.stringify({email})) {
  return POST(new NextRequest('https://example.com/api/subscribe', {method:'POST',body}))
}

beforeEach(() => {
  vi.resetAllMocks()
  for (const mock of [send,create]) mock.mockResolvedValue({data:{id:'test'},error:null})
})

it('requires valid input and an empty honeypot before contacting Resend', async () => {
  for (const body of ['{', JSON.stringify({email:'invalid'}),new URLSearchParams({email,website:'spam'})]) {
    expect((await post(body)).status).toBe(400)
  }
  expect(create).not.toHaveBeenCalled()
  expect(send).not.toHaveBeenCalled()
})

it('confirms only after both operations succeed', async () => {
  create.mockResolvedValueOnce({error:'internal'})
  expect((await post()).status).toBe(502)
  expect(send).not.toHaveBeenCalled()
  send.mockRejectedValueOnce(Error('internal'))
  expect((await post()).status).toBe(502)
  send.mockResolvedValueOnce({error:'internal'})
  const failure = await post()
  expect(failure.status).toBe(502)
  expect(await failure.text()).not.toContain('internal')
  expect(await (await post()).json()).toEqual({ok:true})
  expect(create).toHaveBeenCalledWith({email, audienceId:'test', unsubscribed:false})
})

it('returns a readable result for a native submission without reflecting the address', async () => {
  const response = await post(new URLSearchParams({email,website:''}))
  const html = await response.text()
  expect(html).toContain("You're in")
  expect(html).not.toContain(email)
})
