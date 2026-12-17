"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ContentNav({ groups }: { groups: { title: string; links: { key: string; label: string }[] }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Content" className="space-y-5 text-[13px]">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="mb-1 px-2.5 text-[10.5px] font-semibold tracking-[0.12em] text-muted uppercase">{g.title}</p>
          <ul>
            {g.links.map((l) => {
              const on = path.startsWith(`/admin/content/${l.key}`);
              return (
                <li key={l.key}>
                  <Link href={`/admin/content/${l.key}/`} aria-current={on ? "page" : undefined} className={`block rounded-md px-2.5 py-1.5 ${on ? "bg-ink font-medium text-white" : "text-text hover:bg-ink/[0.06]"}`}>
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
