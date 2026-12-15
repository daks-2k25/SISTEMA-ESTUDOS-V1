"use client";

import { useState, useTransition } from "react";
import { ListChecks } from "lucide-react";
import { importGeneratedQuizAction, previewGeneratedQuizImport } from "@/actions/generated-quiz-actions";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import type { GeneratedImportPreview } from "@/use-cases/generated-quizzes";

interface ReplyQuizDialogProps {
  open: boolean;
  json: string;
  onClose: () => void;
  onImported: () => void;
}

function PreviewList({ preview }: { preview: GeneratedImportPreview }) {
  return (
    <div className="space-y-2">
      {preview.ready.map((item) => (
        <p key={item.position} role="status" className="rounded-md border border-line bg-surface-2 p-3 text-sm text-ink">
          <strong>{item.title}</strong> · Aula {item.courseLesson} (dia {item.dayNumber}) · {item.questionCount} pergunta(s) nova(s)
          {item.repeatedCount > 0 ? ", " + item.repeatedCount + " repetida(s) ignorada(s)" : ""}
        </p>
      ))}
      {preview.errors.map((error) => (
        <p key={error.position + error.message} role="alert" className="text-sm font-semibold text-danger">
          {error.message}
        </p>
      ))}
    </div>
  );
}

function QuizImportBody({ json, onClose, onImported }: Omit<ReplyQuizDialogProps, "open">) {
  const [preview, setPreview] = useState<GeneratedImportPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingPreview, startPreview] = useTransition();
  const [isImporting, startImport] = useTransition();

  function loadPreview() {
    startPreview(async () => {
      const result = await previewGeneratedQuizImport({ text: json });
      if (result.ok) setPreview(result.data);
      else setError(result.error);
    });
  }

  function confirmImport() {
    startImport(async () => {
      const result = await importGeneratedQuizAction({ text: json });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onImported();
      onClose();
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">O quiz entra como quiz extra: o quiz do dia não é substituído. Confira a prévia antes de importar.</p>
      {preview ? <PreviewList preview={preview} /> : null}
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
        {preview ? (
          <Button size="md" icon={ListChecks} loading={isImporting} disabled={preview.ready.length === 0} onClick={confirmImport}>
            Importar quiz
          </Button>
        ) : (
          <Button size="md" loading={isLoadingPreview} onClick={loadPreview}>Ver prévia</Button>
        )}
      </div>
    </div>
  );
}

export function ReplyQuizDialog(props: ReplyQuizDialogProps) {
  return (
    <ModalDialog open={props.open} title="Importar quiz desta resposta" onClose={props.onClose}>
      <QuizImportBody {...props} />
    </ModalDialog>
  );
}
