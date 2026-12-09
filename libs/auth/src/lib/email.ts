import nodemailer from 'nodemailer';

type AuthEmail = {
  to: string;
  subject: string;
  title: string;
  description: string;
  url?: string;
  action?: string;
  otp?: string;
};

type BrevoEmail = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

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

export async function sendBrevoEmail({
  to,
  subject,
  text,
  html,
  replyTo,
}: BrevoEmail): Promise<void> {
  const smtpUser = process.env.BREVO_SMTP_USER;
  const smtpKey = process.env.BREVO_SMTP_KEY;
  const sender = process.env.CONTACT_FROM_EMAIL;
  if (!smtpUser || !smtpKey || !sender) {
    throw new Error(
      'Email delivery is not configured. Set BREVO_SMTP_USER, BREVO_SMTP_KEY, and CONTACT_FROM_EMAIL.',
    );
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
      user: smtpUser,
      pass: smtpKey,
    },
  });

  await transporter.sendMail({
    from: sender,
    to,
    subject,
    text,
    html,
    ...(replyTo ? { replyTo } : {}),
  });
}

export async function sendAuthEmail({
  to,
  subject,
  title,
  description,
  url,
  action,
  otp,
}: AuthEmail): Promise<void> {
  if (!url && !otp) {
    throw new Error(
      'Authentication email must include a verification code or action URL.',
    );
  }

  const safeUrl = url ? escapeHtml(url) : undefined;
  const safeAction = action ? escapeHtml(action) : undefined;
  const safeOtp = otp ? escapeHtml(otp) : undefined;
  const text = [
    title,
    description,
    ...(otp ? [`Verification code: ${otp}`] : []),
    ...(url && action ? [`${action}: ${url}`] : []),
    'If you did not request this, you can ignore this email.',
  ].join('\n\n');
  const actionContent = safeOtp
    ? `<p style="font-size:28px;font-weight:bold;letter-spacing:8px">${safeOtp}</p>`
    : safeUrl && safeAction
      ? `<p><a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#df301c;color:#fff1d1;text-decoration:none;border-radius:6px">${safeAction}</a></p>`
      : '';
  await sendBrevoEmail({
    to,
    subject,
    text,
    html: `<main style="font-family:Arial,sans-serif;line-height:1.6;color:#2c251e"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>${actionContent}<p>If you did not request this, you can ignore this email.</p></main>`,
  });
}
