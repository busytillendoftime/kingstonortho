import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getOption } from '@/lib/content';

export const runtime = 'nodejs';

type Payload = {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  source?: string;
  personal_data_for_treatment_agreement?: boolean | string;
  personal_data_agreement?: boolean | string;
};

function validate(p: Payload): Record<string, string> {
  const e: Record<string, string> = {};
  if (!p.name?.trim()) e.name = 'Name is required';
  else if (!/^[\p{L}\s\-]{2,60}$/u.test(p.name.trim())) e.name = 'Enter a valid name';
  if (!p.email?.trim()) e.email = 'Email is required';
  else if (!/^[\w.\-]+@([\w\-]+\.)+[A-Za-z]{2,}$/.test(p.email)) e.email = 'Enter a valid email';
  if (!p.phone?.trim()) e.phone = 'Phone is required';
  if (!p.message?.trim()) e.message = 'Message is required';
  return e;
}

function htmlEmail(p: Payload, siteTitle: string): string {
  const row = (k: string, v: string) =>
    `<tr><th align="left" style="padding:6px 12px;background:#eee;width:140px;">${k}</th><td style="padding:6px 12px;">${v || ''}</td></tr>`;
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f5f7f8;margin:0;padding:20px;">
    <table align="center" cellpadding="0" cellspacing="0" width="640" style="background:#fff;border:1px solid #ededed;">
      <tr><td style="padding:20px;border-bottom:1px solid #ddd;">
        <h2 style="margin:0;color:#333;">${siteTitle}</h2>
      </td></tr>
      <tr><td style="padding:20px;">
        <p><strong>New contact request received.</strong></p>
        <table cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
          ${row('Name', p.name || '')}
          ${row('Email', p.email || '')}
          ${row('Phone', p.phone || '')}
          ${p.subject ? row('Interested in', p.subject) : ''}
          ${row('Message', (p.message || '').replace(/\n/g, '<br>'))}
          ${p.source ? row('Source', p.source) : ''}
        </table>
      </td></tr>
    </table>
  </body></html>`;
}

function userConfirmationEmail(p: Payload, siteTitle: string): string {
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f5f7f8;margin:0;padding:20px;">
    <table align="center" cellpadding="0" cellspacing="0" width="640" style="background:#fff;border:1px solid #ededed;">
      <tr><td style="padding:20px;">
        <h2>Thank you, ${p.name}!</h2>
        <p>We've received your enquiry and one of our team will get back to you shortly.</p>
        <p>Kind regards,<br>${siteTitle}</p>
      </td></tr>
    </table>
  </body></html>`;
}

function splitList(s: string | null | undefined): string[] {
  return (s || '').split(',').map((x) => x.trim()).filter(Boolean);
}

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: false, danger: 'Invalid JSON body' }, { status: 400 });
  }

  const errors = validate(body);
  if (Object.keys(errors).length) {
    return NextResponse.json({ status: false, errors }, { status: 422 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY not set');
    return NextResponse.json({ status: false, danger: 'Email service not configured' }, { status: 500 });
  }

  const siteTitle = getOption('site_title') || 'Kingston Orthodontics';
  const from = process.env.RESEND_FROM || `${siteTitle} <noreply@kingstonortho.co.uk>`;
  const to  = splitList(process.env.CONTACT_TO_EMAILS  || getOption('site_emails'));
  const cc  = splitList(process.env.CONTACT_CC_EMAILS  || getOption('site_cc_emails'));
  const bcc = splitList(process.env.CONTACT_BCC_EMAILS || getOption('site_bcc_emails'));

  if (!to.length) {
    return NextResponse.json({ status: false, danger: 'Recipients not configured' }, { status: 500 });
  }

  const resend = new Resend(apiKey);

  try {
    await resend.emails.send({
      from,
      to,
      cc: cc.length ? cc : undefined,
      bcc: bcc.length ? bcc : undefined,
      replyTo: body.email,
      subject: `New contact request from ${body.name}`,
      html: htmlEmail(body, siteTitle),
    });
    // Best-effort confirmation to the user
    if (body.email) {
      try {
        await resend.emails.send({
          from,
          to: [body.email],
          subject: `Thank you for contacting ${siteTitle}`,
          html: userConfirmationEmail(body, siteTitle),
        });
      } catch (err) {
        console.warn('[contact] confirmation email failed', err);
      }
    }
    return NextResponse.json({ status: true, success: 'Email sent successfully' });
  } catch (err) {
    console.error('[contact] send failed', err);
    return NextResponse.json({ status: false, danger: 'Could not send your message. Please try again.' }, { status: 500 });
  }
}
