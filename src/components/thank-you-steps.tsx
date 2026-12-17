"use client";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui";
import { LeadEvent } from "@/components/lead-event";
import { profile } from "@/content/profile";
import { NEXT_STEPS, TYPE_LABEL, type Enquiry } from "@/lib/email-templates";

const TYPES = Object.keys(TYPE_LABEL) as Enquiry["type"][];
const local = (href: string) => href.replace(profile.site, "") || "/";

/** Reads ?type= (render inside <Suspense>). */
export function ThankYouSteps({ calendly }: { calendly?: string }) {
  return <Steps type={useSearchParams().get("type")} track calendly={calendly} />;
}

/** Next steps for an enquiry type; unknown or missing → the general set. Safe to prerender. */
export function Steps({ type: t, track = false, calendly = profile.bookCall }: { type: string | null; track?: boolean; calendly?: string }) {
  const type: Enquiry["type"] = TYPES.includes(t as Enquiry["type"]) ? (t as Enquiry["type"]) : "other";
  const next = NEXT_STEPS[type];
  const extraHref = local(next.extra.href);
  const steps = [
    { title: "I reply within one working day", body: next.intro },
    { title: "Want to talk sooner?", body: "Pick a time for a 15-minute intro call and we'll go through it together." },
    { title: next.extra.label, body: next.extra.note },
  ];
  return (
    <>
      {track && <LeadEvent type={type} />}
      <h2 className="mt-12 text-xs font-bold tracking-[0.12em] text-muted uppercase">What happens next</h2>
      <ol className="mt-5 space-y-6">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-white">{i + 1}</span>
            <span>
              <span className="block font-semibold text-ink">{s.title}</span>
              <span className="mt-1 block leading-relaxed text-muted">{s.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button href={calendly} variant="brand">
          Book a 15-min call ↗
        </Button>
        <Button href={extraHref} variant="ghost" external={extraHref.endsWith(".pdf")}>
          {next.extra.label}
        </Button>
      </div>
    </>
  );
}
