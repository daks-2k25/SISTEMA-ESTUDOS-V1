"use client";

import { useState, useTransition } from "react";
import { BookmarkPlus, Copy, Layers, ListChecks, Sparkles, SquareKanban, Upload } from "lucide-react";
import { LessonDialog } from "@/components/features/chat/lesson/lesson-dialog";
import { addReplyToKanbanAction } from "@/actions/chat-actions";
import { ReplyFlashcardDialog } from "@/components/features/chat/reply-flashcard-dialog";
import { ReplyQuizDialog } from "@/components/features/chat/reply-quiz-dialog";
import { ReplyImportDialog } from "@/components/features/chat/reply-import-dialog";
import { copyToClipboard } from "@/lib/clipboard";
import { extractFlashcardJson, extractQuizJson } from "@/services/chat-reply-extract";

interface ReplyActionsProps {
  question: string;
  reply: string;
  dayNumber: number | null;
}

const ACTION_CLASS =
  "inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-line bg-surface px-2.5 text-xs font-semibold text-ink-soft transition hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50";

export function ReplyActions({ question, reply, dayNumber }: ReplyActionsProps) {
  const [status, setStatus] = useState<string | null>(null);
  const [isFlashcardOpen, setFlashcardOpen] = useState(false);
  const [isImportOpen, setImportOpen] = useState(false);
  const [isQuizOpen, setQuizOpen] = useState(false);
  const [isLessonOpen, setLessonOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const flashcardJson = extractFlashcardJson(reply);
  const quizJson = extractQuizJson(reply);

  async function copyReply() {
    setStatus((await copyToClipboard(reply)) ? "Resposta copiada." : "Não foi possível copiar.");
  }

  function addToKanban() {
    startTransition(async () => {
      const result = await addReplyToKanbanAction({ question, reply });
      setStatus(result.ok ? "Card criado no Kanban." : result.error);
    });
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={ACTION_CLASS} onClick={() => setLessonOpen(true)}>
          <Sparkles aria-hidden className="size-3.5" /> Processar aula
        </button>
        <button type="button" className={ACTION_CLASS} onClick={copyReply}>
          <Copy aria-hidden className="size-3.5" /> Copiar
        </button>
        <button type="button" className={ACTION_CLASS} onClick={addToKanban} disabled={isPending}>
          <SquareKanban aria-hidden className="size-3.5" /> Adicionar ao Kanban
        </button>
        <button type="button" className={ACTION_CLASS} onClick={() => setFlashcardOpen(true)}>
          <Layers aria-hidden className="size-3.5" /> Gerar flashcard
        </button>
        {quizJson ? (
          <button type="button" className={ACTION_CLASS} onClick={() => setQuizOpen(true)}>
            <ListChecks aria-hidden className="size-3.5" /> Importar quiz desta resposta
          </button>
        ) : null}
        {flashcardJson ? (
          <button type="button" className={ACTION_CLASS} onClick={() => setImportOpen(true)}>
            <Upload aria-hidden className="size-3.5" /> Importar flashcards desta resposta
          </button>
        ) : null}
      </div>
      {status ? (
        <p role="status" className="flex items-center gap-1.5 text-xs font-semibold text-ink">
          <BookmarkPlus aria-hidden className="size-3.5" />
          {status}
        </p>
      ) : null}
      <LessonDialog
        open={isLessonOpen}
        material={question ? question + "\n\n" + reply : reply}
        dayNumber={dayNumber}
        onClose={() => setLessonOpen(false)}
        onSaved={setStatus}
      />
      <ReplyFlashcardDialog
        open={isFlashcardOpen}
        question={question}
        reply={reply}
        dayNumber={dayNumber}
        onClose={() => setFlashcardOpen(false)}
        onSaved={() => setStatus("Flashcard salvo.")}
      />
      {quizJson ? (
        <ReplyQuizDialog
          open={isQuizOpen}
          json={quizJson}
          onClose={() => setQuizOpen(false)}
          onImported={() => setStatus("Quiz importado. Ele está na página Quiz.")}
        />
      ) : null}
      {flashcardJson ? (
        <ReplyImportDialog
          open={isImportOpen}
          json={flashcardJson}
          onClose={() => setImportOpen(false)}
          onImported={(imported) => setStatus(imported + " flashcards importados.")}
        />
      ) : null}
    </div>
  );
}
