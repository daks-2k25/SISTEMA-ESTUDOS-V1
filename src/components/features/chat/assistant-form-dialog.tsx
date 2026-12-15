"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Save } from "lucide-react";
import { assistantFieldsSchema } from "@/actions/chat-schemas";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import {
  ASSISTANT_DESCRIPTION_MAX_LENGTH,
  ASSISTANT_HISTORY_DEFAULT,
  ASSISTANT_HISTORY_MAX,
  ASSISTANT_HISTORY_MIN,
  ASSISTANT_INSTRUCTION_MAX_LENGTH,
  ASSISTANT_NAME_MAX_LENGTH,
  type ChatAssistantFields,
} from "@/domain/chat";
import { cn } from "@/lib/cn";

export interface GalleryPromptOption {
  id: string;
  title: string;
  content: string;
}

interface AssistantFormDialogProps {
  heading: string | null;
  initial: ChatAssistantFields | null;
  prompts: GalleryPromptOption[];
  onClose: () => void;
  onSubmit: (fields: ChatAssistantFields) => Promise<string | null>;
}

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";
const LABEL_CLASS = "text-sm font-semibold text-ink";

function readInput(data: FormData) {
  return {
    name: String(data.get("name") ?? ""),
    description: String(data.get("description") ?? ""),
    instruction: String(data.get("instruction") ?? ""),
    useDayContext: data.get("useDayContext") === "on",
    attachCourseSummary: data.get("attachCourseSummary") === "on",
    quizGenerator: data.get("quizGenerator") === "on",
    historyLimit: Number(data.get("historyLimit") ?? ASSISTANT_HISTORY_DEFAULT),
  };
}

function Checkbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4" />
      {label}
    </label>
  );
}

function AssistantForm({ initial, prompts, onClose, onSubmit }: Omit<AssistantFormDialogProps, "heading">) {
  const [instruction, setInstruction] = useState(initial?.instruction ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const tooLong = instruction.length > ASSISTANT_INSTRUCTION_MAX_LENGTH;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = assistantFieldsSchema.safeParse(readInput(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revise os campos.");
      return;
    }
    startTransition(async () => {
      const failure = await onSubmit(parsed.data);
      setError(failure);
      if (!failure) onClose();
    });
  }

  function importPrompt(promptId: string) {
    const prompt = prompts.find((item) => item.id === promptId);
    if (prompt) setInstruction(prompt.content);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Nome</span>
        <input name="name" required maxLength={ASSISTANT_NAME_MAX_LENGTH} defaultValue={initial?.name ?? ""} className={FIELD_CLASS} />
      </label>
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Descrição curta (opcional)</span>
        <input name="description" maxLength={ASSISTANT_DESCRIPTION_MAX_LENGTH} defaultValue={initial?.description ?? ""} className={FIELD_CLASS} />
      </label>
      {prompts.length > 0 ? (
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Usar um prompt da galeria</span>
          <select value="" onChange={(event) => importPrompt(event.target.value)} className={FIELD_CLASS}>
            <option value="">Escolher para copiar na instrução...</option>
            {prompts.map((prompt) => (
              <option key={prompt.id} value={prompt.id}>{prompt.title}</option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="block space-y-1.5">
        <span className="flex items-center justify-between gap-2">
          <span className={LABEL_CLASS}>Instrução</span>
          <span aria-live="polite" className={cn("font-mono text-xs", tooLong ? "font-bold text-danger" : "text-ink-faint")}>
            {instruction.length.toLocaleString("pt-BR")} / {ASSISTANT_INSTRUCTION_MAX_LENGTH.toLocaleString("pt-BR")}
          </span>
        </span>
        <textarea
          name="instruction"
          required
          rows={12}
          spellCheck={false}
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          className={FIELD_CLASS + " font-mono"}
        />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <Checkbox name="useDayContext" label="Usar contexto do dia" defaultChecked={initial?.useDayContext ?? false} />
        <Checkbox name="attachCourseSummary" label="Anexar resumo do curso" defaultChecked={initial?.attachCourseSummary ?? false} />
        <Checkbox name="quizGenerator" label="Modo gerador de quiz" defaultChecked={initial?.quizGenerator ?? false} />
      </div>
      <label className="block space-y-1.5 sm:max-w-xs">
        <span className={LABEL_CLASS}>Mensagens de histórico ({ASSISTANT_HISTORY_MIN} a {ASSISTANT_HISTORY_MAX})</span>
        <input
          type="number"
          name="historyLimit"
          min={ASSISTANT_HISTORY_MIN}
          max={ASSISTANT_HISTORY_MAX}
          defaultValue={initial?.historyLimit ?? ASSISTANT_HISTORY_DEFAULT}
          className={FIELD_CLASS}
        />
      </label>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
        <Button type="submit" size="md" icon={Save} loading={isPending}>Salvar assistente</Button>
      </div>
    </form>
  );
}

export function AssistantFormDialog({ heading, initial, prompts, onClose, onSubmit }: AssistantFormDialogProps) {
  return (
    <ModalDialog open={heading !== null} title={heading ?? ""} onClose={onClose} className="w-[min(94vw,48rem)]">
      <AssistantForm key={heading + (initial?.name ?? "")} initial={initial} prompts={prompts} onClose={onClose} onSubmit={onSubmit} />
    </ModalDialog>
  );
}
