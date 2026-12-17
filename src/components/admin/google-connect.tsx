"use client";

import { useState, useTransition } from "react";
import { disconnectGoogleAction, saveExtraCalendarsAction, saveGoogleClientAction } from "@/app/admin/(panel)/bookings/actions";

type Status = { hasClient: boolean; clientId: string; connected: boolean; email: string; connectedAt: string; lastError: string; extraCalendars: string[] };

export function GoogleConnect({ status, redirectUri, notice }: { status: Status; redirectUri: string; notice: string }) {
  const [id, setId] = useState(status.clientId);
  const [secret, setSecret] = useState("");
  const [extra, setExtra] = useState(status.extraCalendars.join("\n"));
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const input = "w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm text-ink";

  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">Google Calendar</p>
          <p className="mt-1 text-sm text-muted">
            {status.connected ? (
              <>
                Connected as <strong className="text-ink">{status.email || "your Google account"}</strong>. Busy times are skipped, and each booking is added to your calendar with its own Meet link.
              </>
            ) : (
              "Not connected. Without it, slots only follow your weekly hours, and guests get the fallback link and a calendar file."
            )}
          </p>
        </div>
        {status.connected ? (
          <button type="button" disabled={pending} onClick={() => start(async () => setMsg(await disconnectGoogleAction()))} className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink">
            Disconnect
          </button>
        ) : (
          status.hasClient && (
            <a href="/api/admin/google/connect/" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
              Connect Google Calendar
            </a>
          )
        )}
      </div>
      {notice && <p className={`mt-3 text-sm ${notice === "connected" ? "text-emerald-700" : "text-red-600"}`}>{notice === "connected" ? "Connected." : `Google said: ${notice}`}</p>}
      {status.lastError && <p className="mt-3 text-sm text-red-600">Last problem: {status.lastError}</p>}

      {status.connected && (
        <div className="mt-4 rounded-lg bg-surface/60 p-4">
          <p className="text-sm font-semibold text-ink">Also skip busy times from</p>
          <p className="mt-1 text-xs text-muted">
            Other Google calendars, one per line (e.g. another Gmail address). In that calendar&apos;s settings, share it with {status.email || "the connected account"} as &quot;See only free/busy&quot;.
          </p>
          <textarea value={extra} onChange={(e) => setExtra(e.target.value)} rows={2} className={`${input} mt-2 max-w-md font-mono`} placeholder="someone@gmail.com" />
          <button type="button" disabled={pending} onClick={() => start(async () => setMsg(await saveExtraCalendarsAction(extra)))} className="mt-2 block rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">
            Save and check
          </button>
        </div>
      )}

      {!status.connected && (
        <details className="mt-4 rounded-lg bg-surface/60 p-4" open={!status.hasClient}>
          <summary className="cursor-pointer text-sm font-semibold text-ink">{status.hasClient ? "Change the OAuth client" : "Set up (free, about 10 minutes, once)"}</summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-text">
            <li>
              Open <span className="font-medium">console.cloud.google.com</span>, signed in as the Google account whose calendar you use. Create a project, e.g. &quot;aliaziz-booking&quot;.
            </li>
            <li>APIs &amp; Services → Library → enable <span className="font-medium">Google Calendar API</span>.</li>
            <li>
              OAuth consent screen: External, app name &quot;Ali Aziz booking&quot;, your email. Add yourself as a test user, then click <span className="font-medium">Publish app</span> (otherwise Google logs you out every 7 days).
            </li>
            <li>
              Credentials → Create credentials → OAuth client ID → Web application. Authorised redirect URI:
              <code className="mt-1 block rounded bg-white px-2 py-1 font-mono text-xs break-all">{redirectUri}</code>
            </li>
            <li>Paste the client ID and secret below, save, then click Connect. Google will warn that the app isn&apos;t verified: it&apos;s yours, so choose Advanced → Continue.</li>
          </ol>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-muted">
              Client ID
              <input value={id} onChange={(e) => setId(e.target.value)} className={`${input} mt-1`} placeholder="….apps.googleusercontent.com" />
            </label>
            <label className="text-xs text-muted">
              Client secret {status.hasClient && "(leave empty to keep)"}
              <input type="password" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="off" className={`${input} mt-1`} />
            </label>
          </div>
          <button type="button" disabled={pending || !id} onClick={() => start(async () => setMsg(await saveGoogleClientAction(id, secret)))} className="mt-3 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">
            Save client
          </button>
        </details>
      )}
      {msg && <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.message}</p>}
    </section>
  );
}
