"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "./ui";

type B = { type: string; typeName: string; start: string; end: string; status: string; meetUrl: string | null; name: string; tz: string | null; invited: boolean };

const stamp = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function BookingThanks() {
  const token = useSearchParams().get("t") ?? "";
  const [b, setB] = useState<B | null>(null);
  const [error, setError] = useState("");
  const [tz] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      return "UTC";
    }
  });

  useEffect(() => {
    if (!token) return;
    fetch(`/api/book/lookup/?token=${encodeURIComponent(token)}`, { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setB(d);
        // Conversion fires once, only right after booking (not on reloads or shared links).
        try {
          if (sessionStorage.getItem("call-booked") === token) {
            sessionStorage.removeItem("call-booked");
            const w = window as unknown as { dataLayer?: unknown[] };
            (w.dataLayer = w.dataLayer || []).push({ event: "call_booked", call_type: d.type });
          }
        } catch {}
      })
      .catch(() => setError("notfound"));
  }, [token]);

  if (error || !token)
    return (
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Thanks for booking</h1>
        <p className="mt-3 text-text">Your confirmation email has all the details, including the link to reschedule or cancel.</p>
        <div className="mt-6">
          <Button href="/work/" variant="ink">
            See my work
          </Button>
        </div>
      </div>
    );
  if (!b) return <div className="h-64 animate-pulse rounded-[var(--radius)] bg-surface" />;

  const f = (o: Intl.DateTimeFormatOptions, iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...o }).format(new Date(iso));
  const t = (iso: string) => f({ hour: "numeric", minute: "2-digit", hour12: true }, iso);
  const title = `${b.typeName} with Ali Aziz`;
  const details = `${b.meetUrl ? `Join: ${b.meetUrl}\n` : ""}Manage: https://aliaziz.design/book/manage/${token}/`;
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${stamp(b.start)}/${stamp(b.end)}&details=${encodeURIComponent(details)}${b.meetUrl ? `&location=${encodeURIComponent(b.meetUrl)}` : ""}`;
  const outlook = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${encodeURIComponent(b.start)}&enddt=${encodeURIComponent(b.end)}&body=${encodeURIComponent(details)}`;
  const pill = "inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium text-ink hover:border-brand-200";

  return (
    <div>
      <div className="flex items-center gap-3">
        <Image src="/ali-headshot.webp" alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
        <div>
          <p className="font-semibold text-ink">Ali Aziz</p>
          <p className="text-sm text-muted">AI-Native Product Designer & Design Engineer</p>
        </div>
      </div>
      <p className="mt-8 text-sm font-semibold tracking-wide text-muted uppercase">You&apos;re booked</p>
      <h1 className="mt-2 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">Thanks, {b.name}. Talk soon.</h1>

      <dl className="mt-8 grid gap-4 rounded-[var(--radius)] border border-line bg-surface-2 p-6 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted">Call</dt>
        <dd className="font-medium text-ink">{b.typeName}</dd>
        <dt className="text-sm text-muted">When</dt>
        <dd className="font-medium text-ink">
          {f({ weekday: "long", day: "numeric", month: "long" }, b.start)}, {t(b.start)} – {t(b.end)} <span className="font-normal text-muted">({tz.replace(/_/g, " ")})</span>
        </dd>
        <dt className="text-sm text-muted">Where</dt>
        <dd className="font-medium text-ink">
          {b.meetUrl ? (
            <a href={b.meetUrl} className="underline underline-offset-2">
              {b.meetUrl.replace(/^https:\/\//, "")}
            </a>
          ) : (
            "Google Meet: I'll email you the link"
          )}
        </dd>
      </dl>

      <p className="mt-6 text-text">
        {b.invited ? "A Google Calendar invite and a confirmation email are on their way to you." : "A confirmation email with the calendar file is on its way to you."}
      </p>
      {!b.invited && (
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={gcal} target="_blank" rel="noopener noreferrer" className={pill}>
            Add to Google Calendar
          </a>
          <a href={outlook} target="_blank" rel="noopener noreferrer" className={pill}>
            Add to Outlook
          </a>
          <a href={`/api/book/ics/?t=${encodeURIComponent(token)}`} className={pill}>
            Apple / other (.ics)
          </a>
        </div>
      )}

      <h2 className="mt-12 text-xl font-bold tracking-tight">Before we talk</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        <li className="rounded-[var(--radius)] border border-line p-5">
          <p className="font-semibold text-ink">See the work</p>
          <p className="mt-1 text-sm text-muted">Case studies with the outcomes behind them.</p>
          <Link href="/work/" className="mt-3 inline-block text-sm font-medium text-ink underline underline-offset-2">
            Selected work
          </Link>
        </li>
        <li className="rounded-[var(--radius)] border border-line p-5">
          <p className="font-semibold text-ink">Share context</p>
          <p className="mt-1 text-sm text-muted">A job description, a deck or a link? Reply to the confirmation email.</p>
        </li>
        <li className="rounded-[var(--radius)] border border-line p-5">
          <p className="font-semibold text-ink">One-page résumé</p>
          <p className="mt-1 text-sm text-muted">Roles, clients and tools at a glance.</p>
          <a href="/ali-aziz-resume.pdf" className="mt-3 inline-block text-sm font-medium text-ink underline underline-offset-2">
            Download PDF
          </a>
        </li>
      </ul>

      <p className="mt-10 text-sm text-muted">
        Need another time?{" "}
        <a href={`/book/manage/${token}/`} className="font-medium text-ink underline underline-offset-2">
          Reschedule or cancel
        </a>
      </p>
    </div>
  );
}
