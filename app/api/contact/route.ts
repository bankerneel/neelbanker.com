import { NextRequest, NextResponse } from 'next/server'
import { contactFormSchema } from '@/lib/contact-schema'
import { CONTACT_TO_EMAIL, ENQUIRY_FROM_EMAIL, resend } from '@/lib/resend'

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export async function POST(req: NextRequest) {
  const native = req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')
  function reply(status: number, message: string) {
    if (!native) return NextResponse.json(status === 200 ? { ok: true } : { error: message }, { status })
    return new NextResponse(`<!doctype html><html lang="en"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Work with me | Neel Banker</title><link rel="stylesheet" href="/site/site.css">
      <main class="s"><h1>Work with me</h1><p role="status">${message}</p>
      <a href="/work-with-me#enquire">Back to the form</a></main></html>`,
      { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })
  }
  try {
    const body = await (native ? req.formData().then(data => Object.fromEntries(data)) : req.json()).catch(() => null)
    const parsed = contactFormSchema.safeParse(body)

    if (!parsed.success || body.website) {
      return reply(400, 'Please fill all required fields correctly.')
    }

    const { name, email, company, service, description, source } = parsed.data

    const delivery = await resend.emails.send({
      from: ENQUIRY_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `New enquiry: ${escapeHtml(service)}, ${escapeHtml(name)}`,
      html: `
        <h2>New contact form submission</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Company:</strong> ${company ? escapeHtml(company) : 'Not provided'}</p>
        <p><strong>Service:</strong> ${escapeHtml(service)}</p>
        <p><strong>Description:</strong></p>
        <p>${escapeHtml(description)}</p>
        <p><strong>Source:</strong> ${source ? escapeHtml(source) : 'Not provided'}</p>
      `,
    })

    if (delivery.error || !delivery.data) return reply(502, 'Your message could not be sent. Please try again.')

    // "Not sure yet" is an answer, not a subject, so it isn't named back to the visitor.
    const about = service === 'Not sure yet' ? '' : ` about <strong>${escapeHtml(service)}</strong>`
    const firstName = escapeHtml(name.split(' ')[0] ?? 'there')
    await resend.emails.send({
      from: ENQUIRY_FROM_EMAIL,
      to: email,
      subject: `Got your message, ${firstName}`,
      html: `<p>Hi ${firstName},</p>
             <p>Thanks for reaching out. I’ve received your message${about}.</p>
             <p>Neel</p>`,
    }).catch(() => null)

    return reply(200, 'Thanks for writing.')
  } catch {
    return reply(500, 'Something went wrong while sending your message.')
  }
}
