import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

type ButtonProps = {
  href: string;
  variant?: "brand" | "ink" | "ghost" | "link" | "white";
  children: ReactNode;
  external?: boolean;
  className?: string;
};

const variants = {
  brand: "bg-ink text-white hover:opacity-90 shadow-[0_8px_20px_-8px_rgb(0_0_0/0.55)] hover:-translate-y-0.5 transition-transform",
  ink: "bg-ink text-white hover:opacity-90",
  ghost: "bg-white text-ink ring-1 ring-line hover:ring-ink/30",
  white: "bg-white text-ink hover:-translate-y-0.5 transition-transform",
  link: "text-ink underline underline-offset-4 decoration-ink/30 hover:decoration-ink !px-0",
} as const;

export function Button({ href, variant = "brand", children, external, className = "" }: ButtonProps) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors duration-200 ${variants[variant]} ${className}`;
  if (external || href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-[6px] border border-line bg-white px-2.5 py-1 text-xs font-semibold tracking-wide text-ink uppercase">
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  as: Tag = "h2",
}: {
  as?: "h1" | "h2";
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Tag className="mt-4 text-3xl leading-tight font-bold sm:text-4xl">{title}</Tag>
      {lead && <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{lead}</p>}
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded-[6px] bg-surface px-2 py-1 text-xs font-medium text-ink/80">{children}</span>;
}

export function Arrow(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" {...props}>
      <path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
