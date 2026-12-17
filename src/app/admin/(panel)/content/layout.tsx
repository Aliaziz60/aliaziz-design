import { ContentNav } from "@/components/admin/content-nav";
import { CONTENT_KEYS, REGISTRY } from "@/lib/content-registry";

const GROUPS = ["Profile", "Work", "Writing", "Proof", "Site"] as const;

export default function ContentLayout({ children }: { children: React.ReactNode }) {
  const groups = GROUPS.map((g) => ({ title: g, links: CONTENT_KEYS.filter((k) => REGISTRY[k].group === g).map((k) => ({ key: k, label: REGISTRY[k].label })) }));
  return (
    <div className="flex gap-8">
      <aside className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] w-48 shrink-0 overflow-y-auto lg:block">
        <ContentNav groups={groups} />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
