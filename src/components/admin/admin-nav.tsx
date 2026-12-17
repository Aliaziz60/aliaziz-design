"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

type L = { href: string; label: string; icon: string; external?: boolean; also?: string[] };
const GROUPS: { title?: string; links: L[] }[] = [
  { links: [{ href: "/admin/", label: "Dashboard", icon: "dashboard" }] },
  { title: "Website", links: [{ href: "/admin/content/", label: "Pages & content", icon: "pages" }, { href: "/admin/media/", label: "Media", icon: "media" }] },
  { title: "Marketing", links: [{ href: "/admin/tracking/", label: "Tracking", icon: "tracking" }, { href: "/admin/seo/", label: "SEO & AI search", icon: "seo" }] },
  { title: "Leads", links: [{ href: "/admin/pipeline/", label: "Pipeline", icon: "pipeline" }, { href: "/admin/leads/", label: "Enquiries", icon: "leads" }, { href: "/admin/bookings/", label: "Bookings", icon: "calendar" }, { href: "/admin/chat/", label: "AI chat & costs", icon: "chat" }] },
  { title: "You", links: [{ href: "/admin/footprints/", label: "Footprints", icon: "globe" }, { href: "/admin/history/", label: "History", icon: "history" }] },
  { title: "Admin", links: [{ href: "/admin/settings/", label: "Settings", icon: "settings" }] },
];

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const active = (l: L) => (l.href === "/admin/" ? path === "/admin" || path === "/admin/" : path.startsWith(l.href.slice(0, -1)));
  return (
    <nav aria-label="Admin" className="space-y-5 px-3">
      {GROUPS.map((g, i) => (
        <div key={i}>
          {g.title && <p className="mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.12em] text-[#fff]/45 uppercase">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={onNavigate}
                  aria-current={active(l) ? "page" : undefined}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium ${active(l) ? "bg-[#fff]/12 text-[#fff]" : "text-[#fff]/75 hover:bg-[#fff]/[0.07] hover:text-[#fff]"}`}
                >
                  <Icon name={l.icon} />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
