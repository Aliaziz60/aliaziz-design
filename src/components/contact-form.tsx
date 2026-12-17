"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { readAttribution } from "./attribution";

type Status = { kind: "idle" | "sending" | "sent" | "error"; msg?: string };

export function ContactForm({ defaultType = "project" }: { defaultType?: "fulltime" | "contract" | "project" | "sprint" | "other" }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, attribution: readAttribution() }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Couldn't send your message.");
      form.reset();
      setStatus({ kind: "sent" });
      // Dedicated thank-you page (the ads conversion URL). Only the enquiry type goes in the URL.
      try {
        sessionStorage.setItem("lead-submitted", "1");
      } catch {}
      router.push(`/thank-you/?type=${encodeURIComponent(String(data.type ?? "other"))}`);
    } catch (err) {
      setStatus({ kind: "error", msg: err instanceof Error ? err.message : "Couldn't send your message." });
    }
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="rounded-[var(--radius)] bg-brand-50 p-8">
        <p className="text-xl font-bold text-brand-700">Thanks — message received.</p>
        <p className="mt-2 text-text">I reply within one working day. A copy of the details is in my inbox, not a mailing list.</p>
      </div>
    );
  }

  const field = "mt-1.5 w-full rounded-[10px] border border-line bg-white px-4 py-3 text-base outline-none sm:text-sm focus:border-brand focus:ring-2 focus:ring-brand/30";
  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-ink">
          Name
          <input name="name" required maxLength={120} autoComplete="name" className={field} />
        </label>
        <label className="text-sm font-medium text-ink">
          Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-ink">
          Company <span className="text-muted">(optional)</span>
          <input name="company" maxLength={160} autoComplete="organization" className={field} />
        </label>
        <label className="text-sm font-medium text-ink">
          I&apos;m reaching out about
          <select name="type" className={field} defaultValue={defaultType}>
            <option value="fulltime">A full-time role</option>
            <option value="contract">A contract</option>
            <option value="project">A project</option>
            <option value="sprint">An AI design sprint</option>
            <option value="other">Something else</option>
          </select>
        </label>
      </div>
      <label className="text-sm font-medium text-ink">
        Message
        <textarea name="message" required minLength={10} maxLength={5000} rows={6} className={field} placeholder="What are you building, and where can I help?" />
      </label>
      {/* Honeypot: hidden from people, often filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label="Leave this field empty" className="hidden" />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status.kind === "sending"} className="min-h-12 w-full rounded-full bg-brand px-6 py-3 text-base font-semibold text-white hover:bg-brand-600 disabled:opacity-50 sm:w-auto sm:text-sm">
          {status.kind === "sending" ? "Sending…" : "Send message"}
        </button>
        {status.kind === "error" && (
          <p role="alert" className="text-sm text-red-600">
            {status.msg} Or email hello@aliaziz.design.
          </p>
        )}
      </div>
    </form>
  );
}
