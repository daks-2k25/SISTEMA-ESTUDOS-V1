"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Save } from "lucide-react";
import { saveReplyFlashcardAction } from "@/actions/chat-actions";
import { replyFlashcardSchema } from "@/actions/chat-schemas";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { truncateText } from "@/services/chat-instruction";

interface ReplyFlashcardDialogProps {
  open: boolean;
  question: string;
  reply: string;
  dayNumber: number | null;
  onClose: () => void;
  onSaved: () => void;
}

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink";
const SUGGESTED_ANSWER_LENGTH = 1_500;

function FlashcardForm({ question, reply, dayNumber, onClose, onSaved }: Omit<ReplyFlashcardDialogProps, "open">) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = replyFlashcardSchema.safeParse({
      question: String(data.get("question") ?? ""),
      answer: String(data.get("answer") ?? ""),
      dayNumber,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revise os campos.");
      return;
    }
    startTransition(async () => {
      const result = await saveReplyFlashcardAction(parsed.data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onSaved();
      onClose();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-ink-soft">Prévia do flashcard. Edite o que quiser; só é salvo quando você clicar em Salvar.</p>
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">Pergunta</span>
        <textarea name="question" rows={3} maxLength={500} defaultValue={truncateText(question.trim(), 500)} className={FIELD_CLASS} />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">Resposta</span>
        <textarea name="answer" rows={8} maxLength={4000} defaultValue={truncateText(reply.trim(), SUGGESTED_ANSWER_LENGTH)} className={FIELD_CLASS} />
      </label>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
        <Button type="submit" size="md" icon={Save} loading={isPending}>Salvar flashcard</Button>
      </div>
    </form>
  );
}

export function ReplyFlashcardDialog(props: ReplyFlashcardDialogProps) {
  return (
    <ModalDialog open={props.open} title="Gerar flashcard" onClose={props.onClose}>
      <FlashcardForm {...props} />
    </ModalDialog>
  );
}
