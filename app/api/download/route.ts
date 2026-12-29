import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { NEWSLETTER_AUDIENCE_ID, NEWSLETTER_FROM_EMAIL, resend } from '@/lib/resend'
import { getAllResourceMeta } from '@/lib/mdx'

const schema = z.object({
  email: z.string().email(),
  optIn: z.boolean(),
  slug: z.string().min(1),
})

export async function POST(req: NextRequest) {
  const start = Date.now()
  const requestId = req.headers.get('x-vercel-id') ?? undefined

  console.log(JSON.stringify({ level: 'info', msg: 'start', route: '/api/download', requestId }))

  try {
    const native = req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')
    const form = native ? await req.formData() : null
    const body = form ? {
      email: form.get('email'), slug: form.get('slug'), optIn: form.get('optIn') === 'on',
      website: form.get('website'),
    } : await req.json()
    if (body?.website) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const { email, optIn, slug } = parsed.data
    const resources = getAllResourceMeta()
    const resource = resources.find((r) => r.slug === slug)

    if (!resource) {
      return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
    }

    if (resource.comingSoon) {
      return NextResponse.json({ error: 'This guide is coming soon.' }, { status: 409 })
    }

    // Optionally subscribe to newsletter (explicit opt-in only — GDPR compliant)
    if (optIn && NEWSLETTER_AUDIENCE_ID) {
      await resend.contacts.create({
        email,
        audienceId: NEWSLETTER_AUDIENCE_ID,
        unsubscribed: false,
      }).catch(() => null) // Don't block download on subscribe failure
    }

    // Send download link by email
    const { error } = await resend.emails.send({
      from: NEWSLETTER_FROM_EMAIL,
      to: email,
      subject: `Your download: ${resource.title}`,
      html: `<p>Thanks for downloading <strong>${resource.title}</strong>.</p>
             <p><a href="https://neelbanker.com${resource.fileUrl}">Click here to download</a></p>
             <p>Neel</p>`,
    })

    if (error) throw new Error('Delivery failed')
    if (native) return NextResponse.redirect(new URL(resource.fileUrl, req.url), 303)
    console.log(JSON.stringify({ level: 'info', msg: 'done', route: '/api/download', slug, ms: Date.now() - start }))
    return NextResponse.json({ url: resource.fileUrl })
  } catch (err) {
    console.error(JSON.stringify({
      level: 'error',
      msg: 'failed',
      route: '/api/download',
      error: err instanceof Error ? err.message : String(err),
      ms: Date.now() - start,
    }))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
