import { ChevronDown, ChevronUp, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ideaCategoryLabel, ideaPriorityLabel, type IdeaCard, type IdeaPriority } from "@/domain/idea";
import { cn } from "@/lib/cn";

const PRIORITY_STYLES: Record<IdeaPriority, { icon: typeof ChevronUp; className: string }> = {
  ALTA: { icon: ChevronUp, className: "border-danger/40 bg-danger/10 text-danger" },
  MEDIA: { icon: Minus, className: "border-warning/40 bg-warning/10 text-warning" },
  BAIXA: { icon: ChevronDown, className: "border-line bg-surface-2 text-ink-soft" },
};

function PriorityIndicator({ priority }: { priority: IdeaPriority }) {
  const style = PRIORITY_STYLES[priority];
  const Icon = style.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] font-bold", style.className)}>
      <Icon aria-hidden className="size-3.5" />
      Prioridade {ideaPriorityLabel(priority).toLowerCase()}
    </span>
  );
}

export function IdeaCardView({ card }: { card: IdeaCard }) {
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <Badge tone="tag">{ideaCategoryLabel(card.category)}</Badge>
        <PriorityIndicator priority={card.priority} />
      </div>
      <p className="font-semibold break-words text-ink">{card.title}</p>
      {card.detail ? <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-ink-soft">{card.detail}</p> : null}
    </>
  );
}
