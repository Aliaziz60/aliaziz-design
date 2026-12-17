import nodemailer, { type Transporter } from "nodemailer";

let transport: Transporter | null = null;

function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: (process.env.SMTP_PORT ?? "465") === "465",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transport;
}

/** Sends to Ali by default; pass `to` for a message to someone else (e.g. the form confirmation). */
export async function sendMail(opts: { subject: string; text: string; html?: string; replyTo?: string; to?: string; icalEvent?: { method: "REQUEST" | "CANCEL"; content: string; filename?: string } }) {
  const t = getTransport();
  if (!t) return false; // not configured (local dev): the message is still saved in SQLite
  await t.sendMail({
    from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
    to: opts.to ?? process.env.MAIL_TO ?? "hello@aliaziz.design",
    replyTo: opts.replyTo,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
    icalEvent: opts.icalEvent,
  });
  return true;
}
