import { clientGroups, domains } from "@/lib/site";

type Stat = { value: string; unit: string; label: string; icon: React.ReactNode };

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className: "size-5",
};

/** Experience: briefcase. */
/** Clients: two people. */
const ClientsIcon = () => (
  <svg {...iconProps}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
    <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6" />
  </svg>
);

/** Industries: grid of tiles. */
const IndustriesIcon = () => (
  <svg {...iconProps}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
  </svg>
);

/** Funding: rising chart. */
const FundingIcon = () => (
  <svg {...iconProps}>
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </svg>
);

/** Read at render time so client and industry counts follow admin edits. Clients rounded down to the nearest 5. */
export function getStats(): Stat[] {
  const clientCount = new Set(clientGroups.flatMap((g) => g.names)).size;
  return [
  { value: "$10M+", unit: "raised", icon: <FundingIcon />, label: "By VC-backed products I designed" },
  { value: `${Math.floor(clientCount / 5) * 5}+`, unit: "clients", icon: <ClientsIcon />, label: "From AI startups to enterprise teams" },
  { value: String(domains.length), unit: "industries", icon: <IndustriesIcon />, label: "AI, SaaS, HealthTech, EdTech, Fintech & more" },
];
}
