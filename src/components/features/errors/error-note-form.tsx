"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Save } from "lucide-react";
import { registerError } from "@/actions/error-note-actions";
import { registerErrorSchema } from "@/actions/error-note-schemas";
import { Button } from "@/components/ui/button";
import {
  ERROR_CATEGORIES,
  ERROR_CODE_MAX_LENGTH,
  ERROR_DESCRIPTION_MAX_LENGTH,
  ERROR_TITLE_MAX_LENGTH,
} from "@/domain/error-note";
import type { ErrorFormPrefill } from "@/use-cases/error-notes";

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";
const CODE_CLASS = FIELD_CLASS + " font-mono";
const LABEL_CLASS = "text-sm font-semibold text-ink ";

function textOrNull(data: FormData, name: string): string | null {
  const value = String(data.get(name) ?? "");
  return value.trim() === "" ? null : value;
}

function lessonFrom(data: FormData): number | null {
  const value = String(data.get("courseLesson") ?? "").trim();
  return value === "" ? null : Number(value);
}

function readInput(data: FormData, prefill: ErrorFormPrefill | null) {
  return {
    title: String(data.get("title") ?? ""),
    description: String(data.get("description") ?? ""),
    category: String(data.get("category") ?? ""),
    codeWrong: textOrNull(data, "codeWrong"),
    codeRight: textOrNull(data, "codeRight"),
    studyDayId: prefill?.studyDayId ?? null,
    courseLesson: lessonFrom(data),
  };
}

export function ErrorNoteForm({ prefill }: { prefill: ErrorFormPrefill | null }) {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = registerErrorSchema.safeParse(readInput(new FormData(form), prefill));
    if (!parsed.success) {
      setMessage({ ok: false, text: parsed.error.issues[0]?.message ?? "Revise os campos." });
      return;
    }
    startTransition(async () => {
      const result = await registerError(parsed.data);
      setMessage(result.ok ? { ok: true, text: "Erro registrado." } : { ok: false, text: result.error });
      if (result.ok) form.reset();
    });
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Registrar erro" className="space-y-4">
      {prefill ? (
        <p className="text-sm text-ink-soft">
          Ligado ao <strong className="text-ink">dia {prefill.dayNumber}</strong>.
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>O que deu errado</span>
          <input name="title" required maxLength={ERROR_TITLE_MAX_LENGTH} placeholder="ex.: Esqueci o return na arrow" className={FIELD_CLASS} />
        </label>
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Categoria</span>
          <select name="category" defaultValue="SINTAXE" className={FIELD_CLASS}>
            {ERROR_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Aula</span>
          <input
            name="courseLesson"
            type="number"
            min={1}
            step={1}
            defaultValue={prefill?.courseLesson ?? ""}
            className={FIELD_CLASS + " sm:w-24"}
          />
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Por que errou e como corrigir</span>
        <textarea name="description" required rows={3} maxLength={ERROR_DESCRIPTION_MAX_LENGTH} className={FIELD_CLASS} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Código errado (opcional)</span>
          <textarea name="codeWrong" rows={4} maxLength={ERROR_CODE_MAX_LENGTH} spellCheck={false} className={CODE_CLASS} />
        </label>
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Código certo (opcional)</span>
          <textarea name="codeRight" rows={4} maxLength={ERROR_CODE_MAX_LENGTH} spellCheck={false} className={CODE_CLASS} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" icon={Save} size="md" loading={isPending}>
          Registrar erro
        </Button>
        {message ? (
          <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sm font-semibold text-success" : "text-sm font-semibold text-danger"}>
            {message.text}
          </p>
        ) : null}
      </div>
    </form>
  );
}
