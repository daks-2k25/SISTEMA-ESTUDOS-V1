"use client";

import { useState, type FormEvent } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { fillPromptVariables, type PromptVariableValues } from "@/services/prompt-variables";

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 font-mono text-sm text-ink";

export interface VariablesRequest {
  title: string;
  content: string;
  variables: string[];
}

interface VariablesDialogProps {
  request: VariablesRequest | null;
  onClose: () => void;
  onCopy: (text: string) => void;
}

function VariablesForm({ request, onClose, onCopy }: { request: VariablesRequest; onClose: () => void; onCopy: (text: string) => void }) {
  const [values, setValues] = useState<PromptVariableValues>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onCopy(fillPromptVariables(request.content, values));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-ink-soft">Preencha os campos. O que ficar vazio continua como marcador no texto.</p>
      {request.variables.map((name, index) => (
        <label key={name} className="block space-y-1.5">
          <span className="font-mono text-sm font-semibold text-ink">{"{{" + name + "}}"}</span>
          <textarea
            rows={3}
            autoFocus={index === 0}
            value={values[name] ?? ""}
            onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
            className={FIELD_CLASS}
          />
        </label>
      ))}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" size="md" onClick={onClose}>Cancelar</Button>
        <Button variant="secondary" size="md" onClick={() => onCopy(request.content)}>Copiar sem preencher</Button>
        <Button type="submit" size="md" icon={Copy}>Copiar texto final</Button>
      </div>
    </form>
  );
}

export function PromptVariablesDialog({ request, onClose, onCopy }: VariablesDialogProps) {
  return (
    <ModalDialog open={request !== null} title={request ? "Preencher: " + request.title : ""} onClose={onClose}>
      {request ? <VariablesForm key={request.title} request={request} onClose={onClose} onCopy={onCopy} /> : null}
    </ModalDialog>
  );
}

interface ManualCopyDialogProps {
  text: string | null;
  onClose: () => void;
}

function selectAll(element: HTMLTextAreaElement | null) {
  if (!element) return;
  element.focus();
  element.select();
}

export function ManualCopyDialog({ text, onClose }: ManualCopyDialogProps) {
  return (
    <ModalDialog open={text !== null} title="Copie manualmente" onClose={onClose}>
      <p role="alert" className="text-sm text-ink-soft">
        Não foi possível copiar automaticamente. O texto já está selecionado: use Ctrl+C (ou toque e segure para copiar).
      </p>
      <label className="block space-y-1.5">
        <span className="sr-only">Texto do prompt</span>
        <textarea ref={selectAll} readOnly rows={12} value={text ?? ""} className={FIELD_CLASS} />
      </label>
      <div className="flex justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Fechar</Button>
      </div>
    </ModalDialog>
  );
}
