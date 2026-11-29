import { connection } from "next/server";
import { BookX, Filter, PenLine, Search, Trophy } from "lucide-react";
import { errorFilterSchema } from "@/actions/error-note-schemas";
import { ErrorNoteForm } from "@/components/features/errors/error-note-form";
import { ErrorNoteItem } from "@/components/features/errors/error-note-item";
import { Button } from "@/components/ui/button";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import { ERROR_CATEGORIES, errorCategoryLabel, type ErrorNoteFilter } from "@/domain/error-note";
import { errorNoteRepository, studyDayRepository } from "@/lib/repositories";
import { parseRequestedDay } from "@/services/day-selection";
import type { RankedError } from "@/services/error-notes";
import { getErrorFormPrefill, getErrorNotebook } from "@/use-cases/error-notes";

export type ErrorsSearchParams = Promise<Record<string, string | string[] | undefined>>;

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function FilterForm({ filter }: { filter: ErrorNoteFilter }) {
  return (
    <form method="get" role="search" className="grid gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-end">
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">Categoria</span>
        <select name="categoria" defaultValue={filter.category ?? ""} className={FIELD_CLASS}>
          <option value="">Todas</option>
          {ERROR_CATEGORIES.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">Buscar</span>
        <input name="q" type="search" defaultValue={filter.search} placeholder="título ou explicação" className={FIELD_CLASS} />
      </label>
      <Button type="submit" variant="secondary" size="md" icon={Search}>
        Filtrar
      </Button>
    </form>
  );
}

function RankingCard({ ranking }: { ranking: RankedError[] }) {
  return (
    <GlassCard ariaLabel="Erros mais frequentes">
      <CardTitle icon={<Trophy aria-hidden className="size-5 text-accent-ink" />}>Mais frequentes</CardTitle>
      {ranking.length === 0 ? (
        <p className="text-sm text-ink-soft">Nenhum erro registrado ainda.</p>
      ) : (
        <ol className="space-y-2">
          {ranking.map((error, index) => (
            <li key={error.id} className="flex items-start gap-3 text-sm">
              <span className="font-mono font-bold text-accent-ink">{index + 1}.</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold break-words text-ink">{error.title}</span>
                <span className="text-ink-soft">
                  {errorCategoryLabel(error.category)} · repetiu {error.timesRepeated}x
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </GlassCard>
  );
}

export async function ErrorsSection({ searchParams }: { searchParams: ErrorsSearchParams }) {
  await connection();
  const params = await searchParams;
  const filter = errorFilterSchema.parse({
    category: firstValue(params.categoria) || null,
    search: firstValue(params.q) ?? "",
  });
  const [notebook, prefill] = await Promise.all([
    getErrorNotebook(errorNoteRepository, filter),
    getErrorFormPrefill(studyDayRepository, parseRequestedDay(firstValue(params.dia))),
  ]);
  const isFiltered = filter.category !== null || filter.search !== "";

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <h1 className="glitch-title flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
          <BookX aria-hidden className="size-7 text-accent-ink" />
          Caderno de erros
        </h1>
        <p className="text-sm text-ink-soft">Anote cada erro, conte quando ele se repetir e transforme os teimosos em flashcards.</p>
      </header>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <GlassCard ariaLabel="Registrar erro">
            <span id="registrar" />
            <CardTitle icon={<PenLine aria-hidden className="size-5 text-accent-ink" />}>Registrar erro</CardTitle>
            <ErrorNoteForm key={prefill?.studyDayId ?? "sem-dia"} prefill={prefill} />
          </GlassCard>
          <GlassCard ariaLabel="Erros registrados">
            <CardTitle icon={<Filter aria-hidden className="size-5 text-accent-ink" />}>Erros registrados</CardTitle>
            <FilterForm filter={filter} />
            {notebook.notes.length === 0 ? (
              <p className="mt-4 text-sm text-ink-soft">
                {isFiltered ? "Nenhum erro encontrado com esse filtro." : "Nenhum erro registrado ainda."}
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {notebook.notes.map((note) => (
                  <ErrorNoteItem key={note.id} note={note} />
                ))}
              </ul>
            )}
          </GlassCard>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <RankingCard ranking={notebook.ranking} />
        </div>
      </div>
    </main>
  );
}
