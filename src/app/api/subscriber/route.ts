import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getOption } from '@/lib/content';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  let body: { name?: string; email?: string; phone?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ status: false, danger: 'Invalid JSON' }, { status: 400 }); }

  const errors: Record<string, string> = {};
  if (!body.name?.trim()) errors.name = 'Name is required';
  if (!body.email?.trim()) errors.email = 'Email is required';
  else if (!/^[\w.\-]+@([\w\-]+\.)+[A-Za-z]{2,}$/.test(body.email)) errors.email = 'Enter a valid email';
  if (!body.phone?.trim()) errors.phone = 'Phone is required';
  if (Object.keys(errors).length) return NextResponse.json({ status: false, errors }, { status: 422 });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return NextResponse.json({ status: false, danger: 'Email service not configured' }, { status: 500 });

  const siteTitle = getOption('site_title') || 'Kingston Orthodontics';
  const from = process.env.RESEND_FROM || `${siteTitle} <noreply@kingstonortho.co.uk>`;
  const to = (process.env.CONTACT_TO_EMAILS || getOption('site_emails') || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!to.length) return NextResponse.json({ status: false, danger: 'Recipients not configured' }, { status: 500 });

  try {
    await new Resend(apiKey).emails.send({
      from, to,
      replyTo: body.email,
      subject: `New newsletter subscriber: ${body.name}`,
      html: `<p>New subscriber:</p><ul><li>Name: ${body.name}</li><li>Email: ${body.email}</li><li>Phone: ${body.phone}</li></ul>`,
    });
    return NextResponse.json({ status: true, success: 'Subscriber added successfully' });
  } catch (e) {
    console.error('[subscriber]', e);
    return NextResponse.json({ status: false, danger: 'Could not subscribe. Please try again.' }, { status: 500 });
  }
}
