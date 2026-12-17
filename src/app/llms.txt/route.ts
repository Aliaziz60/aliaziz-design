import { caseStudies, posts, profile, services, stack } from "@/lib/site";

// llms.txt — a plain-text map of the site for AI assistants and search agents.
export function GET() {
  const s = profile.site;
  const body = `# ${profile.name} — ${profile.title}

> ${profile.oneLiner} ${profile.experience}. Based in ${profile.location} · ${profile.hours}. Open to ${profile.engagement.join(", ").toLowerCase()}. ${profile.funding}.

Contact: ${profile.email} · Book a call: ${profile.site}/book/

## Skills
- Design: ${stack.design.join(", ")}
- Build: ${stack.build.join(", ")}
- AI: ${stack.ai.join(", ")}

## Case studies
${caseStudies.map((c) => `- [${c.name}](${s}/work/${c.slug}/): ${c.tagline}`).join("\n")}

## Services
${services.map((x) => `- ${x.name} (${x.time}): ${x.body}`).join("\n")}

## Writing
${posts.map((p) => `- [${p.title}](${s}/blog/${p.slug}/)`).join("\n")}

## Pages
- [Hire me](${s}/hire/)
- [About](${s}/about/)
- [Contact](${s}/contact/)
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
