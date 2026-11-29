"use client";

import { cn } from "@/lib/cn";

export interface BoardColumnOption<Column extends string> {
  id: Column;
  label: string;
}

interface MoveToColumnSelectProps<Column extends string> {
  cardTitle: string;
  columns: readonly BoardColumnOption<Column>[];
  current: Column;
  onMove: (column: Column) => void;
  disabled?: boolean;
  className?: string;
}

export function MoveToColumnSelect<Column extends string>({
  cardTitle,
  columns,
  current,
  onMove,
  disabled,
  className,
}: MoveToColumnSelectProps<Column>) {
  return (
    <label className={cn("inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft", className)}>
      <span>Mover para</span>
      <select
        value={current}
        disabled={disabled}
        aria-label={"Mover " + cardTitle + " para"}
        onChange={(event) => {
          const column = columns.find((item) => item.id === event.target.value);
          if (column) onMove(column.id);
        }}
        className="min-h-8 rounded-sm border border-line bg-surface-2 px-2 py-1 text-xs text-ink focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50"
      >
        {columns.map((column) => (
          <option key={column.id} value={column.id}>
            {column.label}
          </option>
        ))}
      </select>
    </label>
  );
}
