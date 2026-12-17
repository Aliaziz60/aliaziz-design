import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Formats an assistant answer: headings, **bold**, bullet and numbered lists, and links.
 * Links are shown with readable labels (never raw paths) and repeated as buttons under the answer.
 */

export type LinkLabels = Record<string, string>;
type Found = { href: string; label: string };

// [label](href) | **bold** | https://… | /work/slug/ style site paths | email
const INLINE =
  /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|(https?:\/\/[^\s)]+[^\s).,;:!?])|((?<![\w/])\/(?:work|blog|hire|about|contact)(?:\/[a-z0-9-]+)*\/?|(?<![\w/])\/ali-aziz-resume\.pdf)|([\w.+-]+@[\w-]+\.[\w.]+\w)/g;

const norm = (href: string) => (href.startsWith("/") && !href.includes(".") && !href.endsWith("/") ? `${href}/` : href);

function labelFor(href: string, labels: LinkLabels, fallback?: string) {
  return labels[norm(href)] ?? fallback ?? href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function inline(text: string, labels: LinkLabels, found: Found[], key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(INLINE)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    last = i + m[0].length;
    const k = `${key}-${n++}`;
    if (m[3]) {
      out.push(<strong key={k} className="font-semibold">{m[3]}</strong>);
      continue;
    }
    if (m[6]) {
      out.push(<a key={k} href={`mailto:${m[6]}`} className="font-medium underline underline-offset-2">{m[6]}</a>);
      continue;
    }
    const href = norm(m[2] ?? m[4] ?? m[5]);
    const label = m[1] ?? labelFor(href, labels);
    if (!found.some((f) => f.href === href)) found.push({ href, label: labelFor(href, labels, m[1]) });
    out.push(<InlineLink key={k} href={href}>{label}</InlineLink>);
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  const cls = "font-medium underline decoration-ink/30 underline-offset-2 hover:decoration-ink";
  return href.startsWith("/") && !href.endsWith(".pdf") ? (
    <Link href={href} className={cls}>{children}</Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
  );
}

type Block = { kind: "h" | "p" | "ul" | "ol"; lines: string[] };

function blocks(src: string): Block[] {
  const out: Block[] = [];
  for (const raw of src.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) {
      out.push({ kind: "p", lines: [] }); // paragraph break
      continue;
    }
    const h = line.match(/^#{1,4}\s+(.*)$/);
    const ul = line.match(/^[-*•]\s+(.*)$/);
    const ol = line.match(/^\d+[.)]\s+(.*)$/);
    const kind = h ? "h" : ul ? "ul" : ol ? "ol" : "p";
    const text = (h ?? ul ?? ol)?.[1] ?? line;
    const prev = out[out.length - 1];
    if (kind !== "h" && prev && prev.kind === kind && prev.lines.length) prev.lines.push(text);
    else out.push({ kind, lines: [text] });
  }
  return out.filter((b) => b.lines.length);
}

export function ChatMarkdown({ text, labels, calendly }: { text: string; labels: LinkLabels; calendly: string }) {
  const found: Found[] = [];
  const body = blocks(text).map((b, i) => {
    const k = `b${i}`;
    if (b.kind === "h") return <p key={k} className="pt-1 text-[15px] font-semibold text-ink">{inline(b.lines[0].replace(/\*\*/g, ""), labels, found, k)}</p>;
    if (b.kind === "ul" || b.kind === "ol") {
      const List = b.kind === "ul" ? "ul" : "ol";
      return (
        <List key={k} className={`space-y-1.5 pl-5 ${b.kind === "ul" ? "list-disc marker:text-muted" : "list-decimal marker:text-muted"}`}>
          {b.lines.map((l, j) => <li key={j} className="pl-0.5">{inline(l, labels, found, `${k}-${j}`)}</li>)}
        </List>
      );
    }
    const text = b.lines.join(" ");
    const nodes = inline(text, labels, found, k);
    // A line that is only links ("See X or book a call") repeats the buttons below: skip it.
    const rest = text.replace(INLINE, "").replace(/\b(or|and|you can|see|visit|here|also)\b/gi, "").replace(/[\s,.:;·|–—→-]+/g, "");
    if (!rest && found.length) return null;
    return <p key={k}>{nodes}</p>;
  });

  const ctas = found.slice(0, 4);
  return (
    <div className="space-y-2.5">
      {body}
      {ctas.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1.5">
          {ctas.map((c) => {
            const primary = c.href === calendly;
            const external = !c.href.startsWith("/") || c.href.endsWith(".pdf");
            const cls = `inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold no-underline transition-colors sm:min-h-9 ${
              primary ? "bg-ink text-white hover:bg-ink/85" : "border border-line bg-white text-ink hover:border-ink"
            }`;
            const arrow = (
              <svg viewBox="0 0 16 16" className="size-3" fill="none" aria-hidden="true">
                <path d={external ? "M4 12 12 4M6 4h6v6" : "M3 8h10M9 4l4 4-4 4"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            );
            return external ? (
              <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" className={cls}>{c.label}{arrow}</a>
            ) : (
              <Link key={c.href} href={c.href} className={cls}>{c.label}{arrow}</Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
