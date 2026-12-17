"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Item = { path: string; name: string; size: number; mtime: number; uploaded: boolean; alt?: string };
type Filter = "all" | "uploads" | "site" | "noalt";

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);
const isImage = (p: string) => /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(p);
const isVideo = (p: string) => /\.(mp4|webm)$/i.test(p);
const ACCEPT = "image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml,video/mp4,video/webm,application/pdf";

/** The media library: drag & drop upload, search, filter, alt text, usage, pick (when onPick is given) or delete. */
export function MediaLibrary({ onPick, initialQuery = "" }: { onPick?: (path: string) => void; initialQuery?: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [q, setQ] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>("all");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [open, setOpen] = useState<Item | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/media", { cache: "no-store" });
    const d = await r.json();
    setItems(d.items ?? []);
  }, []);
  useEffect(() => {
    const t = window.setTimeout(load, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const upload = useCallback(
    async (files: FileList | File[] | null) => {
      const list = Array.from(files ?? []);
      if (!list.length) return;
      setBusy(true);
      setMsg("");
      const fd = new FormData();
      for (const f of list) fd.append("file", f);
      const r = await fetch("/api/admin/media", { method: "POST", body: fd });
      const d = await r.json().catch(() => ({ error: r.status === 413 ? "Too large for the server." : `Upload failed (${r.status}).` }));
      setBusy(false);
      const saved = (d.saved ?? []) as { path: string; before: number; after: number }[];
      const smaller = saved.filter((s) => s.after < s.before);
      setMsg(
        [
          saved.length ? `Uploaded ${saved.length} file${saved.length > 1 ? "s" : ""}.` : "",
          smaller.length ? `Compressed ${smaller.map((s) => `${kb(s.before)} → ${kb(s.after)}`).join(", ")}.` : "",
          ...(d.errors ?? []),
          d.error ?? "",
        ]
          .filter(Boolean)
          .join(" "),
      );
      if (fileRef.current) fileRef.current.value = "";
      await load();
      if (onPick && saved.length === 1) onPick(saved[0].path);
    },
    [load, onPick],
  );

  // Drop files anywhere on the page (the full library only; the picker has its own box).
  useEffect(() => {
    if (onPick) return;
    const over = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes("Files")) return;
      e.preventDefault();
      setDrag(true);
    };
    const leave = (e: DragEvent) => {
      if (!e.relatedTarget) setDrag(false);
    };
    const drop = (e: DragEvent) => {
      if (!e.dataTransfer?.files.length) return;
      e.preventDefault();
      setDrag(false);
      upload(e.dataTransfer.files);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, [onPick, upload]);

  const all = items ?? [];
  const shown = all.filter(
    (i) =>
      (!q || `${i.path} ${i.alt ?? ""}`.toLowerCase().includes(q.toLowerCase())) &&
      (filter === "all" || (filter === "uploads" ? i.uploaded : filter === "site" ? !i.uploaded : i.uploaded && isImage(i.path) && !i.alt)),
  );
  const counts = { all: all.length, uploads: all.filter((i) => i.uploaded).length, site: all.filter((i) => !i.uploaded).length, noalt: all.filter((i) => i.uploaded && isImage(i.path) && !i.alt).length };
  const tab = (f: Filter, label: string) => (
    <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-full px-3 py-1 text-xs font-medium ${filter === f ? "bg-ink text-white" : "text-muted hover:bg-ink/[0.06]"}`}>
      {label} <span className="opacity-70">{counts[f]}</span>
    </button>
  );

  return (
    <div>
      <div className="rounded-xl border border-line bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className={`cursor-pointer rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white ${busy ? "opacity-60" : ""}`}>
            {busy ? "Uploading…" : "Upload files"}
            <input ref={fileRef} type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => upload(e.target.files)} disabled={busy} />
          </label>
          <span className="text-xs text-muted">PNG, JPG, WebP, AVIF, GIF, SVG, MP4, WebM, PDF · up to 15 MB{onPick ? "" : " · drag & drop anywhere on this page"}</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files or alt text" aria-label="Search files" className="ml-auto min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2 text-sm text-ink outline-none sm:max-w-xs" />
        </div>
        {onPick && (
          <div
            onDragOver={(e) => (e.preventDefault(), setDrag(true))}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              upload(e.dataTransfer.files);
            }}
            className={`mt-3 rounded-lg border-2 border-dashed px-4 py-3 text-center text-xs ${drag ? "border-ink bg-ink/[0.04] text-ink" : "border-line text-muted"}`}
          >
            Or drop a file here
          </div>
        )}
        {msg && <p className="mt-3 text-sm text-text" role="status">{msg}</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1">
        {tab("all", "All")}
        {tab("uploads", "Uploads")}
        {tab("site", "Site files")}
        {tab("noalt", "Missing alt text")}
        <span className="ml-auto text-xs text-muted">{items ? `Showing ${Math.min(shown.length, 240)} of ${shown.length}` : ""}</span>
      </div>

      {!items ? (
        <p className="mt-6 text-sm text-muted">Loading…</p>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {shown.slice(0, 240).map((i) => (
            <li key={i.path} className="overflow-hidden rounded-xl border border-line bg-white">
              <button type="button" onClick={() => (onPick ? onPick(i.path) : setOpen(i))} className="block w-full text-left" title={onPick ? `Use ${i.path}` : i.path}>
                <span className="grid aspect-[4/3] place-items-center bg-surface p-2">
                  {isImage(i.path) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.path} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="font-mono text-xs text-muted">{i.name.split(".").pop()?.toUpperCase()}</span>
                  )}
                </span>
                <span className="block truncate px-2.5 pt-2 text-xs font-medium text-ink">{i.name}</span>
                <span className="flex items-center justify-between gap-2 px-2.5 pb-2 text-[11px] text-muted">
                  <span>{i.uploaded ? kb(i.size) : "Site file"}</span>
                  {i.uploaded && isImage(i.path) && !i.alt && <span className="text-amber-600">no alt</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!onPick && <p className="mt-4 text-xs text-muted">Click a file for details: alt text, where it&apos;s used, copy its path. Uploads are kept across deploys; site files ship with the code and are read-only here.</p>}
      {drag && !onPick && (
        <div className="pointer-events-none fixed inset-0 z-[80] grid place-items-center bg-ink/40">
          <p className="rounded-2xl bg-bg px-8 py-6 text-lg font-semibold text-ink shadow-2xl">Drop to upload</p>
        </div>
      )}
      {open && (
        <Lightbox
          item={open}
          onClose={() => setOpen(null)}
          onChanged={async (m) => {
            setMsg(m);
            setOpen(null);
            await load();
          }}
        />
      )}
    </div>
  );
}

function Lightbox({ item, onClose, onChanged }: { item: Item; onClose: () => void; onChanged: (msg: string) => void }) {
  const [alt, setAlt] = useState(item.alt ?? "");
  const [usage, setUsage] = useState<{ label: string; href: string }[] | null>(null);
  const [dims, setDims] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/admin/media?usage=${encodeURIComponent(item.path)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => setUsage(d.usage ?? []))
      .catch(() => {});
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => (ctrl.abort(), window.removeEventListener("keydown", k));
  }, [item.path, onClose]);

  async function saveAlt() {
    const r = await fetch("/api/admin/media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: item.path, alt }) });
    setNote(r.ok ? "Alt text saved." : "Couldn't save.");
  }
  async function remove() {
    const used = usage?.length ? `It is used in ${usage.length} place${usage.length > 1 ? "s" : ""}, which will show a broken image. ` : "";
    if (!confirm(`Delete ${item.name}? ${used}This can't be undone.`)) return;
    const r = await fetch(`/api/admin/media?path=${encodeURIComponent(item.path)}`, { method: "DELETE" });
    onChanged(r.ok ? `Deleted ${item.name}.` : "Couldn't delete that file.");
  }

  return (
    <div className="fixed inset-0 z-[75] grid place-items-center bg-ink/50 p-4" role="dialog" aria-modal="true" aria-label={item.name} onClick={onClose}>
      <div className="grid max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-bg shadow-2xl md:grid-cols-[1fr_320px]" onClick={(e) => e.stopPropagation()}>
        <div className="grid min-h-64 place-items-center bg-[repeating-conic-gradient(#0000000a_0_25%,transparent_0_50%)] bg-[length:20px_20px] p-4">
          {isImage(item.path) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.path} alt={alt} className="max-h-[75vh] max-w-full object-contain" onLoad={(e) => setDims(`${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight}`)} />
          ) : isVideo(item.path) ? (
            <video src={item.path} controls className="max-h-[75vh] max-w-full" />
          ) : (
            <a href={item.path} target="_blank" className="text-sm font-medium text-ink underline">Open {item.name}</a>
          )}
        </div>
        <div className="space-y-4 overflow-y-auto p-5 text-sm">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-semibold break-all text-ink">{item.name}</h2>
            <button type="button" onClick={onClose} className="rounded-full px-2 text-muted hover:bg-ink/[0.06]" aria-label="Close">✕</button>
          </div>
          <p className="text-xs text-muted">{[item.uploaded ? kb(item.size) : "Site file (read-only)", dims, new Date(item.mtime).toLocaleDateString("en-GB")].filter(Boolean).join(" · ")}</p>
          <div className="flex gap-2">
            <input readOnly value={item.path} className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-ink" aria-label="Path" />
            <button type="button" onClick={() => navigator.clipboard?.writeText(item.path).then(() => setNote("Path copied."))} className="rounded-lg border border-line px-3 text-xs font-medium text-ink">Copy</button>
          </div>
          {isImage(item.path) && item.uploaded && (
            <label className="block">
              <span className="text-[13px] font-semibold text-ink">Alt text</span>
              <span className="block text-xs text-muted">Describe the image for screen readers and AI search. Copy it into the alt field of the editor where you use the image. Leave empty for pure decoration.</span>
              <textarea value={alt} onChange={(e) => setAlt(e.target.value)} rows={3} maxLength={300} className="mt-1.5 w-full rounded-lg border border-line bg-white px-2.5 py-2 text-sm text-ink" />
              <button type="button" onClick={saveAlt} className="mt-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-white">Save alt text</button>
            </label>
          )}
          <div>
            <p className="text-[13px] font-semibold text-ink">Used in</p>
            {!usage ? (
              <p className="text-xs text-muted">Checking…</p>
            ) : usage.length ? (
              <ul className="mt-1 space-y-1">
                {usage.map((u) => (
                  <li key={u.label}>
                    <a href={u.href} className="text-xs text-ink underline underline-offset-2">{u.label}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted">Not used in the editable content.</p>
            )}
          </div>
          {note && <p className="text-xs text-emerald-700 dark:text-emerald-400" role="status">{note}</p>}
          {item.uploaded && (
            <button type="button" onClick={remove} className="text-xs font-medium text-red-600 hover:underline">Delete file</button>
          )}
        </div>
      </div>
    </div>
  );
}

export function MediaPicker({ onPick, onClose }: { onPick: (path: string) => void; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/30 p-4" role="dialog" aria-modal="true" aria-label="Choose a file" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-5xl overflow-auto rounded-2xl bg-bg p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Choose a file</h2>
          <button type="button" onClick={onClose} className="rounded-full px-3 py-1 text-sm text-muted hover:bg-ink/[0.06]">Close</button>
        </div>
        <MediaLibrary onPick={onPick} />
      </div>
    </div>
  );
}
