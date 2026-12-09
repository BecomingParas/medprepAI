import { NextResponse } from 'next/server';
import { sendBrevoEmail } from '@sass-project/auth/email';
import {
  ApiError,
  apiErrorResponse,
  isRecord,
  parseJson,
} from '@/lib/server/api-auth';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

function requiredText(
  value: unknown,
  field: string,
  maximumLength: number,
): string {
  if (typeof value !== 'string') {
    throw new ApiError(`${field} is required.`, 400);
  }

  const text = value.trim();
  if (!text || text.length > maximumLength) {
    throw new ApiError(
      `${field} must be between 1 and ${maximumLength} characters.`,
      400,
    );
  }
  return text;
}

export async function POST(request: Request) {
  try {
    const payload = await parseJson(request);
    if (!isRecord(payload)) {
      throw new ApiError('A valid contact form is required.', 400);
    }

    if (typeof payload.website === 'string' && payload.website.trim()) {
      return NextResponse.json({ message: 'Your message has been sent.' });
    }

    const name = requiredText(payload.name, 'Name', 100);
    const email = requiredText(payload.email, 'Email', 254);
    const subject = requiredText(payload.subject, 'Subject', 150);
    const message = requiredText(payload.message, 'Message', 5000);
    if (!emailPattern.test(email)) {
      throw new ApiError('Enter a valid email address.', 400);
    }

    const recipient = process.env.CONTACT_EMAIL;
    if (!recipient) {
      throw new ApiError('Contact form delivery is not configured yet.', 503);
    }

    try {
      await sendBrevoEmail({
        to: recipient,
        replyTo: email,
        subject: `Contact form: ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        html: `<main style="font-family:Arial,sans-serif;line-height:1.6;color:#2c251e"><h1>Contact form message</h1><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Subject:</strong> ${escapeHtml(subject)}</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p></main>`,
      });
    } catch (error) {
      console.error('Contact form email delivery failed.', error);
      throw new ApiError(
        'Unable to deliver your message. Please try again later.',
        502,
      );
    }

    return NextResponse.json({ message: 'Your message has been sent.' });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
