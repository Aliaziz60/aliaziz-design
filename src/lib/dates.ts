/**
 * Dates for sitemaps, feeds and structured data. Post dates come from the old WordPress export without a time zone,
 * which Google rejects in sitemaps ("Invalid date"); treat them as UTC and always emit full ISO 8601 with a zone.
 */
export function isoDate(d: string | undefined | null): string | undefined {
  if (!d) return undefined;
  const hasZone = /([zZ]|[+-]\d\d:?\d\d)$/.test(d);
  const t = new Date(hasZone || d.length <= 10 ? d : `${d}Z`);
  return Number.isNaN(t.getTime()) ? undefined : t.toISOString();
}

/** The latest of several dates (ISO), ignoring empty ones. */
export function latest(...dates: (string | undefined | null)[]): string | undefined {
  return dates.map(isoDate).filter((x): x is string => !!x).sort().pop();
}
