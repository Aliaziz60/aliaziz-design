import Image from "next/image";
import { profile as profileDefault } from "@/content/profile";

const Star = () => (
  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
    <path d="M6 .8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L6 9l-3.2 1.7.6-3.6L.8 4.6l3.6-.5z" fill="currentColor" />
  </svg>
);

/** One proof group for the header: Toptal + Clutch, same type scale, each linking to its profile. */
export function ProofGroup({ className = "", profile = profileDefault }: { className?: string; profile?: Pick<typeof profileDefault, "socials" | "clutch"> }) {
  const seg = "group flex items-center gap-2.5 px-3.5 py-1.5 transition-colors hover:bg-surface";
  return (
    <div className={`items-stretch overflow-hidden rounded-[12px] border border-line ${className}`}>
      <a
        href={profile.socials.toptal}
        target="_blank"
        rel="noopener noreferrer"
        className={seg}
        aria-label="Top 3% Toptal expert — view Toptal profile"
      >
        <Image src="/legacy/toptal-icon.svg" alt="" width={14} height={18} />
        <span className="leading-tight">
          <span className="block text-sm font-semibold text-ink">Top 3%</span>
          <span className="block text-xs text-muted">Toptal expert</span>
        </span>
      </a>
      <span aria-hidden="true" className="my-2 w-px bg-line" />
      <a
        href={profile.socials.clutch}
        target="_blank"
        rel="noopener noreferrer"
        className={seg}
      >
        <span className="leading-tight">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            {profile.clutch.rating}
            <span className="flex text-[#EF4335]">
              <Star />
              <Star />
              <Star />
              <Star />
              <Star />
            </span>
          </span>
          <span className="block text-xs text-muted">{profile.clutch.reviews} Clutch reviews</span>
          <span className="sr-only"> — rated {profile.clutch.rating} out of 5, view reviews on Clutch</span>
        </span>
      </a>
    </div>
  );
}
