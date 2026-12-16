"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Layers, Lock, Plus, Sparkles, Target } from "lucide-react";
import { ErrorFlashcardDialog } from "@/components/features/kanban/error-flashcard-dialog";
import { FlashcardReviewDialog, type ReviewableFlashcard } from "@/components/features/kanban/flashcard-review-dialog";
import { generateReinforcementAction } from "@/actions/generated-quiz-actions";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { CyclePanel } from "@/use-cases/quiz-cycles";

function describeFlashcards(panel: CyclePanel): string {
  const { status } = panel;
  return status.flashcardsDone + " de " + (status.total - status.removed) + " flashcards acertados";
}

function lockedReason(panel: CyclePanel): string {
  if (panel.status.pending > 0) return "Estude os cards em Feito para liberar";
  const missing = panel.status.flashcardsPending;
  return missing === 1 ? "Falta 1 flashcard para liberar" : "Faltam " + missing + " flashcards para liberar";
}

function FlashcardStage({ panel }: { panel: CyclePanel }) {
  const [creatingFor, setCreatingFor] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState<ReviewableFlashcard[] | null>(null);
  const ready = panel.flashcards.flatMap((item) => (item.flashcard ? [item.flashcard] : []));
  const unique = ready.filter((card, index) => ready.findIndex((other) => other.id === card.id) === index);
  const missing = panel.flashcards.filter((item) => !item.flashcard);
  const counted = panel.status.total - panel.status.removed;
  const percentage = counted === 0 ? 100 : (panel.status.flashcardsDone / counted) * 100;

  return (
    <div className="space-y-2">
      <ProgressBar value={percentage} label={describeFlashcards(panel)} />
      <p className="text-sm text-ink-soft">2. {describeFlashcards(panel)}</p>
      {missing.length > 0 ? (
        <ul className="space-y-1.5">
          {missing.map((item) => (
            <li key={item.cardId} className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
              <span className="min-w-0 flex-1 truncate">{item.cardTitle ?? "Erro do quiz"}</span>
              <Button size="md" variant="secondary" icon={Plus} onClick={() => setCreatingFor(item.cardId)}>
                Criar flashcard
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {unique.length > 0 ? (
        <Button size="md" variant="secondary" icon={Layers} onClick={() => setReviewing(unique)}>
          Revisar agora ({unique.length})
        </Button>
      ) : null}
      <ErrorFlashcardDialog cardId={creatingFor} onClose={() => setCreatingFor(null)} />
      <FlashcardReviewDialog cards={reviewing} onClose={() => setReviewing(null)} />
    </div>
  );
}

function describeProgress(panel: CyclePanel): string {
  const { status } = panel;
  const base = status.studied + " de " + (status.total - status.removed) + " estudados";
  return status.removed > 0 ? base + " (" + status.removed + " card(s) removido(s) não contam)" : base;
}

function PanelAction({ panel }: { panel: CyclePanel }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function generate() {
    startTransition(async () => {
      const result = await generateReinforcementAction({ quizId: panel.quizId });
      if (result.ok) router.push("/quiz/extra/" + result.data.quizId);
      else setError(result.error);
    });
  }

  if (panel.reinforcementId) {
    return (
      <Link href={"/quiz/extra/" + panel.reinforcementId} className={buttonStyles({ size: "md" })}>
        <Sparkles aria-hidden className="size-5" />
        Fazer quiz de reforço
      </Link>
    );
  }
  if (!panel.status.unlocked) {
    return (
      <Button variant="secondary" size="md" icon={Lock} disabled>
        {lockedReason(panel)}
      </Button>
    );
  }
  return (
    <div className="space-y-2">
      <Button size="md" icon={Sparkles} loading={isPending} onClick={generate}>
        Gerar quiz de reforço
      </Button>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
    </div>
  );
}

export function QuizCyclePanels({ panels }: { panels: CyclePanel[] }) {
  if (panels.length === 0) return null;

  return (
    <section aria-label="Quizzes para reforçar" className="space-y-3">
      {panels.map((panel) => {
        const counted = panel.status.total - panel.status.removed;
        const percentage = counted === 0 ? 100 : (panel.status.studied / counted) * 100;
        return (
          <div key={panel.quizId} className="space-y-3 rounded-md border border-line bg-surface p-4">
            <p className="flex items-center gap-2 font-mono text-sm font-bold tracking-wider text-ink uppercase">
              <Target aria-hidden className="size-4 text-accent-ink" />
              Reforço do quiz: {panel.title}
            </p>
            <ProgressBar value={percentage} label={describeProgress(panel)} />
            <p className="text-sm text-ink-soft">1. {describeProgress(panel)}</p>
            {panel.reinforcementId ? null : <FlashcardStage panel={panel} />}
            <PanelAction panel={panel} />
          </div>
        );
      })}
    </section>
  );
}
