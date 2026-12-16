"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { moveCardToColumn } from "@/actions/kanban-actions";
import { MoveToColumnSelect } from "@/components/features/board/move-to-column-select";
import { Badge } from "@/components/ui/badge";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import { columnLabelOf, type KanbanCard, type KanbanColumnId, type KanbanColumnOption } from "@/domain/kanban";

interface ColumnChange {
  cardId: string;
  column: KanbanColumnId;
}

function applyColumnChange(cards: KanbanCard[], change: ColumnChange): KanbanCard[] {
  return cards.map((card) => (card.id === change.cardId ? { ...card, column: change.column } : card));
}

function DayCardRow({ card, columns, onMove }: { card: KanbanCard; columns: KanbanColumnOption[]; onMove: (column: KanbanColumnId) => void }) {
  return (
    <li className="flex flex-col gap-2 rounded-md border border-line bg-surface-2 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <Badge tone={card.column === "FEITO" ? "success" : "neutral"}>{columnLabelOf(card.column, columns)}</Badge>
        <p className="font-semibold break-words text-ink">{card.title}</p>
        {card.description ? <p className="line-clamp-2 text-sm whitespace-pre-line text-ink-soft">{card.description}</p> : null}
      </div>
      <MoveToColumnSelect cardTitle={card.title} columns={columns} current={card.column} onMove={onMove} className="shrink-0" />
    </li>
  );
}

export function DayCardsCard({ cards, columns }: { cards: KanbanCard[]; columns: KanbanColumnOption[] }) {
  const [optimisticCards, applyOptimistic] = useOptimistic(cards, applyColumnChange);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handleMove(cardId: string, column: KanbanColumnId) {
    startTransition(async () => {
      applyOptimistic({ cardId, column });
      const result = await moveCardToColumn({ cardId, toColumn: column });
      setError(result.ok ? null : result.error);
    });
  }

  return (
    <GlassCard ariaLabel="Dúvidas deste dia">
      <CardTitle
        icon={<MessageCircleQuestion aria-hidden className="size-5 text-accent-ink" />}
        action={
          <Link href="/kanban" className="text-sm font-semibold text-accent-ink hover:underline">
            Abrir Kanban
          </Link>
        }
      >
        Dúvidas deste dia
      </CardTitle>
      {optimisticCards.length === 0 ? (
        <p className="text-sm text-ink-soft">Nenhuma dúvida deste dia no Kanban ainda.</p>
      ) : (
        <ul className="space-y-2">
          {optimisticCards.map((card) => (
            <DayCardRow key={card.id} card={card} columns={columns} onMove={(column) => handleMove(card.id, column)} />
          ))}
        </ul>
      )}
      {error ? <p role="alert" className="mt-3 text-sm font-semibold text-danger">{error}</p> : null}
    </GlassCard>
  );
}
