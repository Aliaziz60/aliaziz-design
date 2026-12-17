import type { Metadata } from "next";
import { withOg } from "@/lib/meta";
import { isoDate } from "@/lib/dates";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/cta-band";
import { Container } from "@/components/ui";
import { CategoryTag, fmtDate } from "@/content/blog";
import { breadcrumb, ldJson } from "@/lib/schema";
import { allPosts, getPost, profile } from "@/lib/site";

// Every slug is prerendered from generateStaticParams, so a blocking render is fine (silences the dev
// "instant navigation" error badge on these routes).
export const instant = false;

export function generateStaticParams() {
  return allPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) return {};
  return withOg({
    title: p.seoTitle || p.title,
    description: p.seoDescription || p.excerpt.slice(0, 160),
    alternates: { canonical: `/blog/${p.slug}/` },
  }, "article", { publishedTime: isoDate(p.date), modifiedTime: isoDate(p.modified || p.date), authors: [profile.site], images: p.cover ? [p.cover] : undefined });
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) notFound();
  const related = allPosts.filter((x) => x.slug !== p.slug).slice(0, 4);

  const article = {
    "@type": "BlogPosting",
    headline: p.title,
    datePublished: isoDate(p.date),
    dateModified: isoDate(p.modified || p.date),
    articleSection: p.category,
    author: { "@type": "Person", name: profile.name, url: profile.site },
    image: p.cover ? `${profile.site}${p.cover}` : undefined,
    mainEntityOfPage: `${profile.site}/blog/${p.slug}/`,
    description: p.seoDescription || p.excerpt,
    publisher: { "@id": `${profile.site}/#person` },
  };
  // Posts with a "Frequently Asked Questions" section (Q: … then the answer) also get FAQPage schema.
  const faqs = faqsFrom(p.html);
  const faq = faqs.length ? { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) } : null;
  const jsonLd = { "@context": "https://schema.org", "@graph": [article, breadcrumb([["Home", "/"], ["Writing", "/blog/"], [p.title, `/blog/${p.slug}/`]]), ...(faq ? [faq] : [])] };

  return (
    <>
      <Container className="max-w-[1280px] pt-12 sm:pt-16">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
          <article>
            <p className="flex items-center gap-3 text-lg">
              <Link href="/blog/" className="font-medium text-ink underline underline-offset-4">
                {p.category}
              </Link>
              <span aria-hidden="true" className="size-1.5 rounded-full bg-line" />
              <span className="font-semibold text-ink">{p.minutes} min reading</span>
            </p>
            <h1 className="mt-6 max-w-[882px] text-[2rem] leading-[1.2] font-semibold sm:text-[48px] sm:leading-[58px]">{p.title}</h1>

            <dl className="mt-8 flex flex-wrap items-center gap-x-14 gap-y-4 text-[15px]">
              <div className="flex items-center gap-3">
                <dt className="sr-only">Author</dt>
                <dd className="flex items-center gap-3">
                  <Image src="/ali-headshot.webp" alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
                  <span>
                    <span aria-hidden="true" className="block text-sm text-muted">Author</span>
                    <span className="block font-medium text-ink">{profile.name}</span>
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Published on:</dt>
                <dd className="font-medium text-ink">
                  <time dateTime={p.date}>{fmtDate(p.date)}</time>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Updated on:</dt>
                <dd className="font-medium text-ink">
                  <time dateTime={p.modified}>{fmtDate(p.modified)}</time>
                </dd>
              </div>
            </dl>

            {p.cover && (
              <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[12px] bg-surface">
                <Image src={p.cover} alt="" fill priority sizes="(max-width: 1024px) 100vw, 900px" className="object-cover" />
              </div>
            )}
            <div className="prose-ali mt-10 max-w-[882px]" dangerouslySetInnerHTML={{ __html: p.html }} />
          </article>

          <aside className="keep-dark h-fit rounded-[12px] border border-transparent bg-[#070606] p-6 dark:border-[#ffffff1f] dark:bg-[#141416] text-white lg:sticky lg:top-28">
            <h2 className="text-base font-medium !text-white">Related Articles:</h2>
            <ul className="mt-4 divide-y divide-white/15">
              {related.map((r) => (
                <li key={r.slug} className="py-4">
                  <CategoryTag>{r.category}</CategoryTag>
                  <Link href={`/blog/${r.slug}/`} className="mt-2.5 block text-[15px] leading-snug font-medium text-white hover:underline hover:underline-offset-4">
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-2 border-t border-white/15 pt-5">
              <p className="text-sm text-white/70">Building an AI product?</p>
              <a href={profile.bookCall} className="mt-3 inline-flex rounded-full bg-[#2f5bea] px-4 py-2.5 text-sm font-semibold text-[#fff] transition-opacity hover:opacity-90">
                Book a 1:1 call
              </a>
            </div>
          </aside>
        </div>
      </Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <CtaBand />
    </>
  );
}

const plainText = (h: string) =>
  h
    .replace(/<[^>]+>/g, " ")
    .replace(/&#8217;|&#039;|&#39;/g, "'")
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#8212;/g, "—")
    .replace(/&#8211;/g, "–")
    .replace(/\s+/g, " ")
    .trim();

function faqsFrom(html: string): [string, string][] {
  const at = html.search(/Frequently Asked Questions/i);
  if (at < 0) return [];
  const out: [string, string][] = [];
  for (const m of html.slice(at).matchAll(/Q:\s*([\s\S]*?)<\/strong>(?:<\/strong>)?\s*<p>([\s\S]*?)<\/p>/g)) {
    const q = plainText(m[1]);
    const a = plainText(m[2]);
    if (q && a) out.push([q, a]);
  }
  return out.slice(0, 12);
}
