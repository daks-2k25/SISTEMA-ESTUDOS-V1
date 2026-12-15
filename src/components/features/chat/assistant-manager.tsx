"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  createAssistantAction,
  deleteAssistantAction,
  duplicateAssistantAction,
  restoreDefaultAssistantsAction,
  updateAssistantAction,
} from "@/actions/chat-actions";
import { AssistantFormDialog, type GalleryPromptOption } from "@/components/features/chat/assistant-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { GlassCard } from "@/components/ui/glass-card";
import { ModalDialog } from "@/components/ui/modal-dialog";
import type { ChatAssistant, ChatAssistantFields } from "@/domain/chat";

interface AssistantManagerProps {
  assistants: ChatAssistant[];
  prompts: GalleryPromptOption[];
}

type Editing = { mode: "create" } | { mode: "edit"; assistant: ChatAssistant } | null;

function restoreMessage(added: string[]): string {
  return added.length === 0 ? "Os assistentes padrão já existem." : "Adicionados: " + added.join(", ") + ".";
}

function toFields(assistant: ChatAssistant): ChatAssistantFields {
  const { name, description, instruction, useDayContext, attachCourseSummary, historyLimit, quizGenerator } = assistant;
  return { name, description, instruction, useDayContext, attachCourseSummary, historyLimit, quizGenerator };
}

function AssistantRow({ assistant, onEdit, onDuplicate, onDelete }: {
  assistant: ChatAssistant;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="space-y-3 rounded-md border border-line bg-surface-2 p-4">
      <div className="space-y-1">
        <h2 className="text-base font-extrabold text-ink">{assistant.name}</h2>
        {assistant.description ? <p className="text-sm text-ink-soft">{assistant.description}</p> : null}
        <div className="flex flex-wrap gap-2 pt-1">
          {assistant.useDayContext ? <Badge tone="neutral">Contexto do dia</Badge> : null}
          {assistant.attachCourseSummary ? <Badge tone="neutral">Resumo do curso</Badge> : null}
          {assistant.quizGenerator ? <Badge tone="neutral">Gerador de quiz</Badge> : null}
          <Badge tone="neutral">Histórico: {assistant.historyLimit}</Badge>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="md" icon={Pencil} onClick={onEdit}>Editar</Button>
        <Button variant="secondary" size="md" icon={Copy} onClick={onDuplicate}>Duplicar</Button>
        <Button variant="danger" size="md" icon={Trash2} onClick={onDelete}>Excluir</Button>
      </div>
    </li>
  );
}

export function AssistantManager({ assistants, prompts }: AssistantManagerProps) {
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<ChatAssistant | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  async function submit(fields: ChatAssistantFields): Promise<string | null> {
    const result =
      editing?.mode === "edit"
        ? await updateAssistantAction({ assistantId: editing.assistant.id, fields })
        : await createAssistantAction(fields);
    return result.ok ? null : result.error;
  }

  function duplicate(assistantId: string) {
    startTransition(async () => {
      const result = await duplicateAssistantAction({ assistantId });
      setMessage({ ok: result.ok, text: result.ok ? "Assistente duplicado." : result.error });
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    const assistantId = deleting.id;
    startTransition(async () => {
      const result = await deleteAssistantAction({ assistantId });
      setMessage({ ok: result.ok, text: result.ok ? "Assistente excluído. As conversas foram mantidas." : result.error });
      setDeleting(null);
    });
  }

  function restoreDefaults() {
    startTransition(async () => {
      const result = await restoreDefaultAssistantsAction({});
      setMessage({ ok: result.ok, text: result.ok ? restoreMessage(result.data.added) : result.error });
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Link href="/chat" className={buttonStyles({ variant: "secondary", size: "md" })}>
          <ArrowLeft aria-hidden className="size-5" />
          Voltar ao chat
        </Link>
        <Button size="md" icon={Plus} onClick={() => setEditing({ mode: "create" })}>Novo assistente</Button>
        <Button variant="secondary" size="md" icon={RotateCcw} loading={isPending} onClick={restoreDefaults}>
          Restaurar assistentes padrão
        </Button>
      </div>
      {message ? (
        <p role="status" className={message.ok ? "text-sm font-semibold text-ink" : "text-sm font-semibold text-danger"}>{message.text}</p>
      ) : null}
      {assistants.length === 0 ? (
        <GlassCard><p className="text-center text-ink-soft">Nenhum assistente. Crie o seu ou restaure os padrão.</p></GlassCard>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {assistants.map((assistant) => (
            <AssistantRow
              key={assistant.id}
              assistant={assistant}
              onEdit={() => setEditing({ mode: "edit", assistant })}
              onDuplicate={() => duplicate(assistant.id)}
              onDelete={() => setDeleting(assistant)}
            />
          ))}
        </ul>
      )}
      <AssistantFormDialog
        heading={editing ? (editing.mode === "edit" ? "Editar assistente" : "Novo assistente") : null}
        initial={editing?.mode === "edit" ? toFields(editing.assistant) : null}
        prompts={prompts}
        onClose={() => setEditing(null)}
        onSubmit={submit}
      />
      <ModalDialog open={deleting !== null} title="Excluir assistente" onClose={() => setDeleting(null)}>
        <div className="space-y-4">
          <p className="text-sm text-ink-soft">
            Excluir &quot;{deleting?.name}&quot;? As conversas já salvas continuam, com o selo &quot;assistente removido&quot;.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" size="md" onClick={() => setDeleting(null)}>Cancelar</Button>
            <Button variant="danger" size="md" icon={Trash2} loading={isPending} onClick={confirmDelete}>Excluir</Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
