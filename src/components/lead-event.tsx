"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * Fires one "lead_submitted" event on the thank-you page, only after a real form submit
 * (the form sets a one-time flag), so refreshes or direct visits don't count as conversions.
 * Google Tag Manager / GA4 / Google Ads / LinkedIn can listen for it once added.
 */
export function LeadEvent({ type }: { type: string }) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("lead-submitted") !== "1") return;
      sessionStorage.removeItem("lead-submitted");
      (window.dataLayer ??= []).push({ event: "lead_submitted", lead_type: type });
    } catch {}
  }, [type]);
  return null;
}
