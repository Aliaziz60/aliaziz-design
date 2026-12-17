import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { CommandPalette } from "@/components/admin/command-palette";
import { Icon } from "@/components/admin/icons";
import { MobileNav } from "@/components/admin/mobile-nav";
import { requireAdmin } from "@/lib/admin-auth";
import { profile } from "@/lib/site";
import { logout } from "../actions";

export const instant = false;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const initials = profile.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
  return (
    <div className="min-h-dvh md:pl-60">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-[#0b0b0c] md:flex">
        <Link href="/admin/" className="flex items-center gap-2 px-6 py-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/legacy/Aliaziz-Logo.svg" alt="ali.aziz" width={92} height={15} className="h-[15px] w-auto invert" />
          <span className="rounded-md bg-[#fff]/12 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#fff]/80">CMS</span>
        </Link>
        <div className="flex-1 overflow-y-auto pb-4">
          <AdminNav />
        </div>
        <div className="flex items-center gap-3 border-t border-[#fff]/10 px-5 py-4">
          <span className="grid size-8 place-items-center rounded-full bg-[#fff]/12 text-xs font-semibold text-[#fff]">{initials}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[#fff]">{profile.name}</span>
            <span className="block text-[11px] text-[#fff]/50">Admin</span>
          </span>
          <form action={logout}>
            <button className="rounded-md p-1.5 text-[#fff]/60 hover:bg-[#fff]/10 hover:text-[#fff]" aria-label="Sign out" title="Sign out">
              <Icon name="logout" />
            </button>
          </form>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-bg/90 px-4 py-2.5 backdrop-blur sm:px-8">
        <MobileNav />
        <CommandPalette />
        <a href="/" target="_blank" className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-text hover:bg-ink/[0.06]">
          <Icon name="external" /> View site
        </a>
      </header>
      <main className="px-4 py-7 sm:px-8">{children}</main>
    </div>
  );
}
