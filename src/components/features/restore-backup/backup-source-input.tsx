"use client";

import { useState, type ChangeEvent } from "react";
import { ClipboardPaste, FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BackupSourceInputProps {
  onContent: (content: string) => void;
}

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";

export function BackupSourceInput({ onContent }: BackupSourceInputProps) {
  const [pasted, setPasted] = useState("");

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onContent(await file.text());
  }

  return (
    <div className="space-y-3">
      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <FileJson aria-hidden className="size-4 text-accent-ink" />
          Arquivo de backup (.json)
        </span>
        <input
          type="file"
          accept="application/json,.json"
          onChange={handleFile}
          className="block w-full text-sm text-ink-soft file:mr-3 file:rounded-md file:border file:border-line file:bg-surface-2 file:px-3 file:py-2 file:font-semibold file:text-ink"
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">Ou cole o conteúdo do arquivo</span>
        <textarea
          rows={4}
          value={pasted}
          onChange={(event) => setPasted(event.target.value)}
          placeholder='{"version": 3, ...}'
          className={FIELD_CLASS + " font-mono"}
        />
      </label>
      <Button variant="secondary" size="md" icon={ClipboardPaste} disabled={pasted.trim() === ""} onClick={() => onContent(pasted)}>
        Validar conteúdo colado
      </Button>
    </div>
  );
}
