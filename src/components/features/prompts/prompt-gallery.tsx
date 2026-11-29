"use client";

import { useRef, useState, useTransition } from "react";
import { Plus, RotateCcw } from "lucide-react";
import {
  createPromptAction,
  deletePromptAction,
  favoritePromptAction,
  registerPromptUseAction,
  restoreDefaultPromptsAction,
  updatePromptAction,
} from "@/actions/prompt-actions";
import { PromptCard } from "@/components/features/prompts/prompt-card";
import {
  ManualCopyDialog,
  PromptVariablesDialog,
  type VariablesRequest,
} from "@/components/features/prompts/prompt-copy-dialogs";
import { PromptFormDialog } from "@/components/features/prompts/prompt-form-dialog";
import { PromptImportDialog } from "@/components/features/prompts/prompt-import-dialog";
import { PromptToolbar } from "@/components/features/prompts/prompt-toolbar";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import type { Prompt, PromptFields, PromptFilter } from "@/domain/prompt";
import { copyToClipboard } from "@/lib/clipboard";
import { filterPrompts } from "@/services/prompt-gallery";
import { extractPromptVariables } from "@/services/prompt-variables";

type Editing = { mode: "create" } | { mode: "edit"; prompt: Prompt } | null;

const COPIED_FEEDBACK_MS = 2000;
const EMPTY_FILTER: PromptFilter = { search: "", category: null, favoritesOnly: false };

function restoreMessage(added: string[]): string {
  return added.length === 0 ? "Os prompts padrão já estão na galeria." : "Adicionados: " + added.join(", ") + ".";
}

function EmptyGallery({ onRestore, onCreate, restoring }: { onRestore: () => void; onCreate: () => void; restoring: boolean }) {
  return (
    <GlassCard>
      <div className="space-y-4 text-center">
        <p className="text-ink-soft">Nenhum prompt guardado ainda. Comece pelos prompts do curso ou crie o seu.</p>
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Button icon={RotateCcw} loading={restoring} onClick={onRestore}>Restaurar prompts padrão do curso</Button>
          <Button variant="secondary" icon={Plus} onClick={onCreate}>Novo prompt</Button>
        </div>
      </div>
    </GlassCard>
  );
}

export function PromptGallery({ prompts }: { prompts: Prompt[] }) {
  const [filter, setFilter] = useState<PromptFilter>(EMPTY_FILTER);
  const [editing, setEditing] = useState<Editing>(null);
  const [importing, setImporting] = useState(false);
  const [variablesRequest, setVariablesRequest] = useState<(VariablesRequest & { promptId: string }) | null>(null);
  const [manualText, setManualText] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [restoring, startRestore] = useTransition();
  const [, startTransition] = useTransition();
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visible = filterPrompts(prompts, filter);

  function report(result: { ok: true } | { ok: false; error: string }) {
    if (!result.ok) setMessage({ ok: false, text: result.error });
  }

  async function copyText(promptId: string, text: string) {
    setVariablesRequest(null);
    if (!(await copyToClipboard(text))) {
      setManualText(text);
      return;
    }
    setCopiedId(promptId);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopiedId(null), COPIED_FEEDBACK_MS);
    startTransition(async () => report(await registerPromptUseAction({ promptId })));
  }

  function handleCopy(prompt: Prompt) {
    const variables = extractPromptVariables(prompt.content);
    if (variables.length === 0) void copyText(prompt.id, prompt.content);
    else setVariablesRequest({ promptId: prompt.id, title: prompt.title, content: prompt.content, variables });
  }

  function handleRestoreDefaults() {
    startRestore(async () => {
      const result = await restoreDefaultPromptsAction({});
      setMessage(result.ok ? { ok: true, text: restoreMessage(result.data.added) } : { ok: false, text: result.error });
    });
  }

  async function handleSubmit(fields: PromptFields): Promise<string | null> {
    if (!editing) return null;
    const result =
      editing.mode === "create"
        ? await createPromptAction(fields)
        : await updatePromptAction({ promptId: editing.prompt.id, fields });
    return result.ok ? null : result.error;
  }

  return (
    <div className="space-y-6">
      <PromptToolbar
        filter={filter}
        onFilterChange={setFilter}
        onCreate={() => setEditing({ mode: "create" })}
        onImport={() => setImporting(true)}
        onRestoreDefaults={handleRestoreDefaults}
        restoring={restoring}
      />
      {message ? (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sm font-semibold text-success" : "text-sm font-semibold text-danger"}>
          {message.text}
        </p>
      ) : null}
      {prompts.length === 0 ? (
        <EmptyGallery onRestore={handleRestoreDefaults} onCreate={() => setEditing({ mode: "create" })} restoring={restoring} />
      ) : visible.length === 0 ? (
        <p className="text-sm text-ink-soft">Nenhum prompt com esse filtro.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visible.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              copied={copiedId === prompt.id}
              onCopy={handleCopy}
              onEdit={(item) => setEditing({ mode: "edit", prompt: item })}
              onDelete={(item) => startTransition(async () => report(await deletePromptAction({ promptId: item.id })))}
              onToggleFavorite={(item) =>
                startTransition(async () => report(await favoritePromptAction({ promptId: item.id, favorite: !item.favorite })))
              }
            />
          ))}
        </ul>
      )}
      <PromptFormDialog
        heading={editing === null ? null : editing.mode === "create" ? "Novo prompt" : "Editar prompt"}
        initial={editing?.mode === "edit" ? editing.prompt : null}
        onClose={() => setEditing(null)}
        onSubmit={handleSubmit}
      />
      <PromptVariablesDialog
        request={variablesRequest}
        onClose={() => setVariablesRequest(null)}
        onCopy={(text) => variablesRequest && void copyText(variablesRequest.promptId, text)}
      />
      <ManualCopyDialog text={manualText} onClose={() => setManualText(null)} />
      <PromptImportDialog
        open={importing}
        onClose={() => setImporting(false)}
        onImported={(text) => setMessage({ ok: true, text })}
      />
    </div>
  );
}
