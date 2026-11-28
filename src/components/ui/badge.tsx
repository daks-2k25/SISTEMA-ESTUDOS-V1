import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "highlight" | "success" | "warning" | "neutral" | "tag";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONES: Record<BadgeTone, string> = {
  highlight: "border-highlight/40 bg-highlight/15 text-accent-ink",
  success: "border-success/40 bg-success/15 text-success",
  warning: "border-warning/40 bg-warning/15 text-warning",
  neutral: "border-line bg-surface-2 text-ink-soft",
  tag: "border-tag bg-tag text-tag-ink",
};

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider uppercase",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
