import { allPosts, caseStudies, profile, services, stack } from "@/lib/site";

// llms-full.txt: every case study and article in one plain-text file, for AI assistants to read in one go.
const text = (html: string) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, "")
    .replace(/<h([1-6])[^>]*>/g, (_, n) => `\n\n${"#".repeat(Math.min(6, Number(n) + 2))} `)
    .replace(/<li[^>]*>/g, "\n- ")
    .replace(/<\/(p|h[1-6]|ul|ol|blockquote)>/g, "\n")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, " ")
    // Any other numeric or common named entity (&#8217; → ’, &rsquo; → ’ …)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(rsquo|lsquo|rdquo|ldquo|ndash|mdash|hellip|amp);/g, (_, n: string) => ({ rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…", amp: "&" })[n] ?? "")
    // Headings left empty once their tags are stripped
    .replace(/^#{1,6}[ \t]*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export function GET() {
  const s = profile.site;
  const studies = caseStudies
    .map(
      (c) => `### ${c.name}: ${c.tagline}
URL: ${s}/work/${c.slug}/
Role: ${c.role} · Years: ${c.years} · Sector: ${c.sector.join(", ")}${c.funding ? ` · Funding: ${c.funding}` : ""}
Stack: ${c.stack.join(", ")}

Context: ${c.context}

Problem: ${c.problem}

Approach:
${c.approach.map((a) => `- ${a}`).join("\n")}
${c.aiLayer ? `\nAI layer: ${c.aiLayer}\n` : ""}
Outcomes:
${c.outcomes.map((o) => `- ${o.value}: ${o.label}`).join("\n")}`,
    )
    .join("\n\n---\n\n");
  const posts = allPosts.map((p) => `### ${p.title}\nURL: ${s}/blog/${p.slug}/ · Published ${p.date}${p.modified ? ` · Updated ${p.modified}` : ""}\n\n${text(p.html)}`).join("\n\n---\n\n");
  const body = `# ${profile.name}: ${profile.title}

> ${profile.oneLiner} Based in ${profile.location} · ${profile.hours}. ${profile.funding}.

Contact: ${profile.email} · Book a call: ${profile.site}/book/ · Site: ${s}
Profiles: ${Object.values(profile.socials).join(" · ")}

## Skills
- Design: ${stack.design.join(", ")}
- Build: ${stack.build.join(", ")}
- AI: ${stack.ai.join(", ")}

## Services
${services.map((x) => `- ${x.name} (${x.time}): ${x.body}`).join("\n")}

## Case studies

${studies}

## Writing

${posts}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
