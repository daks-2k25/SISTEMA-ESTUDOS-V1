import { CheckCircle2, Layers } from "lucide-react";
import { dailyMinimumLabel, type DailyMinimum } from "@/domain/study-activity";
import { cn } from "@/lib/cn";

interface DailyMinimumBadgeProps {
  minimum: DailyMinimum;
  className?: string;
}

function describe(minimum: DailyMinimum): string {
  const rule = "Mínimo de hoje: revisar " + minimum.requiredFlashcards + " flashcards ou concluir o dia";
  return minimum.isMet ? rule + " (cumprido)" : rule;
}

export function DailyMinimumBadge({ minimum, className }: DailyMinimumBadgeProps) {
  const Icon = minimum.isMet ? CheckCircle2 : Layers;
  return (
    <span
      title={describe(minimum)}
      aria-label={describe(minimum) + ". " + dailyMinimumLabel(minimum)}
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-1.5 py-0.5 font-mono text-[11px] font-bold",
        minimum.isMet ? "border-success/40 bg-success/15 text-success" : "border-line bg-surface-2 text-ink-soft",
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {dailyMinimumLabel(minimum)}
    </span>
  );
}
