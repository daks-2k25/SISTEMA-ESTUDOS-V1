"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DatabaseBackup, RotateCcw, Upload, X } from "lucide-react";
import { restoreBackupAction } from "@/actions/backup-actions";
import { BackupPreviewList } from "@/components/features/restore-backup/backup-preview-list";
import { BackupSourceInput } from "@/components/features/restore-backup/backup-source-input";
import { ConfirmationField, SafetyBackupStep } from "@/components/features/restore-backup/restore-confirm-step";
import { Button } from "@/components/ui/button";
import { RESTORE_CONFIRMATION_WORD, type BackupPreview } from "@/domain/backup";
import { useSafetyBackup } from "@/lib/use-safety-backup";
import { parseBackup, previewBackup } from "@/services/backup-format";

type ParsedSelection = { content: string; preview: BackupPreview } | { error: string };
type Selection = ParsedSelection | null;

function selectionFrom(content: string): ParsedSelection {
  const parsed = parseBackup(content);
  return parsed.ok ? { content, preview: previewBackup(parsed.backup) } : { error: parsed.error };
}

function useModal(isOpen: boolean) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) dialog.showModal();
    if (!isOpen && dialog?.open) dialog.close();
  }, [isOpen]);
  return dialogRef;
}

export function RestoreBackupDialog() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [selection, setSelection] = useState<Selection>(null);
  const [downloaded, setDownloaded] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [outcome, setOutcome] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const safety = useSafetyBackup();
  const dialogRef = useModal(isOpen);

  const preview = selection && "preview" in selection ? selection : null;
  const canRestore =
    preview !== null && safety.backup.status === "ready" && downloaded && confirmation === RESTORE_CONFIRMATION_WORD;

  function reset() {
    setSelection(null);
    setDownloaded(false);
    setConfirmation("");
    setOutcome(null);
    safety.release();
  }

  function close() {
    reset();
    setIsOpen(false);
  }

  function handleContent(content: string) {
    const next = selectionFrom(content);
    setSelection(next);
    setDownloaded(false);
    setOutcome(null);
    if ("preview" in next) void safety.generate();
  }

  function handleRestore() {
    if (!preview) return;
    startTransition(async () => {
      const result = await restoreBackupAction({ content: preview.content, confirmation });
      if (!result.ok) {
        setOutcome({ ok: false, message: result.error + " Nada foi alterado." });
        return;
      }
      setOutcome({ ok: true, message: "Backup restaurado: " + result.data.studyDays + " dias e " + result.data.flashcards + " flashcards." });
      setConfirmation("");
      router.refresh();
    });
  }

  return (
    <>
      <Button variant="secondary" size="md" icon={Upload} onClick={() => setIsOpen(true)}>
        Restaurar backup
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby="titulo-restaurar-backup"
        onClose={close}
        className="m-auto w-[min(94vw,40rem)] rounded-md border border-line bg-surface p-0 text-ink backdrop:bg-black/60"
      >
        {isOpen ? (
          <div className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="titulo-restaurar-backup" className="flex items-center gap-2 text-xl font-extrabold">
                <DatabaseBackup aria-hidden className="size-6 text-accent-ink" />
                Restaurar backup
              </h2>
              <button type="button" onClick={close} aria-label="Fechar" className="rounded-sm p-2 text-ink-soft hover:bg-surface-2">
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <p className="text-sm text-ink-soft">
              A restauração substitui os dados atuais pelos do arquivo. Nada muda até você confirmar.
            </p>

            {preview ? (
              <>
                <BackupPreviewList preview={preview.preview} />
                <SafetyBackupStep
                  backup={safety.backup}
                  downloaded={downloaded}
                  onDownloaded={() => setDownloaded(true)}
                  onRetry={() => void safety.generate()}
                />
                <ConfirmationField value={confirmation} onChange={setConfirmation} />
              </>
            ) : (
              <BackupSourceInput onContent={handleContent} />
            )}

            {selection && "error" in selection ? (
              <p role="alert" className="text-sm font-semibold text-danger">{selection.error}</p>
            ) : null}
            {outcome ? (
              <p role={outcome.ok ? "status" : "alert"} className={outcome.ok ? "text-sm font-semibold text-success" : "text-sm font-semibold text-danger"}>
                {outcome.message}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {preview ? <Button variant="ghost" size="md" icon={RotateCcw} onClick={reset}>Escolher outro arquivo</Button> : null}
              <Button variant="danger" size="md" icon={Upload} disabled={!canRestore} loading={isPending} onClick={handleRestore}>
                Restaurar
              </Button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
