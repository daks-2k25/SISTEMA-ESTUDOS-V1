import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "aside";
  ariaLabel?: string;
}

export function GlassCard({
  children,
  className,
  as: Tag = "section",
  ariaLabel,
}: GlassCardProps) {
  return (
    <Tag
      aria-label={ariaLabel}
      className={cn("hud-corners rounded-md border border-line bg-surface p-5 sm:p-6", className)}
    >
      {children}
    </Tag>
  );
}

interface CardTitleProps {
  children: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}

export function CardTitle({ children, icon, action }: CardTitleProps) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3 border-b border-dashed border-line pb-3">
      <h2 className="hud-label flex items-center gap-2 font-mono text-sm font-bold tracking-[0.14em] text-ink uppercase">
        {children}
        {icon}
      </h2>
      {action}
    </div>
  );
}
