"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { AlertTriangle, CheckCircle2, FileText, Upload } from "lucide-react";
import { importPromptsAction } from "@/actions/prompt-actions";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { PROMPT_FILE_MAX_BYTES } from "@/domain/prompt";
import { planPromptFileImport, type PromptFileImportPlan, type PromptFileInput } from "@/services/prompt-import";

interface PromptImportDialogProps {
  open: boolean;
  onClose: () => void;
  onImported: (message: string) => void;
}

async function readFile(file: File): Promise<PromptFileInput> {
  const text = file.size > PROMPT_FILE_MAX_BYTES ? "" : await file.text();
  return { name: file.name, size: file.size, text };
}

function PlanPreview({ plan }: { plan: PromptFileImportPlan }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-ink">
        {plan.ready.length} arquivo(s) pronto(s), {plan.errors.length} com problema.
      </p>
      <ul className="max-h-64 space-y-2 overflow-y-auto">
        {plan.ready.map((item) => (
          <li key={item.fileName} className="flex items-start gap-2 rounded-md border border-success/40 bg-success/10 p-3 text-sm">
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
            <span className="min-w-0 text-ink">
              <strong className="break-words">{item.title}</strong>
              <span className="block text-ink-soft">
                {item.content.length.toLocaleString("pt-BR")} caracteres · categoria Outros
              </span>
            </span>
          </li>
        ))}
        {plan.errors.map((error) => (
          <li key={error.fileName + error.message} className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 p-3 text-sm">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
            <span className="min-w-0 text-ink">
              {error.fileName ? <strong className="break-words">{error.fileName}: </strong> : null}
              {error.message}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ImportForm({ onClose, onImported }: Omit<PromptImportDialogProps, "open">) {
  const [plan, setPlan] = useState<PromptFileImportPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    setError(null);
    setPlan(files.length === 0 ? null : planPromptFileImport(await Promise.all(files.map(readFile))));
  }

  function handleConfirm() {
    if (!plan || plan.ready.length === 0) return;
    startTransition(async () => {
      const result = await importPromptsAction({ items: plan.ready.map(({ title, content }) => ({ title, content })) });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onImported(result.data.imported + " prompt(s) importado(s).");
      onClose();
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        O título vem do nome do arquivo e a categoria fica como Outros. Cada arquivo pode ter até {PROMPT_FILE_MAX_BYTES / 1024} KB.
      </p>
      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <FileText aria-hidden className="size-4 text-accent-ink" />
          Arquivos .md ou .txt
        </span>
        <input
          type="file"
          multiple
          accept=".md,.txt,text/markdown,text/plain"
          onChange={handleFiles}
          className="block w-full text-sm text-ink-soft file:mr-3 file:rounded-md file:border file:border-line file:bg-surface-2 file:px-3 file:py-2 file:font-semibold file:text-ink"
        />
      </label>
      {plan ? <PlanPreview plan={plan} /> : null}
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
        <Button size="md" icon={Upload} loading={isPending} disabled={!plan || plan.ready.length === 0} onClick={handleConfirm}>
          Salvar {plan && plan.ready.length > 0 ? plan.ready.length + " prompt(s)" : ""}
        </Button>
      </div>
    </div>
  );
}

export function PromptImportDialog({ open, onClose, onImported }: PromptImportDialogProps) {
  return (
    <ModalDialog open={open} title="Importar .md ou .txt" onClose={onClose}>
      {open ? <ImportForm onClose={onClose} onImported={onImported} /> : null}
    </ModalDialog>
  );
}
