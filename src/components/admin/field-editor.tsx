"use client";

// Builds an editing form from the shape of the content itself: text, long text, HTML, images, links,
// colours, numbers, switches, lists and nested groups. No per-field setup needed when content changes shape.
import { useState } from "react";
import { MediaPicker } from "./media-picker";
import { blankOf as blank, optionalOf, shapeOf } from "@/lib/shape";

type V = unknown;
type Obj = Record<string, V>;
const isObj = (v: V): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

const LONG = /^(body|context|problem|aiLayer|quote|excerpt|detail|intro|note|values|tagline|oneLiner|experience|output|what|caption|description|help|hours|rate|funding)$/;
const IMAGE = /^(cover|logo|img|src|poster|image|photo|icon|appIcon)$/;
const IMAGE_VALUE = /^\/.*\.(png|jpe?g|webp|avif|gif|svg)$/i;
const COLOR = /^(accent|color|colour)$/;

export const label = (k: string) =>
  k === "aiLayer" ? "AI layer" : k === "roleTag" ? "Role tag" : k === "oneLiner" ? "One-liner" : k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

const input =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-[14.5px] text-ink outline-none focus:border-ink/40 focus:ring-2 focus:ring-ink/10";
const join = (p: string, k: string | number) => (p ? `${p}.${k}` : String(k));
const small = "rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-ink/[0.06] hover:text-ink disabled:opacity-30";

function AutoText({ value, onChange, rows = 3, mono = false }: { value: string; onChange: (v: string) => void; rows?: number; mono?: boolean }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={Math.max(rows, Math.min(18, Math.ceil(value.length / 90) + value.split("\n").length - 1))}
      className={`${input} resize-y leading-relaxed ${mono ? "font-mono text-[12.5px]" : ""}`}
    />
  );
}

function HtmlField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [preview, setPreview] = useState(false);
  const wrap = (tag: string) => onChange(`${value}\n<${tag}></${tag}>`);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1">
        {["h2", "h3", "p", "ul", "blockquote"].map((t) => (
          <button key={t} type="button" onClick={() => wrap(t)} className={`${small} border border-line font-mono`}>
            &lt;{t}&gt;
          </button>
        ))}
        <button type="button" onClick={() => setPreview((p) => !p)} className={`${small} ml-auto border border-line`}>
          {preview ? "Edit HTML" : "Preview"}
        </button>
      </div>
      {preview ? (
        <div className="prose-post max-h-[70vh] overflow-auto rounded-lg border border-line bg-white p-5 text-text" dangerouslySetInnerHTML={{ __html: value }} />
      ) : (
        <AutoText value={value} onChange={onChange} rows={16} mono />
      )}
    </div>
  );
}

function ImageField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-start gap-3">
      <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt="" className="max-h-full max-w-full object-contain" /> : <span className="text-[10px] text-muted">None</span>}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <input value={value} onChange={(e) => onChange(e.target.value)} className={input} placeholder="/uploads/… or /legacy/…" />
        <div className="flex gap-1">
          <button type="button" onClick={() => setOpen(true)} className={`${small} border border-line`}>
            Choose or upload
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className={small}>
              Remove
            </button>
          )}
        </div>
      </div>
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(p) => (onChange(p), setOpen(false))} />}
    </div>
  );
}

function Scalar({ k, value, onChange }: { k: string; value: V; onChange: (v: V) => void }) {
  if (typeof value === "boolean")
    return (
      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-text">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[#2f5bea]" />
        {value ? "Yes" : "No"}
      </label>
    );
  if (typeof value === "number") return <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className={`${input} max-w-40`} />;
  const s = String(value ?? "");
  if (k === "html") return <HtmlField value={s} onChange={onChange} />;
  if (IMAGE.test(k) || IMAGE_VALUE.test(s)) return <ImageField value={s} onChange={onChange} />;
  if (COLOR.test(k))
    return (
      <div className="flex items-center gap-2">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(s) ? s : "#000000"} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 rounded border border-line" />
        <input value={s} onChange={(e) => onChange(e.target.value)} className={`${input} max-w-40 font-mono`} />
      </div>
    );
  if (LONG.test(k) || s.length > 90) return <AutoText value={s} onChange={onChange} />;
  return <input value={s} onChange={(e) => onChange(e.target.value)} className={input} />;
}

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const out = [...arr];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

function ListField({ k, value, onChange, template, path = "" }: { k: string; value: V[]; onChange: (v: V) => void; template?: V[]; path?: string }) {
  const sample = value.length ? value : template ?? [];
  const objects = sample.some(isObj);
  const shape = objects ? shapeOf(sample) : "";
  const optional = objects ? optionalOf(sample) : [];
  const title = (it: V, i: number) => {
    if (!isObj(it)) return `#${i + 1}`;
    const t = Object.values(it).find((x) => typeof x === "string" && x.trim()) as string | undefined;
    return t ? t.slice(0, 60) : `Item ${i + 1}`;
  };
  return (
    <div className="space-y-2">
      {value.map((it, i) => (
        <div key={i} data-path={join(path, i)} className={objects ? "rounded-xl border border-line bg-surface/60 p-3" : "flex items-start gap-1.5"}>
          {objects ? (
            <details open={value.length <= 3} data-acc={join(path, i)}>
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink">
                <span className="truncate">{title(it, i)}</span>
                <span className="ml-auto flex shrink-0 gap-0.5" onClick={(e) => e.preventDefault()}>
                  <button type="button" className={small} disabled={i === 0} onClick={() => onChange(move(value, i, -1))} aria-label="Move up">↑</button>
                  <button type="button" className={small} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label="Move down">↓</button>
                  <button type="button" className={small} onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
                </span>
              </summary>
              <div className="mt-3">
                <FieldEditor value={it} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} template={shape} optional={optional} path={join(path, i)} />
              </div>
            </details>
          ) : (
            <>
              <div className="min-w-0 flex-1">
                <Scalar k={k} value={it} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
              </div>
              <button type="button" className={small} disabled={i === 0} onClick={() => onChange(move(value, i, -1))} aria-label="Move up">↑</button>
              <button type="button" className={small} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label="Move down">↓</button>
              <button type="button" className={small} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove">✕</button>
            </>
          )}
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, objects ? blank(shape) : ""])} className={`${small} border border-dashed border-line px-3 py-1.5`}>
        + Add {objects ? "item" : "line"}
      </button>
    </div>
  );
}

/** One-line summary of a group for its accordion header. */
function preview(v: V): string {
  if (Array.isArray(v)) return `${v.length} item${v.length === 1 ? "" : "s"}`;
  if (isObj(v)) return Object.values(v).filter((x) => typeof x === "string" && x).slice(0, 2).join(" · ").slice(0, 90);
  return String(v ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 90);
}

/** A name → value table: rename, add and remove entries. */
export function MapField({ value, onChange }: { value: Obj; onChange: (v: Obj) => void }) {
  const entries = Object.entries(value);
  const sample = entries.find(([, v]) => v !== undefined)?.[1] ?? "";
  const rename = (i: number, name: string) => onChange(Object.fromEntries(entries.map(([k, v], j) => [j === i ? name : k, v])));
  return (
    <div className="space-y-2">
      {entries.map(([k, v], i) => (
        <div key={i} className="rounded-xl border border-line bg-surface/60 p-3">
          <div className="flex items-center gap-2">
            <input value={k} onChange={(e) => rename(i, e.target.value)} className={`${input} font-semibold`} aria-label="Name" />
            <button type="button" className={small} onClick={() => onChange(Object.fromEntries(entries.filter((_, j) => j !== i)))}>Remove</button>
          </div>
          <div className="mt-2">
            {isObj(v) ? (
              <FieldEditor value={v} onChange={(nv) => onChange(Object.fromEntries(entries.map(([kk, vv], j) => [kk, j === i ? nv : vv])))} template={isObj(sample) ? sample : undefined} />
            ) : (
              <Scalar k="" value={v} onChange={(nv) => onChange(Object.fromEntries(entries.map(([kk, vv], j) => [kk, j === i ? nv : vv])))} />
            )}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange({ ...value, [`New ${entries.length + 1}`]: blank(sample) })} className={`${small} border border-dashed border-line px-3 py-1.5`}>
        + Add entry
      </button>
    </div>
  );
}

/** Edits any JSON value. `template` lists fields this object may gain (from sibling items). */
export function FieldEditor({
  value,
  onChange,
  template,
  optional = [],
  k = "",
  path = "",
  root = false,
}: {
  value: V;
  onChange: (v: V) => void;
  template?: V;
  optional?: string[];
  k?: string;
  path?: string;
  /** Top level of an editor: groups and long fields become "click to edit" accordions. */
  root?: boolean;
}) {
  if (Array.isArray(value)) return <ListField k={k} value={value} onChange={onChange} template={Array.isArray(template) ? template : undefined} path={path} />;
  if (isObj(value)) {
    const missing = isObj(template) ? Object.keys(template).filter((f) => !(f in value)) : [];
    return (
      <div className={root ? "space-y-2.5" : "space-y-4"}>
        {Object.entries(value).map(([f, v]) =>
          root && (Array.isArray(v) || isObj(v) || f === "html") ? (
            <details key={f} data-path={join(path, f)} data-acc={join(path, f)} className="group rounded-xl border border-line bg-white">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5">
                <span className="font-semibold text-ink">{label(f)}</span>
                <span className="min-w-0 flex-1 truncate text-xs text-muted">{preview(v)}</span>
                <span className="shrink-0 text-xs text-muted group-open:hidden">click to edit</span>
                <span className="hidden shrink-0 text-xs text-muted group-open:inline">close</span>
              </summary>
              <div className="border-t border-line p-4">
                {optional.includes(f) && (
                  <button type="button" className="mb-3 text-[11px] text-muted hover:text-red-600" onClick={() => onChange(Object.fromEntries(Object.entries(value).filter(([x]) => x !== f)))}>
                    Remove this field
                  </button>
                )}
                {f === "html" ? (
                  <Scalar k={f} value={v} onChange={(nv) => onChange({ ...value, [f]: nv })} />
                ) : (
                  <FieldEditor k={f} value={v} onChange={(nv) => onChange({ ...value, [f]: nv })} template={isObj(template) ? template[f] : undefined} path={join(path, f)} />
                )}
              </div>
            </details>
          ) : (
          <div key={f} data-path={join(path, f)} className={root ? "rounded-xl border border-line bg-white px-4 py-3.5" : ""}>
            <div className="mb-1.5 flex items-center gap-2">
              <span className="text-[13px] font-semibold text-ink">{label(f)}</span>
              {optional.includes(f) && (
                <button
                  type="button"
                  className="ml-auto text-[11px] text-muted hover:text-red-600"
                  onClick={() => onChange(Object.fromEntries(Object.entries(value).filter(([x]) => x !== f)))}
                >
                  Remove field
                </button>
              )}
            </div>
            {Array.isArray(v) || isObj(v) ? (
              <div className={isObj(v) ? "rounded-xl border border-line p-3" : ""}>
                <FieldEditor k={f} value={v} onChange={(nv) => onChange({ ...value, [f]: nv })} template={isObj(template) ? template[f] : undefined} path={join(path, f)} />
              </div>
            ) : (
              <Scalar k={f} value={v} onChange={(nv) => onChange({ ...value, [f]: nv })} />
            )}
          </div>
          ),
        )}
        {missing.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
            {missing.map((f) => (
              <button key={f} type="button" className={`${small} border border-dashed border-line`} onClick={() => onChange({ ...value, [f]: blank((template as Obj)[f]) })}>
                + {label(f)}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
  return <Scalar k={k} value={value} onChange={onChange} />;
}
