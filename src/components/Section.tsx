import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "right",
  action,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "right" | "center";
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center sm:mx-auto")}>
        <div className={cn("mb-3 flex items-center gap-2", align === "center" && "justify-center")}>
          <span className="h-px w-6 bg-lime/60" />
          <span className="text-[9.5px] font-bold tracking-[0.22em] text-lime/80">{eyebrow}</span>
        </div>
        <h2 className="text-2xl leading-[1.35] font-black text-white sm:text-[32px] lg:text-[36px]">{title}</h2>
        {description && <p className="mt-3 text-[12.5px] leading-[1.9] text-white/45 sm:text-[13.5px]">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Chip({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "lime" }) {
  return (
    <span
      className={cn(
        "rounded-md border px-1.5 py-0.5 font-mono text-[8.5px] font-medium",
        tone === "lime" ? "border-lime/25 bg-lime/10 text-lime/90" : "border-white/10 bg-white/[0.035] text-white/45"
      )}
    >
      {children}
    </span>
  );
}

export function FeatureCard({
  icon,
  color,
  title,
  description,
  chips,
  note,
  className,
  children,
}: {
  icon: string;
  color: string;
  title: string;
  description: string;
  chips: string[];
  note?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.045] to-white/[0.012] p-4 transition duration-300 hover:border-white/20 hover:from-white/[0.06] sm:p-5",
        className
      )}
    >
      <div
        className="pointer-events-none absolute -top-24 -left-16 h-44 w-44 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
        style={{ backgroundColor: `${color}20` }}
      />
      <div className="relative flex items-start gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border" style={{ color, backgroundColor: `${color}14`, borderColor: `${color}30` }}>
          <IconLocal name={icon} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[13px] font-bold text-white/90">{title}</h3>
          <p className="mt-1 text-[10.5px] leading-relaxed text-white/40">{description}</p>
        </div>
      </div>
      {children && <div className="relative mt-4 flex-1">{children}</div>}
      <div className="relative mt-4 flex flex-wrap gap-1">
        {chips.map((c) => (
          <Chip key={c}>{c}</Chip>
        ))}
      </div>
      {note && (
        <div className="relative mt-2.5 flex items-center gap-1 text-[9px] text-white/30">
          <span className="h-1 w-1 rounded-full bg-lime/60" />
          {note}
        </div>
      )}
    </div>
  );
}

import { Icon } from "./Icons";
function IconLocal({ name }: { name: string }) {
  return <Icon name={name} className="h-4 w-4" />;
}
