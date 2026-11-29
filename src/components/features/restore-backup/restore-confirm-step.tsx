"use client";

import { Download, Loader2, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { RESTORE_CONFIRMATION_WORD } from "@/domain/backup";
import type { SafetyBackup } from "@/lib/use-safety-backup";

interface SafetyBackupStepProps {
  backup: SafetyBackup;
  downloaded: boolean;
  onDownloaded: () => void;
  onRetry: () => void;
}

export function SafetyBackupStep({ backup, downloaded, onDownloaded, onRetry }: SafetyBackupStepProps) {
  return (
    <div className="space-y-2 rounded-md border border-warning/40 bg-warning/10 p-4 text-sm">
      <p className="flex items-center gap-1.5 font-semibold text-ink">
        <ShieldCheck aria-hidden className="size-4 text-warning" />
        Antes de restaurar, baixe o backup do estado atual.
      </p>
      {backup.status === "loading" ? (
        <p className="flex items-center gap-1.5 text-ink-soft">
          <Loader2 aria-hidden className="size-4 animate-spin" />
          Gerando backup do estado atual…
        </p>
      ) : null}
      {backup.status === "ready" ? (
        <a
          href={backup.url}
          download={backup.fileName}
          onClick={onDownloaded}
          className={buttonStyles({ variant: "secondary", size: "md" })}
        >
          <Download aria-hidden className="size-5" />
          {downloaded ? "Baixado: " + backup.fileName : "Baixar backup atual"}
        </a>
      ) : null}
      {backup.status === "error" ? (
        <div className="space-y-2">
          <p role="alert" className="font-semibold text-danger">{backup.message}</p>
          <Button variant="secondary" size="md" icon={RotateCcw} onClick={onRetry}>Tentar de novo</Button>
        </div>
      ) : null}
    </div>
  );
}

interface ConfirmationFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function ConfirmationField({ value, onChange }: ConfirmationFieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">
        Digite <strong className="font-mono">{RESTORE_CONFIRMATION_WORD}</strong> para confirmar
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        spellCheck={false}
        className="w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 font-mono text-sm text-ink"
      />
    </label>
  );
}
