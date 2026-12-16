"use client";

import { useState, useTransition } from "react";
import { Check, Eye, RotateCcw } from "lucide-react";
import { passErrorFlashcardAction } from "@/actions/error-flashcard-actions";
import { Button } from "@/components/ui/button";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { ModalDialog } from "@/components/ui/modal-dialog";

export interface ReviewableFlashcard {
  id: string;
  question: string;
  answer: string;
}

function ReviewSession({ cards, onClose }: { cards: ReviewableFlashcard[]; onClose: () => void }) {
  const [queue, setQueue] = useState(cards);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const current = queue[0];

  function missed() {
    setRevealed(false);
    setQueue(([first, ...rest]) => [...rest, first]);
  }

  function passed(card: ReviewableFlashcard) {
    startTransition(async () => {
      const result = await passErrorFlashcardAction({ flashcardId: card.id });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      setRevealed(false);
      setQueue((items) => items.filter((item) => item.id !== card.id));
    });
  }

  if (!current) {
    return (
      <div className="space-y-4">
        <p className="text-sm font-semibold text-success">Você acertou todos os flashcards deste quiz.</p>
        <Button size="md" onClick={onClose}>Fechar</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-ink-soft" aria-live="polite">
        {queue.length === 1 ? "Falta 1 flashcard" : "Faltam " + queue.length + " flashcards"}
      </p>
      <div className="space-y-4 rounded-md border border-line bg-surface-2 p-5">
        <p className="text-lg font-bold break-words whitespace-pre-line text-ink">{current.question}</p>
        {revealed ? (
          <div className="flip-in border-t border-line pt-4">
            <MarkdownContent content={current.answer} />
          </div>
        ) : null}
      </div>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      {revealed ? (
        <div className="flex flex-wrap gap-2">
          <Button size="md" icon={Check} loading={isPending} onClick={() => passed(current)}>Acertei</Button>
          <Button size="md" variant="secondary" icon={RotateCcw} disabled={isPending} onClick={missed}>Errei, ver de novo</Button>
        </div>
      ) : (
        <Button size="md" icon={Eye} onClick={() => setRevealed(true)}>Mostrar resposta</Button>
      )}
    </div>
  );
}

export function FlashcardReviewDialog({ cards, onClose }: { cards: ReviewableFlashcard[] | null; onClose: () => void }) {
  return (
    <ModalDialog open={cards !== null} title="Flashcards dos seus erros" onClose={onClose}>
      {cards ? <ReviewSession cards={cards} onClose={onClose} /> : null}
    </ModalDialog>
  );
}
