// Tracking centre settings (Admin → Tracking): which tags load and which actions count as conversions.
import { getSetting, setSetting } from "@/lib/settings";

export type TrackEvent = {
  id: string;
  enabled: boolean;
  label: string;
  /** click: CSS selector match · pageview: URL path starts with · datalayer: an event the site already pushes */
  trigger: "click" | "pageview" | "datalayer";
  match: string;
  ga4Event: string;
  metaEvent: string;
  linkedinConversionId: string;
};

export type Tracking = {
  gtm: { enabled: boolean; id: string };
  ga4: { enabled: boolean; id: string };
  metaPixel: { enabled: boolean; id: string };
  clarity: { enabled: boolean; id: string };
  linkedin: { enabled: boolean; id: string };
  consent: "always" | "after-accept";
  events: TrackEvent[];
};

const ev = (id: string, label: string, trigger: TrackEvent["trigger"], match: string, ga4Event: string, metaEvent = ""): TrackEvent => ({ id, enabled: true, label, trigger, match, ga4Event, metaEvent, linkedinConversionId: "" });

export const TRACKING_DEFAULTS: Tracking = {
  gtm: { enabled: false, id: "" },
  ga4: { enabled: false, id: "" },
  metaPixel: { enabled: false, id: "" },
  clarity: { enabled: false, id: "" },
  linkedin: { enabled: false, id: "" },
  consent: "always",
  events: [
    ev("lead_submitted", "Enquiry sent (contact form)", "datalayer", "lead_submitted", "generate_lead", "Lead"),
    ev("call_booked", "Call booked (on-site booking)", "datalayer", "call_booked", "book_call", "Schedule"),
    ev("book_call", "Book a call click", "click", 'a[href*="/book/"]', "book_call_click"),
    ev("email_click", "Email click", "click", 'a[href^="mailto:"]', "contact_email", "Contact"),
    ev("cv_download", "CV download", "click", 'a[href$=".pdf"]', "file_download"),
    ev("linkedin_click", "LinkedIn profile click", "click", 'a[href*="linkedin.com/in/"]', "social_click"),
    ev("chat_open", "AI chat opened", "datalayer", "chat_open", "chat_open"),
    ev("case_study_view", "Case study viewed", "pageview", "/work/*/", "view_case_study", "ViewContent"),
    ev("hire_page_view", "Hire me page viewed", "pageview", "/hire/", "view_hire_page"),
  ],
};

export const tracking = () => {
  const t = getSetting("tracking", TRACKING_DEFAULTS);
  if (!Array.isArray(t.events)) return { ...t, events: TRACKING_DEFAULTS.events };
  // Calendly was replaced by on-site booking (16 Dec 2026): point old saved click rules at /book/
  // and add new default events that a saved list doesn't have yet.
  const events = t.events.map((e) =>
    e.id === "book_call" && /calendly/i.test(e.match) ? { ...e, match: 'a[href*="/book/"]', ga4Event: e.ga4Event === "book_call" ? "book_call_click" : e.ga4Event, metaEvent: e.metaEvent === "Schedule" ? "" : e.metaEvent } : e,
  );
  for (const d of TRACKING_DEFAULTS.events) if (!events.some((e) => e.id === d.id)) events.unshift(d);
  return { ...t, events };
};

/** Pulls the ID out of a pasted snippet, e.g. GTM-XXXX from a full <script> block. */
const ID = {
  gtm: /GTM-[A-Z0-9]+/i,
  ga4: /G-[A-Z0-9]+/i,
  metaPixel: /\b\d{10,20}\b/,
  clarity: /\b[a-z0-9]{8,12}\b/i,
  linkedin: /\b\d{5,10}\b/,
};
export function cleanId(kind: keyof typeof ID, raw: string) {
  const s = raw.trim();
  if (!s) return "";
  const m = s.match(ID[kind]);
  return (m ? m[0] : s).slice(0, 40).replace(/[^A-Za-z0-9-]/g, "");
}

export function saveTracking(t: Tracking) {
  const tag = (k: keyof typeof ID) => ({ enabled: !!t[k]?.enabled, id: cleanId(k, String(t[k]?.id ?? "")) });
  setSetting("tracking", {
    gtm: tag("gtm"),
    ga4: tag("ga4"),
    metaPixel: tag("metaPixel"),
    clarity: tag("clarity"),
    linkedin: tag("linkedin"),
    consent: t.consent === "after-accept" ? "after-accept" : "always",
    events: (t.events ?? []).slice(0, 40).map((e, i) => ({
      id: String(e.id || `event_${i + 1}`).replace(/[^a-z0-9_]/gi, "_").slice(0, 40),
      enabled: !!e.enabled,
      label: String(e.label ?? "").slice(0, 80),
      trigger: ["click", "pageview", "datalayer"].includes(e.trigger) ? e.trigger : "click",
      match: String(e.match ?? "").slice(0, 200),
      ga4Event: String(e.ga4Event ?? "").replace(/[^a-z0-9_]/gi, "_").slice(0, 40),
      metaEvent: String(e.metaEvent ?? "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 40),
      linkedinConversionId: String(e.linkedinConversionId ?? "").replace(/\D/g, "").slice(0, 12),
    })),
  });
}

/** The tags that will actually load (switched on and with an ID). */
export function activeTags(t = tracking()) {
  return {
    gtm: t.gtm.enabled && t.gtm.id ? t.gtm.id : "",
    ga4: t.ga4.enabled && t.ga4.id ? t.ga4.id : "",
    pixel: t.metaPixel.enabled && t.metaPixel.id ? t.metaPixel.id : "",
    clarity: t.clarity.enabled && t.clarity.id ? t.clarity.id : "",
    linkedin: t.linkedin.enabled && t.linkedin.id ? t.linkedin.id : "",
  };
}
