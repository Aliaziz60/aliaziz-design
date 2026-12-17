"use client";

import { useState, useTransition } from "react";
import { saveTrackingAction } from "@/app/admin/(panel)/tracking/actions";
import type { TrackEvent, Tracking } from "@/lib/tracking";

const input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink";
const TAGS: { k: "gtm" | "ga4" | "metaPixel" | "clarity" | "linkedin"; label: string; ph: string; help: string }[] = [
  { k: "gtm", label: "Google Tag Manager", ph: "GTM-XXXXXXX", help: "tagmanager.google.com → your container → the ID next to its name." },
  { k: "ga4", label: "Google Analytics 4", ph: "G-XXXXXXXXXX", help: "Admin → Data streams → Web → Measurement ID. If GA4 runs inside GTM, leave this off to avoid double counting." },
  { k: "linkedin", label: "LinkedIn Insight Tag", ph: "1234567", help: "Campaign Manager → Analyze → Insight Tag → Partner ID. Useful for recruiter-targeted ads." },
  { k: "metaPixel", label: "Meta Pixel", ph: "123456789012345", help: "Events Manager → Data sources → your pixel → Settings → Pixel ID." },
  { k: "clarity", label: "Microsoft Clarity", ph: "abcd1234ef", help: "clarity.microsoft.com → project → Settings → Overview → Project ID. Free heatmaps and recordings." },
];

export function TrackingForm({ initial }: { initial: Tracking }) {
  const [t, setT] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(t) !== saved;
  const setEv = (i: number, patch: Partial<TrackEvent>) => setT({ ...t, events: t.events.map((e, j) => (j === i ? { ...e, ...patch } : e)) });

  return (
    <div className="space-y-6 pb-24">
      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="font-semibold text-ink">Tags</h2>
        <p className="mt-1 text-sm text-muted">Enter only the ID in each box (pasting the full snippet also works; the ID is pulled out on save). A tag loads only when it is switched on and has an ID.</p>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {TAGS.map(({ k, label, ph, help }) => (
            <div key={k}>
              <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                <input type="checkbox" checked={t[k].enabled} onChange={(e) => setT({ ...t, [k]: { ...t[k], enabled: e.target.checked } })} />
                {label}
              </label>
              <input value={t[k].id} onChange={(e) => setT({ ...t, [k]: { ...t[k], id: e.target.value } })} placeholder={ph} aria-label={`${label} ID`} className={`${input} mt-2`} />
              <p className="mt-1 text-xs text-muted">{help}</p>
            </div>
          ))}
          <div>
            <label className="text-sm font-semibold text-ink" htmlFor="consent">When to load the tags</label>
            <select id="consent" value={t.consent} onChange={(e) => setT({ ...t, consent: e.target.value as Tracking["consent"] })} className={`${input} mt-2`}>
              <option value="always">On every visit</option>
              <option value="after-accept">Only after the visitor accepts the cookie banner (needed for EU/UK visitors)</option>
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="font-semibold text-ink">Conversion events</h2>
        <p className="mt-1 text-sm text-muted">
          Each event is pushed to the <code className="text-xs">dataLayer</code> (for GTM triggers), sent to GA4 and Meta with the names below, tagged in Clarity, and sent to LinkedIn when a conversion ID is set. “Site event” rules listen for
          events the site already sends: <code className="text-xs">lead_submitted</code> (enquiry sent) and <code className="text-xs">chat_open</code>.
        </p>
        <div className="mt-4 space-y-3">
          {t.events.map((e, i) => (
            <details key={i} className="rounded-xl border border-line bg-surface/50">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                <input type="checkbox" checked={e.enabled} onClick={(x) => x.stopPropagation()} onChange={(x) => setEv(i, { enabled: x.target.checked })} aria-label={`Turn ${e.label} on or off`} />
                <span className="font-medium text-ink">{e.label || "New event"}</span>
                <span className="truncate text-xs text-muted">{e.trigger === "click" ? `click ${e.match}` : e.trigger === "pageview" ? `page ${e.match}` : `site event ${e.match}`}</span>
              </summary>
              <div className="grid gap-3 border-t border-line p-4 sm:grid-cols-2">
                <label className="text-xs text-muted">Label (in reports)<input value={e.label} onChange={(x) => setEv(i, { label: x.target.value })} className={`${input} mt-1`} /></label>
                <label className="text-xs text-muted">Event name (dataLayer / GTM trigger)<input value={e.id} onChange={(x) => setEv(i, { id: x.target.value })} className={`${input} mt-1`} /></label>
                <label className="text-xs text-muted">
                  Fires on
                  <select value={e.trigger} onChange={(x) => setEv(i, { trigger: x.target.value as TrackEvent["trigger"] })} className={`${input} mt-1`}>
                    <option value="click">Click on an element</option>
                    <option value="pageview">Visit to a page</option>
                    <option value="datalayer">Site event</option>
                  </select>
                </label>
                <label className="text-xs text-muted">
                  {e.trigger === "click" ? "CSS selector, e.g. a[href^=\"mailto:\"]" : e.trigger === "pageview" ? "Page path: /hire/ = starts with; /work/*/ = any case study" : "Site event name"}
                  <input value={e.match} onChange={(x) => setEv(i, { match: x.target.value })} className={`${input} mt-1 font-mono text-xs`} />
                </label>
                <label className="text-xs text-muted">GA4 event name<input value={e.ga4Event} onChange={(x) => setEv(i, { ga4Event: x.target.value })} className={`${input} mt-1`} /></label>
                <label className="text-xs text-muted">Meta Pixel event (Lead, Contact, Schedule, ViewContent…)<input value={e.metaEvent} onChange={(x) => setEv(i, { metaEvent: x.target.value })} className={`${input} mt-1`} /></label>
                <label className="text-xs text-muted">LinkedIn conversion ID (optional)<input value={e.linkedinConversionId} onChange={(x) => setEv(i, { linkedinConversionId: x.target.value })} className={`${input} mt-1`} /></label>
                <div className="flex items-end justify-end">
                  <button type="button" onClick={() => setT({ ...t, events: t.events.filter((_, j) => j !== i) })} className="text-xs font-medium text-red-600 hover:underline">Remove event</button>
                </div>
              </div>
            </details>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setT({ ...t, events: [...t.events, { id: `event_${t.events.length + 1}`, enabled: true, label: "New event", trigger: "click", match: "", ga4Event: "", metaEvent: "", linkedinConversionId: "" }] })}
          className="mt-3 rounded-full border border-dashed border-line px-4 py-2 text-sm font-medium text-ink"
        >
          + Add event
        </button>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur sm:px-8 md:left-60">
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={() =>
            start(async () => {
              const r = await saveTrackingAction(JSON.stringify(t));
              setMsg(r);
              if (r.ok) setSaved(JSON.stringify(t));
            })
          }
          className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          {pending ? "Saving…" : "Save & publish"}
        </button>
        <span role="status" className={`text-sm ${dirty ? "text-amber-600" : msg?.ok ? "text-emerald-600" : "text-red-600"}`}>{dirty ? "Unsaved changes" : msg?.message}</span>
      </div>
    </div>
  );
}
