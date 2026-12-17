import type posts from "@/content/posts.json";

export type Post = (typeof posts)[number];

export const topicOf = (p: { topic?: string }) => p.topic || "Notes";
export const readMinutes = (html: string) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 230));
export const fmtDate = (d: string, month: "short" | "long" = "short") => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric" });
