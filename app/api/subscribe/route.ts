import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { NEWSLETTER_AUDIENCE_ID, NEWSLETTER_FROM_EMAIL, resend } from '@/lib/resend'
import { brief } from '@/lib/newsletter'

const schema = z.object({ email: z.string().email(), website: z.literal('').optional() })

export async function POST(req: NextRequest) {
  const native = req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')
  function reply(status: number) {
    const error = status === 400 ? brief.invalid : brief.error
    if (!native) return NextResponse.json(status === 200 ? { ok: true } : { error }, { status })

    // Only fixed copy appears in the script-free response. No address or result flag in the URL.
    const message = status === 200 ? brief.success + '. ' + brief.confirmation : error
    return new NextResponse(`<!doctype html><html lang="en"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>${brief.title}</title><link rel="stylesheet" href="/site/site.css">
      <main class="s"><h1>${brief.title}</h1><p role="status">${message}</p>
      <a class="btn" href="/newsletter#join">Back to the letter</a></main></html>`, {
      status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    })
  }

  const body = await (native ? req.formData().then(form => Object.fromEntries(form)) : req.json()).catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) return reply(400)
  if (!NEWSLETTER_AUDIENCE_ID) return reply(500)

  const { email } = parsed.data
  try {
    const contact = await resend.contacts.create({ email, audienceId: NEWSLETTER_AUDIENCE_ID, unsubscribed: false })
    if (contact.error || !contact.data) return reply(502)
    const welcome = await resend.emails.send({
      from: NEWSLETTER_FROM_EMAIL,
      to: email,
      subject: "You’re subscribed to The Architect’s Brief",
      html: `<p>Welcome! You’re subscribed to <strong>The Architect’s Brief</strong>.</p>
             <p>Each week I share one insight on blockchain architecture, AI × Web3 or engineering leadership.</p>
             <p>Your first issue will arrive shortly.</p>
             <p>Neel</p>`,
    })
    return reply(welcome.error || !welcome.data ? 502 : 200)
  } catch {
    return reply(502)
  }
}
