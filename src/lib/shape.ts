// Shape helpers shared by the admin pages (server) and the form editor (client).
type V = unknown;
type Obj = Record<string, V>;
const isObj = (v: V): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** An empty value with the same shape (for new list items and added fields). */
export function blankOf(v: V): V {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return [];
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankOf(x)]));
  return "";
}

/** Every field any item in a list has (so an item can gain a field another item uses, like a video). */
export function shapeOf(items: V[]): Obj {
  const out: Obj = {};
  for (const it of items) if (isObj(it)) for (const [k, v] of Object.entries(it)) if (!(k in out) || (out[k] === "" && v !== "")) out[k] = v;
  return out;
}

/** Fields only some items have (they can be added to or removed from an item). */
export function optionalOf(items: V[]): string[] {
  const objs = items.filter(isObj);
  return Object.keys(shapeOf(objs)).filter((k) => objs.some((o) => !(k in o)));
}
