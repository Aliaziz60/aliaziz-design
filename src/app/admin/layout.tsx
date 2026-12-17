import type { Metadata } from "next";

// The private admin. Never indexed; every page and action checks the session (lib/admin-auth.ts).
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-bg text-text">{children}</div>;
}
