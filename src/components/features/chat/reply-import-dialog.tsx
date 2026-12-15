"use client";

import { useState, useTransition } from "react";
import { Upload } from "lucide-react";
import { previewImport, runImport } from "@/actions/flashcard-import-actions";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import type { ImportPreview } from "@/services/flashcard-import-plan";

interface ReplyImportDialogProps {
  open: boolean;
  json: string;
  onClose: () => void;
  onImported: (imported: number) => void;
}

function describePreview(preview: ImportPreview): string {
  return preview.valid.length + " novos, " + preview.duplicates.length + " repetidos ignorados" +
    (preview.errors.length > 0 ? ", " + preview.errors.length + " com erro" : "") + ".";
}

function ImportBody({ json, onClose, onImported }: Omit<ReplyImportDialogProps, "open">) {
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingPreview, startPreview] = useTransition();
  const [isImporting, startImport] = useTransition();

  function loadPreview() {
    startPreview(async () => {
      const result = await previewImport({ text: json });
      if (result.ok) setPreview(result.data);
      else setError(result.error);
    });
  }

  function confirmImport() {
    startImport(async () => {
      const result = await runImport({ text: json });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onImported(result.data.imported);
      onClose();
    });
  }

  return (
    <div className="space-y-4">
      <pre tabIndex={0} className="max-h-48 overflow-auto rounded-md border border-line bg-code p-3 text-xs text-ink">{json}</pre>
      {preview ? <p role="status" className="text-sm font-semibold text-ink">{describePreview(preview)}</p> : null}
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
        {preview ? (
          <Button size="md" icon={Upload} loading={isImporting} disabled={preview.valid.length === 0} onClick={confirmImport}>
            Importar {preview.valid.length}
          </Button>
        ) : (
          <Button size="md" loading={isLoadingPreview} onClick={loadPreview}>Ver prévia</Button>
        )}
      </div>
    </div>
  );
}

export function ReplyImportDialog(props: ReplyImportDialogProps) {
  return (
    <ModalDialog open={props.open} title="Importar flashcards desta resposta" onClose={props.onClose}>
      <ImportBody {...props} />
    </ModalDialog>
  );
}
