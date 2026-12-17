import { CountUp } from "./count-up";
import { getStats } from "./stats-data";

/**
 * One bold sentence instead of a grid of numbers. Keeps id="at-a-glance" so the docked AI bar
 * (ChatWidget) expands once this scrolls away.
 */
export function ReachLine() {
  const STATS = getStats();
  const raised = STATS.find((s) => s.unit === "raised")!.value;
  const clients = STATS.find((s) => s.unit === "clients")!.value;
  const industries = STATS.find((s) => s.unit === "industries")!.value;
  return (
    <div id="at-a-glance" className="mx-auto max-w-5xl text-center">
      <p className="text-[1.9rem] leading-[1.25] font-semibold tracking-[-0.03em] text-balance text-ink sm:text-[2.6rem] lg:text-[3.1rem]">
        From AI startups that raised{" "}
        <span className="relative inline-block -rotate-2 rounded-full border-2 border-ink bg-white px-4 py-0.5 leading-[1.1] shadow-[0_5px_0_#2f5bea] sm:px-5">
          <CountUp value={raised} />
        </span>{" "}
        to enterprise teams at Emaar &amp; <span className="whitespace-nowrap">Majid Al Futtaim.</span>
      </p>
      <p className="mt-5 text-sm text-muted sm:text-base">
        <span className="font-semibold text-[#2f5bea] dark:text-[#8aa4ff]">{clients} clients</span> · {industries} industries · AI, SaaS, health, fintech &amp; more
      </p>
    </div>
  );
}
