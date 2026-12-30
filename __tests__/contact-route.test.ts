// @vitest-environment node
import { NextRequest } from 'next/server'
import { expect, it, vi } from 'vitest'
import { POST } from '@/app/api/contact/route'

const send = vi.hoisted(() => vi.fn())
vi.mock('@/lib/resend', () => ({
  CONTACT_TO_EMAIL: 'inbox@example.com', ENQUIRY_FROM_EMAIL: 'test@example.com', resend: { emails: { send } },
}))

const fields = { name:'<Test>', email:'reader@example.com', company:'', service:'Architecture Review', description:'Review this example', source:'' }
const request = (body:BodyInit) => new NextRequest('https://example.com/api/contact', { method:'POST', body })

it('rejects the trap, handles provider errors and accepts a native POST without reflecting user input',async()=>{
  expect((await POST(request(new URLSearchParams({...fields,website:'spam'})))).status).toBe(400)
  expect(send).not.toHaveBeenCalled()
  send.mockResolvedValueOnce({error:{message:'private provider error'}})
  const failure=await POST(request(JSON.stringify(fields)))
  expect(failure.status).toBe(502)
  expect(await failure.text()).not.toContain('private provider error')
  expect(send).toHaveBeenCalledTimes(1)
  send.mockResolvedValue({data:{id:'mock'}})
  const result=await POST(request(new URLSearchParams(fields)))
  expect(result.status).toBe(200)
  expect(await result.text()).not.toContain(fields.email)
  expect(send).toHaveBeenCalledTimes(3)
  expect(send.mock.calls[1][0].html).toContain('&lt;Test&gt;')
})

it('names the service in the thank-you, except when none was picked',async()=>{
  send.mockReset().mockResolvedValue({data:{id:'mock'}})
  await POST(request(JSON.stringify(fields)))
  expect(send.mock.calls[1][0].html).toContain('your message about <strong>Architecture Review</strong>.')
  await POST(request(JSON.stringify({...fields,service:'Not sure yet'})))
  expect(send.mock.calls[2][0].subject).toContain('Not sure yet')
  expect(send.mock.calls[3][0].html).toContain('received your message.')
  expect(send.mock.calls[3][0].html).not.toContain('Not sure yet')
})
