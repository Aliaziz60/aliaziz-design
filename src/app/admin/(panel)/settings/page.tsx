import { IndexNowKeyButton, TestLeadShapeButton } from "@/components/admin/settings-buttons";
import { requireAdmin } from "@/lib/admin-auth";
import { leadshapeConfigured, leadshapeSigned } from "@/lib/leadshape";
import { getSetting } from "@/lib/settings";
import { profile } from "@/lib/site";
import { logout } from "../../actions";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Settings" };

const Dot = ({ ok }: { ok: boolean }) => <span className={`inline-block size-2 rounded-full ${ok ? "bg-emerald-500" : "bg-amber-500"}`} />;

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <h2 className="font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-3 text-sm text-text">{children}</div>
    </section>
  );
}

const Code = ({ children }: { children: string }) => <pre className="overflow-x-auto rounded-lg bg-ink/[0.05] px-3 py-2 font-mono text-xs text-ink">{children}</pre>;

export default async function SettingsPage() {
  await requireAdmin();
  const indexNow = getSetting("indexnow", { key: "" }).key;
  const ls = leadshapeConfigured();
  const signed = leadshapeSigned();
  const mail = !!process.env.SMTP_HOST;
  const ai = !!process.env.ANTHROPIC_API_KEY;
  return (
    <div className="max-w-4xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Settings</h1>
        <p className="mt-1 text-sm text-muted">Connections and keys. Secret values live in the server&apos;s .env file and are never shown here.</p>
      </div>

      <Card title="LeadShape (CRM)">
        <p className="flex items-center gap-2"><Dot ok={ls} /> {ls ? `Connected${signed ? ", signed relay" : " (add the relay key for trusted IP and page)"}` : "Not connected yet"}</p>
        <p>Every enquiry is sent to LeadShape with its type, the page it came from, and the campaign (UTM tags, Google/LinkedIn/Meta click IDs, referrer). The channel is set for you: Google Ads, LinkedIn, Facebook, Referral or Website.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>In LeadShape, create the company “Ali Aziz” and allow the website https://aliaziz.design.</li>
          <li>Copy its website key and relay key.</li>
          <li>On the server, add them to /var/www/aliaziz-design/.env and reload:</li>
        </ol>
        <Code>{`LEADSHAPE_KEY=…\nLEADSHAPE_RELAY_SECRET=…\n\npm2 reload aliaziz-design --update-env`}</Code>
        <TestLeadShapeButton />
      </Card>

      <Card title="IndexNow (instant indexing on Bing, Copilot, DuckDuckGo, Yandex)">
        <p className="flex items-center gap-2"><Dot ok={!!indexNow} /> {indexNow ? <>Key published at <a href="/indexnow-key.txt" target="_blank" className="underline">/indexnow-key.txt</a></> : "No key yet"}</p>
        <p>With a key, “Send all pages to IndexNow” on SEO &amp; AI search tells these engines about every page at once. Do it after publishing a new case study or post.</p>
        <IndexNowKeyButton has={!!indexNow} />
      </Card>

      <Card title="Email, AI and storage">
        <p className="flex items-center gap-2"><Dot ok={mail} /> Email (enquiry alerts + confirmations): {mail ? "set up" : "SMTP not set"}</p>
        <p className="flex items-center gap-2"><Dot ok={ai} /> AI assistant: {ai ? `on, daily cap $${Number(process.env.CHAT_DAILY_CAP_USD ?? 2)}` : "no API key"}</p>
        <p className="flex items-center gap-2"><Dot ok={!!process.env.DATA_DIR} /> Data folder (content edits, uploads, enquiries): {process.env.DATA_DIR ? "outside the release folder, kept across deploys" : "local data/ folder (dev)"}</p>
      </Card>

      <Card title="Admin password">
        <p>Sessions last 12 hours. Five wrong passwords lock sign-in for 15 minutes. To change the password, run this on the server and type the new one (at least 12 characters):</p>
        <Code>{`cd /var/www/aliaziz-design && node repo/scripts/admin-password.mjs .env && pm2 reload aliaziz-design --update-env`}</Code>
        <p>Changing it signs out every session.</p>
        <form action={logout}>
          <button className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink">Sign out</button>
        </form>
      </Card>

      <p className="text-xs text-muted">Site: {profile.site}</p>
    </div>
  );
}
