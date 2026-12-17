import { TrackingForm } from "@/components/admin/tracking-form";
import { requireAdmin } from "@/lib/admin-auth";
import { activeTags, tracking } from "@/lib/tracking";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Tracking" };

const NAMES: Record<string, string> = { gtm: "Tag Manager", ga4: "GA4", pixel: "Meta Pixel", clarity: "Clarity", linkedin: "LinkedIn" };

export default async function TrackingPage() {
  await requireAdmin();
  const t = tracking();
  const on = Object.entries(activeTags(t)).filter(([, v]) => v);
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Tracking</h1>
      <p className="mt-1 text-sm text-muted">Analytics and ad tags, and the actions they record (enquiries, calls booked, email clicks, CV downloads, chat). Enquiries also go to LeadShape (Settings).</p>
      <p className="mt-3 mb-6 text-sm text-text">
        Currently loading on the site: {on.length ? on.map(([k, v]) => `${NAMES[k]} ${v}`).join(" · ") : <span className="text-muted">nothing yet</span>}
      </p>
      <TrackingForm initial={t} />
    </div>
  );
}
