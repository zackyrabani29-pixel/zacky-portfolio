import { escapeHtml } from './validation.js';

export function isResendConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY &&
      process.env.RESEND_FROM_EMAIL &&
      process.env.CONTACT_TO_EMAIL,
  );
}

export async function sendContactNotification({ name, email, subject, message, language }) {
  if (!isResendConfigured()) {
    return { sent: false, reason: 'RESEND_NOT_CONFIGURED' };
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');

  const html = `
    <div style="font-family: Arial, sans-serif; color: #242323; background: #FFF9EF; padding: 24px; border: 2px solid #242323; border-radius: 16px;">
      <h2 style="margin: 0 0 12px; font-size: 20px;">New Portfolio Message — ZACKY</h2>
      <p style="margin: 0 0 6px;"><strong>From:</strong> ${safeName} (${safeEmail})</p>
      <p style="margin: 0 0 6px;"><strong>Subject:</strong> ${safeSubject}</p>
      <p style="margin: 0 0 16px;"><strong>Language:</strong> ${language === 'id' ? 'Indonesian' : 'English'}</p>
      <div style="background: #FFFFFF; border: 1.5px solid #242323; border-radius: 12px; padding: 14px; line-height: 1.6;">
        ${safeMessage}
      </div>
    </div>
  `;

  const text = `New Portfolio Message\nFrom: ${name} (${email})\nSubject: ${subject}\nLanguage: ${language}\n\n${message}`;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL,
      to: [process.env.CONTACT_TO_EMAIL],
      reply_to: email,
      subject: `[ZACKY Portfolio] ${subject}`,
      html,
      text,
    }),
  });

  if (!response.ok) {
    return { sent: false, reason: `RESEND_HTTP_${response.status}` };
  }

  return { sent: true };
}
