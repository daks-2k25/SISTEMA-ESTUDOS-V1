"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { BookX, ClipboardCheck, ListChecks, Save } from "lucide-react";
import { saveReflection } from "@/actions/study-day-actions";
import { Button } from "@/components/ui/button";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/cn";
import type { ScoreFeedback, ScoreStatus } from "@/services/quiz";

interface ReflectionCardProps {
  studyDayId: string;
  initialQuizScore: number | null;
  initialDifficulties: string;
  feedback: ScoreFeedback;
  quizHref: string | null;
  dayNumber: number;
}

const FIELD_CLASS =
  "w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink placeholder:text-ink-faint";

const STATUS_CLASS: Record<ScoreStatus, string> = {
  "sem-nota": "text-ink-soft",
  abaixo: "text-warning",
  atingido: "text-success",
};

function statusLabel(feedback: ScoreFeedback): string {
  if (feedback.status === "sem-nota") return "Sem nota registrada";
  if (feedback.isEvaluation) return feedback.status === "atingido" ? "Aprovado" : "Reprovado";
  return feedback.status === "atingido" ? "Meta atingida" : "Abaixo da meta";
}

function targetLabel(feedback: ScoreFeedback): string {
  return feedback.isEvaluation
    ? "Nota mínima para aprovação: " + feedback.target
    : "Meta do quiz: " + feedback.target + "%";
}

function parseScore(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? "").trim();
  return text === "" ? null : Number(text);
}

export function ReflectionCard({
  studyDayId,
  initialQuizScore,
  initialDifficulties,
  feedback,
  quizHref,
  dayNumber,
}: ReflectionCardProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await saveReflection({
        studyDayId,
        quizScore: parseScore(data.get("quizScore")),
        difficulties: String(data.get("difficulties") ?? ""),
      });
      setMessage(result.ok ? "Registro salvo." : result.error);
    });
  }

  return (
    <GlassCard ariaLabel="Quiz e dificuldades">
      <CardTitle
        icon={<ClipboardCheck aria-hidden className="size-5 text-accent-ink" />}
        action={
          quizHref ? (
            <Link
              href={quizHref}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-accent px-3 text-sm font-semibold text-on-accent transition hover:brightness-110"
            >
              <ListChecks aria-hidden className="size-4" />
              Fazer quiz
            </Link>
          ) : null
        }
      >
        Quiz e dificuldades
      </CardTitle>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <label htmlFor="nota-quiz" className="text-sm font-semibold text-ink">
              Nota do quiz (0 a 100)
            </label>
            <input
              id="nota-quiz"
              name="quizScore"
              type="number"
              inputMode="numeric"
              min={0}
              max={100}
              step={1}
              defaultValue={initialQuizScore ?? ""}
              className={cn(FIELD_CLASS, "w-32")}
            />
          </div>
          <div className="pb-1 text-sm">
            <p className="text-ink-faint">{targetLabel(feedback)}</p>
            <p className={cn("font-semibold", STATUS_CLASS[feedback.status])}>{statusLabel(feedback)}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="dificuldades" className="text-sm font-semibold text-ink">
            Dificuldades
          </label>
          <textarea
            id="dificuldades"
            name="difficulties"
            rows={3}
            maxLength={2000}
            defaultValue={initialDifficulties}
            placeholder="O que ficou difícil? O que precisa revisar?"
            className={FIELD_CLASS}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" icon={Save} size="md" loading={isPending}>
            Salvar registro
          </Button>
          <Link
            href={"/erros?dia=" + dayNumber + "#registrar"}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-line bg-surface-2 px-4 text-sm font-semibold text-ink transition hover:border-ink/40"
          >
            <BookX aria-hidden className="size-4" />
            Registrar erro
          </Link>
          {message ? (
            <p role="status" className="text-sm font-semibold text-ink">
              {message}
            </p>
          ) : null}
        </div>
      </form>
    </GlassCard>
  );
}
