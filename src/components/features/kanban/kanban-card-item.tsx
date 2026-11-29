import Link from "next/link";
import { ExternalLink, Layers3 } from "lucide-react";
import { stopKeyboardDrag } from "@/components/features/board/board-card-item";
import { CardOriginLink } from "@/components/features/kanban/card-origin-link";
import { LABEL_COLOR_STYLES } from "@/components/features/kanban/label-colors";
import type { KanbanCard } from "@/domain/kanban";
import { cn } from "@/lib/cn";
import { roadmapAnchor } from "@/services/roadmap-progress";

function sectionName(sectionKey: string): string {
  return sectionKey === "final" ? "Final" : "Seção " + sectionKey;
}

export function KanbanCardView({ card }: { card: KanbanCard }) {
  return (
    <>
      {card.label ? (
        <span
          className={cn(
            "mb-2 inline-flex rounded-sm px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-black uppercase",
            card.labelColor ? LABEL_COLOR_STYLES[card.labelColor].swatch : "bg-surface-2",
          )}
        >
          {card.label}
        </span>
      ) : null}
      <p className="font-semibold break-words text-ink">{card.title}</p>
      {card.description ? (
        <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-ink-soft">{card.description}</p>
      ) : null}
    </>
  );
}

export function KanbanCardLinks({ card }: { card: KanbanCard }) {
  if (!card.origin && !card.sectionKey && !card.referenceUrl) return null;
  return (
    <div onKeyDown={stopKeyboardDrag} className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
      {card.origin ? <CardOriginLink origin={card.origin} /> : null}
      {card.sectionKey ? (
        <Link href={"/roadmap#" + roadmapAnchor(card.sectionKey)} className="inline-flex items-center gap-1 text-accent-ink hover:underline">
          <Layers3 aria-hidden className="size-3.5" />
          {sectionName(card.sectionKey)}
        </Link>
      ) : null}
      {card.referenceUrl ? (
        <a href={card.referenceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-ink hover:underline">
          <ExternalLink aria-hidden className="size-3.5" />
          Referência
        </a>
      ) : null}
    </div>
  );
}
