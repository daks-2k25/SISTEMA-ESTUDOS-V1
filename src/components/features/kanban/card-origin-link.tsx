import Link from "next/link";
import { CalendarDays } from "lucide-react";
import type { KanbanCardOrigin } from "@/domain/kanban";

function originLabel(origin: KanbanCardOrigin): string {
  const day = "Dia " + origin.dayNumber;
  return origin.sourceLesson === null ? day : day + " · Aula " + origin.sourceLesson;
}

export function CardOriginLink({ origin }: { origin: KanbanCardOrigin }) {
  return (
    <Link
      href={"/?dia=" + origin.dayNumber}
      className="inline-flex items-center gap-1 rounded-sm border border-highlight/40 bg-highlight/15 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-accent-ink uppercase hover:underline"
    >
      <CalendarDays aria-hidden className="size-3.5" />
      {originLabel(origin)}
    </Link>
  );
}
