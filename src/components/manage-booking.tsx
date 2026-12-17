"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type B = { type: string; typeName: string; start: string; end: string; status: string; meetUrl: string | null; name: string; tz: string | null };

export function ManageBooking() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [b, setB] = useState<B | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [past, setPast] = useState(false);
  const [tz] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      return "UTC";
    }
  });

  useEffect(() => {
    fetch(`/api/book/lookup/?token=${encodeURIComponent(token)}`, { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "Booking not found.");
        setB(d);
        setPast(Date.parse(d.start) < Date.now());
      })
      .catch((e) => setError(e.message));
  }, [token]);

  async function cancel() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/book/cancel/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error ?? "Couldn't cancel.");
      setB((x) => (x ? { ...x, status: "cancelled" } : x));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't cancel.");
    } finally {
      setBusy(false);
    }
  }

  if (error && !b)
    return (
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Booking not found</h1>
        <p className="mt-3 text-text">
          The link may be incomplete. You can{" "}
          <a href="/book/" className="font-medium text-ink underline underline-offset-2">
            book a new time
          </a>{" "}
          or reply to your confirmation email.
        </p>
      </div>
    );
  if (!b) return <div className="h-48 animate-pulse rounded-[var(--radius)] bg-surface" />;

  const f = (o: Intl.DateTimeFormatOptions, iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...o }).format(new Date(iso));
  const t = (iso: string) => f({ hour: "numeric", minute: "2-digit", hour12: true }, iso);

  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-muted uppercase">{b.status === "cancelled" ? "Cancelled" : past ? "Past call" : "Your booking"}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{b.typeName}</h1>
      <p className={`mt-3 text-lg ${b.status === "cancelled" ? "text-muted line-through" : "text-text"}`}>
        {f({ weekday: "long", day: "numeric", month: "long", year: "numeric" }, b.start)}, {t(b.start)} – {t(b.end)} <span className="text-muted">({tz.replace(/_/g, " ")})</span>
      </p>
      {b.status === "confirmed" && b.meetUrl && !past && (
        <p className="mt-3 text-text">
          Join:{" "}
          <a href={b.meetUrl} className="font-medium text-ink underline underline-offset-2">
            {b.meetUrl.replace(/^https:\/\//, "")}
          </a>
        </p>
      )}
      {b.status === "confirmed" && !past && (
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" disabled={busy} onClick={() => router.push(`/book/?type=${encodeURIComponent(b.type)}&reschedule=${encodeURIComponent(token)}`)} className="min-h-12 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50">
            Pick a new time
          </button>
          <button type="button" disabled={busy} onClick={() => cancel()} className="min-h-12 rounded-full border border-line px-6 py-3 text-sm font-semibold text-ink disabled:opacity-50">
            Cancel the call
          </button>
        </div>
      )}
      {b.status === "confirmed" && !past && <p className="mt-3 text-sm text-muted">This call stays booked until you confirm a new time.</p>}
      {b.status === "cancelled" && (
        <p className="mt-6 text-text">
          This call is cancelled.{" "}
          <a href={`/book/?type=${encodeURIComponent(b.type)}`} className="font-medium text-ink underline underline-offset-2">
            Book another time
          </a>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
