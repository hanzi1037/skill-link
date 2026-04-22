import nodemailer from 'nodemailer';
import env from './env.js';

let transporter = null;

function buildTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host) {
    // Dev-mode stub: log emails to console instead of sending
    transporter = {
      sendMail: async (msg) => {
        if (process.env.NODE_ENV !== 'test') {
          console.log('\n[mailer:stub] email suppressed in dev mode');
          console.log(`  to:      ${msg.to}`);
          console.log(`  subject: ${msg.subject}`);
          console.log(`  body:    ${msg.text || msg.html}\n`);
        }
        return { messageId: 'stub' };
      },
    };
    return transporter;
  }
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  });
  return transporter;
}

export async function sendMail({ to, subject, text, html }) {
  const t = buildTransporter();
  return t.sendMail({ from: env.smtp.from, to, subject, text, html });
}
