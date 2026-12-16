"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { Save, Trash2, X } from "lucide-react";
import { createColumn, deleteColumn, renameColumn } from "@/actions/kanban-actions";
import { Button } from "@/components/ui/button";
import { COLUMN_LABEL_MAX_LENGTH, type KanbanColumnOption } from "@/domain/kanban";

export type ColumnEditing = { mode: "create" } | { mode: "edit"; column: KanbanColumnOption } | null;

function ColumnForm({ editing, onClose }: { editing: NonNullable<ColumnEditing>; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    startTransition(async () => {
      const result = await action();
      if (result.ok) onClose();
      else setError(result.error);
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = String(new FormData(event.currentTarget).get("label") ?? "");
    run(() => (editing.mode === "create" ? createColumn({ label }) : renameColumn({ columnId: editing.column.id, label })));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="titulo-aba-kanban" className="text-xl font-extrabold">
          {editing.mode === "create" ? "Nova coluna" : "Editar coluna"}
        </h2>
        <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-sm p-2 text-ink-soft hover:bg-surface-2">
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">Nome da coluna</span>
        <input
          name="label"
          required
          autoFocus
          maxLength={COLUMN_LABEL_MAX_LENGTH}
          placeholder="ex.: Integrações a fazer"
          defaultValue={editing.mode === "edit" ? editing.column.label : ""}
          className="w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint"
        />
      </label>

      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}

      {confirmingDelete && editing.mode === "edit" ? (
        <div className="space-y-3 rounded-md border border-danger/40 p-3">
          <p className="text-sm text-ink">
            Excluir a coluna &quot;{editing.column.label}&quot;? Os cards dela não são apagados: vão para &quot;Para estudar&quot;.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmingDelete(false)}>Manter</Button>
            <Button icon={Trash2} loading={isPending} onClick={() => run(() => deleteColumn({ columnId: editing.column.id }))}>
              Excluir coluna
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {editing.mode === "edit" ? (
            <Button variant="secondary" icon={Trash2} onClick={() => setConfirmingDelete(true)}>Excluir</Button>
          ) : null}
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" icon={Save} loading={isPending}>
            {editing.mode === "create" ? "Criar coluna" : "Salvar"}
          </Button>
        </div>
      )}
    </form>
  );
}

export function KanbanColumnDialog({ editing, onClose }: { editing: ColumnEditing; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = editing !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) dialog.showModal();
    if (!isOpen && dialog?.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titulo-aba-kanban"
      onClose={onClose}
      className="m-auto w-[min(92vw,28rem)] rounded-md border border-line bg-surface p-0 text-ink backdrop:bg-black/60"
    >
      {editing ? <ColumnForm editing={editing} onClose={onClose} /> : null}
    </dialog>
  );
}
