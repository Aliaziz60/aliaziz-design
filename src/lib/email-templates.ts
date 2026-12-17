import { profile } from "@/content/profile";

// Email-safe HTML (tables + inline styles) for the contact form: a notification to Ali and a confirmation to the sender.

export const SITE = "https://aliaziz.design";
export const C = { ink: "#0a0a0a", muted: "#6b6b6b", line: "#e7e7e4", bg: "#f4f4f1", card: "#ffffff", blue: "#2f5bea", soft: "#f6f6f4" };
export const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export type Enquiry = { name: string; email: string; company: string; type: "fulltime" | "contract" | "project" | "sprint" | "other"; message: string };
export const TYPE_LABEL: Record<Enquiry["type"] | "call", string> = {
  call: "Call booked",
  fulltime: "Full-time role",
  contract: "Contract",
  project: "Project",
  sprint: "AI design sprint",
  other: "Other",
};

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const paras = (s: string) => esc(s).replace(/\r/g, "").replace(/\n/g, "<br>");
export const firstName = (n: string) => n.trim().split(/\s+/)[0] || n;

export function button(href: string, label: string, primary = true) {
  const bg = primary ? C.ink : C.card;
  const fg = primary ? "#ffffff" : C.ink;
  const border = primary ? C.ink : C.line;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table;margin:0 8px 8px 0"><tr><td style="border-radius:999px;background:${bg};border:1px solid ${border}">
<a href="${href}" style="display:inline-block;padding:12px 22px;font:600 14px/1 ${FONT};color:${fg};text-decoration:none;border-radius:999px">${label}</a></td></tr></table>`;
}

export function shell(preheader: string, inner: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(preheader)}</title></head>
<body style="margin:0;padding:0;background:${C.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td style="padding:0 8px 18px"><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/email/ali-aziz-logo.png" width="120" height="20" alt="ali.aziz" style="display:block;border:0;width:120px;height:20px"></a></td></tr>
<tr><td style="background:${C.card};border:1px solid ${C.line};border-radius:20px;overflow:hidden">
<div style="height:4px;background:linear-gradient(90deg,#5b6cff,#22d3ee,#f472b6,#fb923c);background-color:${C.blue}"></div>
${inner}
</td></tr>
<tr><td style="padding:22px 8px 0;font:400 12px/1.6 ${FONT};color:${C.muted}">
${profile.name} · ${profile.title}<br><a href="${SITE}" style="color:${C.muted}">aliaziz.design</a> · <a href="${profile.socials.linkedin}" style="color:${C.muted}">LinkedIn</a> · <a href="${SITE}/book/" style="color:${C.muted}">Book a call</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

function messageCard(e: Enquiry) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.soft};border-radius:14px"><tr><td style="padding:18px 20px;font:400 15px/1.6 ${FONT};color:${C.ink}">${paras(e.message)}</td></tr></table>`;
}

/* ───────── To Ali ───────── */
export function notificationEmail(e: Enquiry) {
  const subject = `[aliaziz.design] ${TYPE_LABEL[e.type]} — ${e.name}${e.company ? ` (${e.company})` : ""}`;
  const replyHref = `mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(`Re: your message on aliaziz.design`)}`;
  const bookingHref = `mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent("Re: your message on aliaziz.design")}&body=${encodeURIComponent(
    `Hi ${firstName(e.name)},\n\nThanks for reaching out. Happy to talk. Pick any time that suits you here:\n${SITE}/book/\n\nBest,\nAli`,
  )}`;
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;width:96px;font:500 13px/1.5 ${FONT};color:${C.muted};vertical-align:top">${k}</td><td style="padding:6px 0;font:500 14px/1.5 ${FONT};color:${C.ink}">${v}</td></tr>`;
  const html = shell(
    `${TYPE_LABEL[e.type]} enquiry from ${e.name}`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:28px 28px 8px">
<span style="display:inline-block;padding:6px 12px;border-radius:999px;background:#eef1fe;color:${C.blue};font:700 12px/1 ${FONT}">New enquiry · ${TYPE_LABEL[e.type]}</span>
<h1 style="margin:16px 0 4px;font:700 24px/1.25 ${FONT};letter-spacing:-0.4px;color:${C.ink}">${esc(e.name)}${e.company ? ` <span style="color:${C.muted};font-weight:500">· ${esc(e.company)}</span>` : ""}</h1>
<p style="margin:0 0 18px;font:400 14px/1.5 ${FONT};color:${C.muted}">sent a message from the contact form.</p>
${messageCard(e)}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:18px 0 6px">
${row("Email", `<a href="mailto:${esc(e.email)}" style="color:${C.blue};text-decoration:none">${esc(e.email)}</a>`)}
${e.company ? row("Company", esc(e.company)) : ""}
${row("Type", TYPE_LABEL[e.type])}
</table>
</td></tr><tr><td style="padding:12px 28px 26px">
${button(replyHref, `Reply to ${esc(firstName(e.name))}`)}${button(bookingHref, "Reply with my booking link", false)}
<p style="margin:10px 0 0;font:400 12px/1.5 ${FONT};color:${C.muted}">Hitting reply in your mail app also goes straight to ${esc(e.email)}. They got a confirmation saying you reply within one working day.</p>
</td></tr></table>`,
  );
  const text = `New enquiry · ${TYPE_LABEL[e.type]}\n\n${e.name}${e.company ? ` (${e.company})` : ""} <${e.email}>\n\n${e.message}\n\nReply: ${e.email}\nThey were told you reply within one working day.`;
  return { subject, html, text };
}

/* ───────── To the sender ───────── */
export const NEXT_STEPS: Record<Enquiry["type"], { intro: string; extra: { href: string; label: string; note: string } }> = {
  fulltime: {
    intro: "I'll look at the role and come back with my availability and a few times to talk.",
    extra: { href: `${SITE}/ali-aziz-resume.pdf`, label: "Download my résumé", note: "A one-page résumé, in case it helps with your process." },
  },
  contract: {
    intro: "I'll come back with my availability, how I'd approach the work, and a few times to talk.",
    extra: { href: `${SITE}/work/`, label: "See my work", note: "Case studies with the outcomes behind them." },
  },
  project: {
    intro: "I'll read through your product and reply with first thoughts, how I'd approach it, and a rough shape for the work.",
    extra: { href: `${SITE}/hire/`, label: "How I work with clients", note: "Engagement options, process and FAQ." },
  },
  sprint: {
    intro: "I'll reply with a few questions to shape the sprint and suggested dates to start.",
    extra: { href: `${SITE}/hire/`, label: "How the AI design sprint works", note: "From rough idea to a clickable prototype in 24–48 hours." },
  },
  other: {
    intro: "I'll read it and get back to you personally.",
    extra: { href: `${SITE}/work/`, label: "See my work", note: "Case studies with the outcomes behind them." },
  },
};

export function confirmationEmail(e: Enquiry) {
  const n = NEXT_STEPS[e.type];
  const subject = `Thanks ${firstName(e.name)}, I've got your message`;
  const step = (num: number, title: string, body: string) =>
    `<tr><td style="width:36px;vertical-align:top;padding:0 0 18px"><div style="width:26px;height:26px;border-radius:999px;background:${C.ink};color:#fff;font:700 13px/26px ${FONT};text-align:center">${num}</div></td>
<td style="vertical-align:top;padding:2px 0 18px"><p style="margin:0;font:600 15px/1.4 ${FONT};color:${C.ink}">${title}</p><p style="margin:4px 0 0;font:400 14px/1.55 ${FONT};color:${C.muted}">${body}</p></td></tr>`;
  const html = shell(
    `I reply within one working day. Here's what happens next.`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:28px 28px 6px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:14px"><img src="${SITE}/email/ali-avatar.png" width="56" height="56" alt="Ali Aziz" style="display:block;border-radius:999px;border:0"></td>
<td><p style="margin:0;font:700 16px/1.3 ${FONT};color:${C.ink}">${profile.name}</p><p style="margin:2px 0 0;font:400 13px/1.4 ${FONT};color:${C.muted}">${profile.title}</p></td>
</tr></table>
<h1 style="margin:22px 0 8px;font:700 26px/1.25 ${FONT};letter-spacing:-0.5px;color:${C.ink}">Thanks, ${esc(firstName(e.name))}. I've got your message.</h1>
<p style="margin:0 0 22px;font:400 16px/1.6 ${FONT};color:#333">It came straight to my inbox, and I read every one myself. I reply within one working day.</p>
<p style="margin:0 0 14px;font:700 12px/1 ${FONT};letter-spacing:1px;text-transform:uppercase;color:${C.muted}">What happens next</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${step(1, "I reply within one working day", esc(n.intro))}
${step(2, "Want to talk sooner?", `Pick a time for a 15-minute intro call and we'll go through it together.`)}
${step(3, n.extra.label, esc(n.extra.note))}
</table>
</td></tr><tr><td style="padding:0 28px 26px">
${button(`${SITE}/book/?type=intro`, "Book a 15-min call")}${button(n.extra.href, n.extra.label, false)}
</td></tr>
<tr><td style="padding:0 28px 28px">
<p style="margin:0 0 10px;font:700 12px/1 ${FONT};letter-spacing:1px;text-transform:uppercase;color:${C.muted}">Your message</p>
${messageCard(e)}
<p style="margin:16px 0 0;font:400 13px/1.6 ${FONT};color:${C.muted}">Anything to add? Just reply to this email. It comes to me.<br>You're getting this because you used the form on aliaziz.design. It's a one-off, not a mailing list.</p>
</td></tr></table>`,
  );
  const text = `Thanks, ${firstName(e.name)}. I've got your message.

It came straight to my inbox and I reply within one working day.

What happens next
1. I reply within one working day. ${n.intro}
2. Want to talk sooner? Book a 15-min call: ${SITE}/book/?type=intro
3. ${n.extra.label}: ${n.extra.href}

Your message:
${e.message}

Anything to add? Just reply to this email.

${profile.name}
${profile.title}
${SITE}`;
  return { subject, html, text };
}
