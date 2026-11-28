import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ImportPreview } from "@/services/flashcard-import-plan";

const PREVIEW_LIMIT = 20;

interface PreviewListProps {
  title: string;
  tone: string;
  items: ReactNode[];
}

function PreviewList({ title, tone, items }: PreviewListProps) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-2">
      <h3 className={cn("text-sm font-bold", tone)}>{title}</h3>
      <ul className="space-y-1 text-sm text-ink-soft">
        {items.slice(0, PREVIEW_LIMIT).map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
      {items.length > PREVIEW_LIMIT ? (
        <p className="text-xs text-ink-faint">e mais {items.length - PREVIEW_LIMIT}.</p>
      ) : null}
    </section>
  );
}

function lineLabel(line: number): string {
  return line === 0 ? "Arquivo" : "Linha " + line;
}

export function ImportPreviewPanel({ preview }: { preview: ImportPreview }) {
  return (
    <div className="space-y-4 rounded-md border border-line bg-surface p-4">
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
        <span className="text-success">{preview.valid.length} válidos</span>
        <span className="text-warning">{preview.duplicates.length} duplicados</span>
        <span className="text-danger">{preview.errors.length} com erro</span>
      </p>

      <PreviewList
        title="Com erro (não serão importados)"
        tone="text-danger"
        items={preview.errors.map((error) => lineLabel(error.line) + ": " + error.reason)}
      />
      <PreviewList
        title="Duplicados (mesma pergunta no mesmo dia, serão ignorados)"
        tone="text-warning"
        items={preview.duplicates.map((card) => lineLabel(card.line) + ": " + card.question)}
      />
      <PreviewList
        title="Serão importados"
        tone="text-success"
        items={preview.valid.map((card) => "Dia " + card.targetDayNumber + ": " + card.question)}
      />
    </div>
  );
}
