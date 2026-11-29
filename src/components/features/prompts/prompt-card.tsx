"use client";

import { useState } from "react";
import { Check, Copy, Pencil, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { promptCategoryLabel, type Prompt } from "@/domain/prompt";
import { cn } from "@/lib/cn";
import { previewLines } from "@/services/prompt-gallery";

interface PromptCardProps {
  prompt: Prompt;
  copied: boolean;
  onCopy: (prompt: Prompt) => void;
  onEdit: (prompt: Prompt) => void;
  onDelete: (prompt: Prompt) => void;
  onToggleFavorite: (prompt: Prompt) => void;
}

const ICON_BUTTON =
  "inline-flex size-10 items-center justify-center rounded-md text-ink-soft transition hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent";

function DeleteConfirmation({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm">
      <span className="font-semibold text-danger">Excluir este prompt?</span>
      <span className="flex gap-2">
        <Button variant="danger" size="md" onClick={onConfirm}>Excluir</Button>
        <Button variant="ghost" size="md" onClick={onCancel}>Cancelar</Button>
      </span>
    </div>
  );
}

export function PromptCard({ prompt, copied, onCopy, onEdit, onDelete, onToggleFavorite }: PromptCardProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="hud-corners flex flex-col gap-3 rounded-md border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1.5">
          <Badge tone="tag">{promptCategoryLabel(prompt.category)}</Badge>
          <h2 className="text-lg font-bold break-words text-ink">{prompt.title}</h2>
        </div>
        <div className="flex shrink-0">
          <button
            type="button"
            aria-pressed={prompt.favorite}
            aria-label={(prompt.favorite ? "Tirar dos favoritos: " : "Favoritar: ") + prompt.title}
            onClick={() => onToggleFavorite(prompt)}
            className={ICON_BUTTON}
          >
            <Star aria-hidden className={cn("size-5", prompt.favorite && "fill-warning text-warning")} />
          </button>
          <button type="button" aria-label={"Editar " + prompt.title} onClick={() => onEdit(prompt)} className={ICON_BUTTON}>
            <Pencil aria-hidden className="size-5" />
          </button>
          <button type="button" aria-label={"Excluir " + prompt.title} onClick={() => setConfirming(true)} className={ICON_BUTTON}>
            <Trash2 aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      {prompt.description ? <p className="text-sm text-ink-soft">{prompt.description}</p> : null}
      <pre className="line-clamp-2 rounded-md border border-line bg-code px-3 py-2 font-mono text-xs whitespace-pre-wrap text-ink-soft">
        {previewLines(prompt.content)}
      </pre>
      {confirming ? <DeleteConfirmation onConfirm={() => onDelete(prompt)} onCancel={() => setConfirming(false)} /> : null}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs text-ink-faint">
          Usado {prompt.uses} {prompt.uses === 1 ? "vez" : "vezes"}
        </span>
        <Button icon={copied ? Check : Copy} onClick={() => onCopy(prompt)} aria-describedby={"copiado-" + prompt.id}>
          {copied ? "Copiado!" : "Copiar prompt"}
        </Button>
      </div>
      <span id={"copiado-" + prompt.id} role="status" aria-live="polite" className="sr-only">
        {copied ? "Prompt copiado para a área de transferência." : ""}
      </span>
    </li>
  );
}
