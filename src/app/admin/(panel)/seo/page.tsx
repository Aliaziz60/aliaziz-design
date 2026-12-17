import { IndexNowButton, RunAuditButton } from "@/components/admin/seo-buttons";
import { Icon } from "@/components/admin/icons";
import { requireAdmin } from "@/lib/admin-auth";
import { lastRun, runHistory, type Check } from "@/lib/seo-audit";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "SEO & AI search" };

const tone = (n: number) => (n >= 90 ? "text-emerald-600" : n >= 70 ? "text-amber-600" : "text-red-600");

function Checks({ items }: { items: Check[] }) {
  return (
    <ul className="mt-3 space-y-2.5">
      {items.map((c) => (
        <li key={c.label} className="flex gap-2.5 text-sm">
          <Icon name={c.ok ? "check" : "alert"} className={`mt-0.5 size-4 shrink-0 ${c.ok ? "text-emerald-600" : "text-amber-600"}`} />
          <span>
            <span className="font-medium text-ink">{c.label}</span> <span className="text-muted">· {c.detail}</span>
            {!c.ok && c.fix && <span className="block text-xs text-amber-700 dark:text-amber-400">Fix: {c.fix}</span>}
            {c.href && (
              <a href={c.href} target={c.href.startsWith("/admin") ? undefined : "_blank"} className="ml-1 text-xs text-muted underline underline-offset-2">open</a>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function SeoPage() {
  await requireAdmin();
  const run = lastRun();
  const history = runHistory();
  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">SEO &amp; AI search</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            How Google and AI assistants (ChatGPT, Perplexity, Gemini, Copilot, Claude) read the site: titles, descriptions, images, structured data and the signals that get you cited. The check opens every page in the sitemap, exactly as a crawler does.
          </p>
        </div>
        <RunAuditButton />
      </div>

      {!run ? (
        <p className="mt-8 rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">No check has run yet. Click “Run check now”; it takes about 10–20 seconds.</p>
      ) : (
        <>
          <p className="mt-4 text-xs text-muted">Last checked {run.at} UTC · {run.pages.length} pages. After editing content, run it again.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-4">
            {[
              ["SEO", run.seo, "Pages Google can rank"],
              ["AEO", run.aeo, "Answer engines can read it"],
              ["GEO", run.geo, "AI assistants trust & cite it"],
              ["Pages with issues", run.pages.filter((p) => p.issues.length).length, `of ${run.pages.length} checked`],
            ].map(([k, v, sub], i) => (
              <div key={k} className="rounded-xl border border-line bg-white p-4">
                <p className={`text-3xl font-bold tabular-nums ${i < 3 ? tone(Number(v)) : Number(v) ? "text-amber-600" : "text-emerald-600"}`}>
                  {v}
                  {i < 3 && <span className="text-sm font-medium text-muted">/100</span>}
                </p>
                <p className="mt-1 text-sm font-medium text-ink">{k}</p>
                <p className="text-xs text-muted">{sub}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_300px]">
            <section className="rounded-xl border border-line bg-white p-5">
              <h2 className="font-semibold text-ink">AEO: visibility in AI answers</h2>
              <Checks items={run.aeoChecks} />
            </section>
            <section className="rounded-xl border border-line bg-white p-5">
              <h2 className="font-semibold text-ink">Structured data coverage</h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {Object.entries(run.schema)
                  .filter(([t]) => !/PostalAddress|CollegeOrUniversity|ListItem|ImageObject|EntryPoint|Answer|Question/.test(t))
                  .sort((a, b) => b[1] - a[1])
                  .map(([t, n]) => (
                    <li key={t} className="flex justify-between">
                      <span className="text-text">{t}</span>
                      <span className="font-medium text-ink tabular-nums">{n}</span>
                    </li>
                  ))}
              </ul>
              <p className="mt-3 text-xs text-muted">Pages carrying each type, counted from the live pages.</p>
            </section>
          </div>

          <section className="mt-4 rounded-xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold text-ink">
                GEO: being cited by ChatGPT, Perplexity, Gemini &amp; Copilot <span className={`ml-1 text-sm ${tone(run.geo)}`}>{run.geo}/100</span>
              </h2>
              <IndexNowButton />
            </div>
            <Checks items={run.geoChecks} />
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-medium text-ink">GEO writing rules for case studies and posts</summary>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-text">
                <li><b>Answer first.</b> The first lines under a heading answer the question in one or two sentences; detail comes after.</li>
                <li><b>Question headings.</b> Write H2s the way recruiters and founders ask: “How do you design AI agents people trust?”</li>
                <li><b>Key takeaways.</b> Open every article with 3–5 bullet facts an assistant can quote as they are.</li>
                <li><b>Real numbers, named entity.</b> Say “Ali Aziz, AI-native product designer” and give outcomes tied to a date or milestone. Never invent figures.</li>
                <li><b>One idea per paragraph.</b> Engines lift single paragraphs; make each one stand alone.</li>
                <li><b>Keep it fresh.</b> Update the “modified” date when facts change; stale pages are cited less.</li>
                <li><b>Same facts everywhere.</b> Title, location, availability and links match on the site, LinkedIn, Clutch and GitHub.</li>
              </ul>
            </details>
          </section>

          <section className="mt-4 overflow-hidden rounded-xl border border-line bg-white">
            <h2 className="px-5 pt-5 font-semibold text-ink">Every page</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-line text-xs text-muted">
                  <tr>
                    <th className="px-5 py-2 font-medium">Page</th>
                    <th className="px-3 py-2 font-medium">Title</th>
                    <th className="px-3 py-2 font-medium">Description</th>
                    <th className="px-3 py-2 font-medium">Words</th>
                    <th className="px-3 py-2 font-medium">To fix</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {[...run.pages]
                    .sort((a, b) => b.issues.length * 10 + b.warnings.length - (a.issues.length * 10 + a.warnings.length))
                    .map((p) => (
                      <tr key={p.url} className="align-top">
                        <td className="px-5 py-2.5">
                          <a href={p.url} target="_blank" className="font-medium text-ink hover:underline">{p.url}</a>
                          <span className="block text-[11px] text-muted">{p.status} · {p.ms} ms</span>
                        </td>
                        <td className="max-w-56 px-3 py-2.5 text-text">
                          <span className="line-clamp-2">{p.title}</span>
                          <span className={`text-[11px] ${p.title.length > 65 || p.title.length < 25 ? "text-amber-600" : "text-muted"}`}>{p.title.length} chars</span>
                        </td>
                        <td className="max-w-72 px-3 py-2.5 text-text">
                          <span className="line-clamp-2">{p.desc}</span>
                          <span className={`text-[11px] ${p.desc.length > 160 || p.desc.length < 70 ? "text-amber-600" : "text-muted"}`}>{p.desc.length} chars</span>
                        </td>
                        <td className="px-3 py-2.5 text-muted tabular-nums">{p.words}</td>
                        <td className="px-3 py-2.5 text-xs">
                          {p.issues.map((x) => <span key={x} className="block text-red-600">{x}</span>)}
                          {p.warnings.map((x) => <span key={x} className="block text-amber-600">{x}</span>)}
                          {!p.issues.length && !p.warnings.length && <span className="text-emerald-600">All clear</span>}
                        </td>
                        <td className="px-3 py-2.5">
                          <a href={p.editHref} className="text-xs font-medium text-ink underline underline-offset-2">Edit</a>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {history.length > 1 && (
            <section className="mt-4 rounded-xl border border-line bg-white p-5">
              <h2 className="font-semibold text-ink">Recent checks</h2>
              <ul className="mt-2 divide-y divide-line text-sm">
                {history.map((h) => (
                  <li key={h.id} className="flex gap-6 py-1.5 tabular-nums">
                    <span className="w-40 text-muted">{h.at.slice(0, 16)} UTC</span>
                    <span>SEO <b className={tone(h.seo)}>{h.seo}</b></span>
                    <span>AEO <b className={tone(h.aeo)}>{h.aeo}</b></span>
                    <span>GEO <b className={tone(h.geo)}>{h.geo}</b></span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
