import { Fragment } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/cn";
import type {
  CalendarCell,
  CalendarMonth,
  CalendarTile,
  CalendarTileState,
} from "@/services/calendar";

export const TILE_STATE_LABELS: Record<CalendarTileState, string> = {
  completed: "concluído",
  today: "hoje",
  overdue: "atrasado",
  future: "futuro",
};

export const TILE_STATE_STYLES: Record<CalendarTileState, string> = {
  completed: "border-success/40 bg-success/15 text-success",
  today: "border-highlight/40 bg-highlight/15 text-ink",
  overdue: "border-warning/40 bg-warning/15 text-warning",
  future: "border-line bg-surface text-ink-faint",
};

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const WEEKDAY_NAMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

const CELL_BASE =
  "relative flex aspect-square min-h-10 flex-col items-center justify-center rounded-md border text-sm font-bold";

const LINK_FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function tileLabel(tile: CalendarTile, cell: CalendarCell): string {
  const date = cell.dateIso.split("-").reverse().join("/");
  const todayNote = cell.isToday && tile.state !== "today" ? ", hoje" : "";
  return "Dia " + tile.dayNumber + ", " + date + ", " + TILE_STATE_LABELS[tile.state] + todayNote;
}

function EmptyCell({ cell }: { cell: CalendarCell }) {
  return (
    <span
      aria-hidden
      className={cn(CELL_BASE, "border-transparent font-medium text-ink-faint/50", cell.isToday && "today-ring")}
    >
      {cell.dayOfMonth}
    </span>
  );
}

function SingleDayCell({ cell, tile }: { cell: CalendarCell; tile: CalendarTile }) {
  return (
    <Link
      href={"/?dia=" + tile.dayNumber}
      className={cn(CELL_BASE, "transition hover:scale-105", LINK_FOCUS, TILE_STATE_STYLES[tile.state], cell.isToday && "today-ring")}
    >
      <span className="sr-only">{tileLabel(tile, cell)}</span>
      <span aria-hidden>{tile.dayNumber}</span>
      <span aria-hidden className="text-[11px] font-medium">{cell.shortDate}</span>
    </Link>
  );
}

function SharedDateCell({ cell, state }: { cell: CalendarCell; state: CalendarTileState }) {
  return (
    <div className={cn(CELL_BASE, TILE_STATE_STYLES[state], cell.isToday && "today-ring")}>
      <span className="flex items-center gap-0.5">
        {cell.tiles.map((tile, index) => (
          <Fragment key={tile.dayNumber}>
            {index > 0 ? <span aria-hidden>·</span> : null}
            <Link href={"/?dia=" + tile.dayNumber} className={cn("rounded-sm px-0.5 underline-offset-2 hover:underline", LINK_FOCUS)}>
              <span className="sr-only">{tileLabel(tile, cell)}</span>
              <span aria-hidden>{tile.dayNumber}</span>
            </Link>
          </Fragment>
        ))}
      </span>
      <span aria-hidden className="text-[11px] font-medium">{cell.shortDate}</span>
    </div>
  );
}

function DateCell({ cell }: { cell: CalendarCell }) {
  if (cell.state === null) return <EmptyCell cell={cell} />;
  if (cell.tiles.length === 1) return <SingleDayCell cell={cell} tile={cell.tiles[0]} />;
  return <SharedDateCell cell={cell} state={cell.state} />;
}

function CalendarMonthCard({ month }: { month: CalendarMonth }) {
  return (
    <GlassCard as="article" ariaLabel={"Mês de " + month.label} className="min-w-0">
      <h2 className="mb-4 text-lg font-bold text-ink first-letter:uppercase">{month.label}</h2>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {WEEKDAYS.map((weekday, index) => (
          <span key={WEEKDAY_NAMES[index]} aria-hidden className="pb-1 text-center text-xs font-semibold text-ink-faint">
            {weekday}
          </span>
        ))}
        {Array.from({ length: month.leadingBlanks }, (_, index) => (
          <span key={"vazio-" + index} aria-hidden />
        ))}
        {month.cells.map((cell) => (
          <DateCell key={cell.dateIso} cell={cell} />
        ))}
      </div>
    </GlassCard>
  );
}

interface CalendarGridProps {
  months: CalendarMonth[];
}

export function CalendarGrid({ months }: CalendarGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {months.map((month) => (
        <CalendarMonthCard key={month.key} month={month} />
      ))}
    </div>
  );
}
