"use client";

import { useEffect } from "react";

// Remembers where a visitor first came from (UTM tags, ad click IDs, referrer, landing page) so an
// enquiry can say which campaign or site brought it. Stored only in this browser; sent with the form.
export const ATTR_KEY = "aa-attribution";
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid", "li_fat_id", "msclkid", "ref"];

export function AttributionCapture() {
  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search);
      const tags = Object.fromEntries(KEYS.filter((k) => q.get(k)).map((k) => [k, q.get(k)!.slice(0, 120)]));
      const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer.slice(0, 200) : "";
      const now = { ...tags, ...(ref ? { referrer: ref } : {}), landing: location.pathname.slice(0, 120), at: new Date().toISOString().slice(0, 10) };
      const first = localStorage.getItem(ATTR_KEY);
      // First touch wins; a later campaign click is kept as "last".
      if (!first) localStorage.setItem(ATTR_KEY, JSON.stringify({ first: now }));
      else if (Object.keys(tags).length) localStorage.setItem(ATTR_KEY, JSON.stringify({ ...JSON.parse(first), last: now }));
    } catch {}
  }, []);
  return null;
}

export function readAttribution(): Record<string, unknown> | undefined {
  try {
    const v = localStorage.getItem(ATTR_KEY);
    return v ? { ...JSON.parse(v), page: location.pathname } : { page: location.pathname };
  } catch {
    return undefined;
  }
}
