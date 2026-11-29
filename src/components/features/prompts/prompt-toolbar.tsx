"use client";

import { Download, FileUp, Plus, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { PROMPT_CATEGORIES, type PromptCategory, type PromptFilter } from "@/domain/prompt";

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";

interface PromptToolbarProps {
  filter: PromptFilter;
  onFilterChange: (filter: PromptFilter) => void;
  onCreate: () => void;
  onImport: () => void;
  onRestoreDefaults: () => void;
  restoring: boolean;
}

function categoryFrom(value: string): PromptCategory | null {
  return PROMPT_CATEGORIES.find((category) => category.id === value)?.id ?? null;
}

export function PromptToolbar({ filter, onFilterChange, onCreate, onImport, onRestoreDefaults, restoring }: PromptToolbarProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="md" icon={Plus} onClick={onCreate}>Novo prompt</Button>
        <Button variant="secondary" size="md" icon={FileUp} onClick={onImport}>Importar .md ou .txt</Button>
        <a href="/api/prompts/exportar" download className={buttonStyles({ variant: "secondary", size: "md" })}>
          <Download aria-hidden className="size-5" />
          Exportar prompts
        </a>
        <Button variant="ghost" size="md" icon={RotateCcw} loading={restoring} onClick={onRestoreDefaults}>
          Restaurar prompts padrão do curso
        </Button>
      </div>
      <div role="search" className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <label className="block space-y-1.5">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Search aria-hidden className="size-4" />
            Buscar
          </span>
          <input
            type="search"
            value={filter.search}
            onChange={(event) => onFilterChange({ ...filter, search: event.target.value })}
            placeholder="título, descrição ou conteúdo"
            className={FIELD_CLASS}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-ink">Categoria</span>
          <select
            value={filter.category ?? ""}
            onChange={(event) => onFilterChange({ ...filter, category: categoryFrom(event.target.value) })}
            className={FIELD_CLASS}
          >
            <option value="">Todas</option>
            {PROMPT_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-surface-2 px-3 text-sm font-semibold text-ink">
          <input
            type="checkbox"
            checked={filter.favoritesOnly}
            onChange={(event) => onFilterChange({ ...filter, favoritesOnly: event.target.checked })}
            className="size-4 accent-accent"
          />
          Só favoritos
        </label>
      </div>
    </div>
  );
}
