"use client";

import { useState, useTransition } from "react";
import { Eye, Upload } from "lucide-react";
import { importQuizzes, previewQuizImport } from "@/actions/quiz-actions";
import { QuizImportPreview } from "@/components/features/quiz/quiz-import-preview";
import { Button } from "@/components/ui/button";
import type { QuizImportPreview as Preview } from "@/use-cases/quiz";

export function QuizImportForm() {
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleTextChange(value: string) {
    setText(value);
    setPreview(null);
    setMessage(null);
  }

  function handlePreview() {
    startTransition(async () => {
      const result = await previewQuizImport({ text });
      setPreview(result.ok ? result.data : null);
      setMessage(result.ok ? null : result.error);
    });
  }

  function handleImport() {
    startTransition(async () => {
      const result = await importQuizzes({ text });
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setText("");
      setPreview(null);
      setMessage(result.data.imported + " quiz(zes) importado(s).");
    });
  }

  const readyCount = preview?.ready.length ?? 0;

  return (
    <div className="space-y-4">
      <label htmlFor="texto-quiz" className="text-sm font-semibold text-ink">
        Cole aqui o JSON do quiz (um objeto ou uma lista)
      </label>
      <textarea
        id="texto-quiz"
        value={text}
        onChange={(event) => handleTextChange(event.target.value)}
        rows={12}
        spellCheck={false}
        className="w-full rounded-md border border-line bg-surface-2 p-4 font-mono text-sm text-ink"
      />
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" icon={Eye} loading={isPending && !preview} disabled={text.trim() === ""} onClick={handlePreview}>
          Pré-visualizar
        </Button>
        <Button icon={Upload} loading={isPending && readyCount > 0} disabled={readyCount === 0} onClick={handleImport}>
          Importar {readyCount > 0 ? readyCount + " quiz(zes)" : ""}
        </Button>
      </div>
      {message ? <p role="status" className="text-sm font-semibold text-ink">{message}</p> : null}
      {preview ? <QuizImportPreview preview={preview} /> : null}
    </div>
  );
}
