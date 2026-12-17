import { z } from "zod";
import { db } from "@/lib/db";
import { confirmationEmail, notificationEmail } from "@/lib/email-templates";
import { channelOf, sendToLeadShape } from "@/lib/leadshape";
import { sendMail } from "@/lib/mailer";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";

const Body = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  company: z.string().trim().max(160).optional().default(""),
  type: z.enum(["fulltime", "contract", "project", "sprint", "other"]).default("project"),
  message: z.string().trim().min(10).max(5000),
  website: z.string().optional(), // honeypot
  // First/last touch (UTM tags, ad click IDs, referrer, landing page), captured in the browser.
  attribution: z
    .object({
      first: z.record(z.string(), z.string().max(240)).optional(),
      last: z.record(z.string(), z.string().max(240)).optional(),
      page: z.string().max(200).optional(),
    })
    .optional()
    .catch(undefined),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000).ok) {
    return Response.json({ error: "Too many messages — please try again later." }, { status: 429 });
  }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Please check the form fields." }, { status: 400 });
  const b = parsed.data;
  if (b.website) return Response.json({ ok: true }); // bot: pretend success

  const attribution = b.attribution ? JSON.stringify(b.attribution).slice(0, 4000) : null;
  const info = db
    .prepare("INSERT INTO messages (name, email, company, type, message, ip_hash, attribution, page, channel) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(b.name, b.email, b.company, b.type, b.message, hashIp(ip), attribution, b.attribution?.page ?? null, channelOf(b.attribution ?? null));
  const id = Number(info.lastInsertRowid);

  // Hand the enquiry to LeadShape (CRM). Never blocks or fails the visitor's submission.
  const toCrm = sendToLeadShape(id, ip === "unknown" ? "" : ip).catch((err) => console.error("leadshape failed", err));

  try {
    const sent = await sendMail({ ...notificationEmail(b), replyTo: b.email });
    if (sent) db.prepare("UPDATE messages SET emailed = 1 WHERE id = ?").run(id);
  } catch (err) {
    console.error("contact mail failed", err); // saved in SQLite anyway
  }
  // Confirmation to the sender, with next steps. Replies to it come to Ali.
  try {
    await sendMail({ ...confirmationEmail(b), to: b.email, replyTo: process.env.MAIL_TO ?? "hello@aliaziz.design" });
  } catch (err) {
    console.error("confirmation mail failed", err);
  }
  await toCrm;
  return Response.json({ ok: true });
}
