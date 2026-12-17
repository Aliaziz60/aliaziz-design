import { MediaLibrary } from "@/components/admin/media-picker";
import { MediaSettingsForm } from "@/components/admin/media-settings-form";
import { requireAdmin } from "@/lib/admin-auth";
import { mediaSettings } from "@/lib/media";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const { q = "" } = await searchParams;
  return (
    <div className="max-w-7xl">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Media</h1>
      <p className="mt-1 mb-6 text-sm text-muted">Photos, logos, videos and PDFs used on the site. Upload here, then pick them in any editor.</p>
      <MediaSettingsForm s={mediaSettings()} />
      <MediaLibrary initialQuery={q} />
    </div>
  );
}
