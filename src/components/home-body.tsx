import { CaseCard, OutcomeCard } from "@/components/cards";
import { Reveal } from "@/components/reveal";
import { CtaBand } from "@/components/cta-band";
import { ReachLine } from "@/components/reach-line";
import { Button, Container, SectionHeading } from "@/components/ui";
import { ProcessFlow } from "@/components/process-flow";
import { LatestPosts, PathCard, PATHS, Testimonials } from "@/components/home-sections";
import { featuredStudies, outcomes, plain, posts, process } from "@/lib/site";

/** Everything on the home page below the hero; shared by the home page and the option 2 preview. */
export function HomeBody() {
  const featured = featuredStudies;
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  // Phones reorder the sections (compact outcomes, then work, then the paths); tablet/desktop keep source order.
  return (
    <div className="flex flex-col">
      <section className="mt-16 sm:mt-20">
        <Container>
          <ReachLine />
        </Container>
      </section>

      {/* Results */}
      <section className="max-sm:order-1">
        <Container>
          <Reveal>
            <div className="mt-14 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <SectionHeading eyebrow="Results" title="Outcomes I&apos;ve shipped" />
              <p className="max-w-xs text-sm text-muted">Numbers as reported by each team. Full context in the case studies.</p>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-3">
              {outcomes.map((o) => (
                <OutcomeCard key={o.label} {...o} />
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Three ways in — one hook per audience */}
      <section className="mt-20 max-sm:order-3 sm:mt-28">
        <Container>
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow="Work with me" title="Pick the path that fits" />
              <p className="max-w-sm text-base leading-relaxed text-muted">Building a product, hiring for a role or shortlisting candidates? Start where you are.</p>
            </div>
            <div className="m-rail mt-8 sm:mt-10 grid gap-5 lg:grid-cols-3">
              {PATHS.map((p, i) => (
                <PathCard key={p.who} {...p} index={i} />
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Featured work */}
      <section className="mt-20 max-sm:order-2 sm:mt-28">
        <Container>
          <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Selected work" title="AI products, shipped to production" />
            <Button href="/work/" variant="link">
              All case studies
            </Button>
          </div>
          {/* Phones: first 4 studies, then a link to the rest; all of them from md up */}
          <div className="mt-8 grid gap-5 sm:mt-10 sm:gap-6 md:grid-cols-2">
            {featured.map((c, i) => (
              <CaseCard key={c.slug} study={c} priority={i < 2} className={i >= 4 ? "max-md:hidden" : ""} />
            ))}
          </div>
          {featured.length > 4 && (
            <div className="mt-6 md:hidden">
              <Button href="/work/" variant="ink" className="w-full">
                See all {featured.length} case studies
              </Button>
            </div>
          )}
          </Reveal>
        </Container>
      </section>

      {/* Process */}
      <section className="mt-20 bg-surface py-16 max-sm:order-4 sm:mt-24 sm:py-20">
        <Container>
          <Reveal>
          <SectionHeading
            eyebrow="How I work"
            title="Human judgement, AI speed"
            lead="AI is in every step of my process: it helps me explore more options and build faster. The decisions — what to build, for whom, and whether it's good enough — stay human."
          />
          <ProcessFlow steps={plain(process)} />
          </Reveal>
        </Container>
      </section>

      {/* Testimonials */}
      <section className="mt-20 max-sm:order-5 sm:mt-28">
        <Container>
          <Reveal>
            <Testimonials />
          </Reveal>
        </Container>
      </section>

      {/* Writing */}
      <section className="mt-20 max-sm:order-6 sm:mt-28">
        <Container>
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow="Writing" title="Notes on AI product design" />
              <Button href="/blog/" variant="link">
                All posts
              </Button>
            </div>
            <LatestPosts posts={latest} />
          </Reveal>
        </Container>
      </section>

      <div className="max-sm:order-7">
        <CtaBand />
      </div>
    </div>
  );
}
