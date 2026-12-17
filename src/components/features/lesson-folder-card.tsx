import type { ReactNode } from "react";
import Link from "next/link";
import { BookX, ChevronDown, FolderOpen, Layers, ListChecks, SquareKanban, type LucideIcon } from "lucide-react";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import { MarkdownContent } from "@/components/ui/markdown-content";
import type { LessonFolder } from "@/use-cases/lesson-folder";

const LINK_CLASS = "text-sm font-semibold text-accent-ink hover:underline";

interface FolderRowProps {
  icon: LucideIcon;
  title: string;
  count: number;
  detail?: string | null;
  children: ReactNode;
}

function FolderRow({ icon: Icon, title, count, detail, children }: FolderRowProps) {
  if (count === 0) return null;
  return (
    <details className="group rounded-md border border-line bg-surface-2">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-md px-3 py-2 focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <Icon aria-hidden className="size-4 shrink-0 text-accent-ink" />
        <span className="text-sm font-bold text-ink">
          {title} <span className="text-ink-faint">({count})</span>
        </span>
        {detail ? <span className="text-xs text-ink-soft">{detail}</span> : null}
        <ChevronDown aria-hidden className="ml-auto size-4 shrink-0 text-ink-soft transition group-open:rotate-180" />
      </summary>
      <div className="space-y-3 border-t border-line p-3">{children}</div>
    </details>
  );
}

function plural(amount: number, singular: string, many: string): string {
  return amount + " " + (amount === 1 ? singular : many);
}

function cardsDetail(cards: LessonFolder["cards"]): string {
  return plural(cards.done, "feito", "feitos") + ", " + plural(cards.pending, "pendente", "pendentes");
}

function CardsRow({ cards }: { cards: LessonFolder["cards"] }) {
  return (
    <FolderRow icon={SquareKanban} title="Cards" count={cards.items.length} detail={cardsDetail(cards)}>
      <ul className="space-y-1.5 text-sm">
        {cards.items.map((card) => (
          <li key={card.id} className={card.done ? "text-ink-faint line-through" : "text-ink"}>
            {card.title}
          </li>
        ))}
      </ul>
      <Link href="/kanban" className={LINK_CLASS}>Abrir no Kanban</Link>
    </FolderRow>
  );
}

function FlashcardsRow({ flashcards }: { flashcards: LessonFolder["flashcards"] }) {
  return (
    <FolderRow icon={Layers} title="Flashcards" count={flashcards.length}>
      <ul className="space-y-2">
        {flashcards.map((card) => (
          <li key={card.id}>
            <details className="rounded-sm border border-line bg-surface px-3 py-2">
              <summary className="cursor-pointer text-sm font-semibold text-ink">{card.question}</summary>
              <div className="mt-2 text-sm text-ink-soft">
                <MarkdownContent content={card.answer} />
              </div>
            </details>
          </li>
        ))}
      </ul>
      <Link href="/flashcards" className={LINK_CLASS}>Ir para a revisão</Link>
    </FolderRow>
  );
}

function ErrorsRow({ errors }: { errors: LessonFolder["errors"] }) {
  return (
    <FolderRow icon={BookX} title="Erros" count={errors.length}>
      <ul className="space-y-1.5 text-sm">
        {errors.map((error) => (
          <li key={error.id} className="flex flex-wrap items-baseline justify-between gap-2 text-ink">
            {error.title}
            <span className="font-mono text-xs text-ink-soft">repetiu {error.timesRepeated}x</span>
          </li>
        ))}
      </ul>
      <Link href="/erros" className={LINK_CLASS}>Abrir o Caderno de erros</Link>
    </FolderRow>
  );
}

function QuizzesRow({ quizzes }: { quizzes: LessonFolder["quizzes"] }) {
  return (
    <FolderRow icon={ListChecks} title="Quizzes" count={quizzes.length}>
      <ul className="space-y-2 text-sm">
        {quizzes.map((quiz) => (
          <li key={quiz.id} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-ink">
              {quiz.title}
              {quiz.bestScore !== null ? (
                <span className="text-ink-soft"> · melhor nota {quiz.bestScore.toLocaleString("pt-BR")}</span>
              ) : null}
            </span>
            <Link href={"/quiz/extra/" + quiz.id} className={LINK_CLASS}>
              {quiz.attempts > 0 ? "Refazer" : "Fazer"}
            </Link>
          </li>
        ))}
      </ul>
    </FolderRow>
  );
}

export function LessonFolderCard({ folder }: { folder: LessonFolder }) {
  return (
    <GlassCard ariaLabel="Pasta da aula">
      <CardTitle icon={<FolderOpen aria-hidden className="size-5 text-accent-ink" />}>Pasta da aula</CardTitle>
      {folder.isEmpty ? (
        <p className="text-sm text-ink-soft">
          Nada guardado neste dia ainda. Cole o resumo da aula no chat e clique em Processar aula: cards, flashcards, erros e quizzes aparecem aqui.
        </p>
      ) : (
        <div className="space-y-2">
          <CardsRow cards={folder.cards} />
          <FlashcardsRow flashcards={folder.flashcards} />
          <ErrorsRow errors={folder.errors} />
          <QuizzesRow quizzes={folder.quizzes} />
        </div>
      )}
    </GlassCard>
  );
}
