import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";

export const instant = false;
export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin/");
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/legacy/Aliaziz-Logo.svg" alt="ali.aziz" width={108} height={18} className="logo-mono h-[18px] w-auto" />
        <h1 className="mt-8 text-2xl font-bold tracking-tight text-ink">Site admin</h1>
        <p className="mt-2 text-sm text-muted">Sign in to edit your site, check its health and see leads.</p>
        {adminConfigured() ? (
          <LoginForm />
        ) : (
          <p className="mt-6 rounded-xl border border-line bg-surface p-4 text-sm text-text">
            No admin password is set yet. On the server run <code className="font-mono text-xs">node repo/scripts/admin-password.mjs .env</code> in
            /var/www/aliaziz-design, then reload the app.
          </p>
        )}
      </div>
    </div>
  );
}
