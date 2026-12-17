import nodemailer from 'nodemailer';

export function getActiveEmailProvider() {
  if (process.env.SMTP_HOST) return 'SMTP';
  return null;
}

export async function sendEmailViaProvider({ to, subject, text }) {
  if (!process.env.SMTP_HOST) {
    throw new Error('SMTP_HOST is not configured.');
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
  });

  return { provider: 'SMTP', providerMessageId: info?.messageId || null };
}
