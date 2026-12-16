"use client";

import { useEffect, useState, useTransition } from "react";
import { RefreshCw, Save } from "lucide-react";
import {
  dismissErrorFlashcardAction,
  saveErrorFlashcardAction,
  suggestErrorFlashcardAction,
} from "@/actions/error-flashcard-actions";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint disabled:opacity-60";
const LABEL_CLASS = "text-sm font-semibold text-ink";

function useSuggestion(cardId: string) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [request, setRequest] = useState<{ avoid: string | null }>({ avoid: null });

  useEffect(() => {
    let cancelled = false;
    void suggestErrorFlashcardAction({ cardId, avoid: request.avoid }).then((result) => {
      if (cancelled) return;
      setLoading(false);
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setMessage(null);
      setQuestion(result.data.question);
      setAnswer(result.data.answer);
    });
    return () => {
      cancelled = true;
    };
  }, [cardId, request]);

  function another() {
    setLoading(true);
    setRequest({ avoid: question.trim() || null });
  }

  return { question, setQuestion, answer, setAnswer, message, setMessage, isLoading, another };
}

function SuggestionForm({ cardId, onClose }: { cardId: string; onClose: () => void }) {
  const form = useSuggestion(cardId);
  const [isPending, startTransition] = useTransition();
  const canSave = !form.isLoading && form.question.trim().length >= 3 && form.answer.trim() !== "";

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    startTransition(async () => {
      const result = await action();
      if (result.ok) onClose();
      else form.setMessage(result.error);
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        O quiz de reforço libera quando você acerta o flashcard de cada erro. Pode editar antes de salvar.
      </p>
      {form.isLoading ? <p role="status" className="animate-pulse text-sm font-semibold text-highlight">A IA está escrevendo uma sugestão...</p> : null}
      {form.message ? <p role="alert" className="text-sm font-semibold text-warning">{form.message}</p> : null}
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Frente</span>
        <textarea rows={2} maxLength={500} disabled={form.isLoading} value={form.question} onChange={(event) => form.setQuestion(event.target.value)} placeholder="A pergunta" className={FIELD_CLASS} />
      </label>
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Verso</span>
        <textarea rows={4} maxLength={4000} disabled={form.isLoading} value={form.answer} onChange={(event) => form.setAnswer(event.target.value)} placeholder="A resposta" className={FIELD_CLASS} />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button size="md" icon={Save} loading={isPending} disabled={!canSave} onClick={() => run(() => saveErrorFlashcardAction({ cardId, question: form.question, answer: form.answer }))}>
          Salvar
        </Button>
        <Button size="md" variant="secondary" icon={RefreshCw} disabled={form.isLoading || isPending} onClick={form.another}>
          Outro
        </Button>
        <Button size="md" variant="secondary" onClick={onClose}>
          Agora não
        </Button>
      </div>
      <button type="button" disabled={isPending} onClick={() => run(() => dismissErrorFlashcardAction({ cardId }))} className="text-xs font-semibold text-ink-faint underline hover:text-ink">
        Não preciso de flashcard para este erro
      </button>
    </div>
  );
}

export function ErrorFlashcardDialog({ cardId, onClose }: { cardId: string | null; onClose: () => void }) {
  return (
    <ModalDialog open={cardId !== null} title="Guardar isso para não esquecer?" onClose={onClose}>
      {cardId ? <SuggestionForm key={cardId} cardId={cardId} onClose={onClose} /> : null}
    </ModalDialog>
  );
}
