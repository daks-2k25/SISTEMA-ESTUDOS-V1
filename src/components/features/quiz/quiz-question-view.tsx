"use client";

import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QUESTION_KIND_LABELS, type QuizQuestion } from "@/domain/quiz";
import { cn } from "@/lib/cn";
import { isCorrectAnswer } from "@/services/quiz-session";

interface QuizQuestionViewProps {
  question: QuizQuestion;
  selectedOptionId: string | null;
  showHint: boolean;
  onSelect: (optionId: string) => void;
  onShowHint: () => void;
}

function optionClass(question: QuizQuestion, optionId: string, selectedOptionId: string | null): string {
  if (selectedOptionId === null) return "border-line bg-surface-2 hover:border-accent hover:bg-surface";
  if (isCorrectAnswer(question, optionId)) return "border-success bg-success/15";
  if (optionId === selectedOptionId) return "border-danger bg-danger/10";
  return "border-line bg-surface-2 opacity-60";
}

function Feedback({ question, selectedOptionId }: { question: QuizQuestion; selectedOptionId: string }) {
  const correct = isCorrectAnswer(question, selectedOptionId);
  const Icon = correct ? CheckCircle2 : XCircle;
  return (
    <div
      role="status"
      className={cn(
        "space-y-1 rounded-md border p-4 text-sm",
        correct ? "border-success/40 bg-success/10" : "border-danger/40 bg-danger/10",
      )}
    >
      <p className={cn("flex items-center gap-1.5 font-bold", correct ? "text-success" : "text-danger")}>
        <Icon aria-hidden className="size-4" />
        {correct ? "Resposta certa!" : "Não foi dessa vez."}
      </p>
      <p className="text-ink">{question.explanation}</p>
    </div>
  );
}

export function QuizQuestionView({ question, selectedOptionId, showHint, onSelect, onShowHint }: QuizQuestionViewProps) {
  const answered = selectedOptionId !== null;

  return (
    <div className="space-y-4">
      {question.kind !== "multipla" ? (
        <p className="font-mono text-xs font-bold tracking-wider text-ink-soft uppercase">{QUESTION_KIND_LABELS[question.kind]}</p>
      ) : null}
      <p className="text-lg font-semibold whitespace-pre-line text-ink">{question.prompt}</p>
      {question.code ? (
        <pre tabIndex={0} className="overflow-x-auto rounded-md border border-line bg-code p-4 text-sm text-ink">
          <code>{question.code}</code>
        </pre>
      ) : null}
      <ol className="space-y-2">
        {question.options.map((option, index) => (
          <li key={option.id}>
            <button
              type="button"
              disabled={answered}
              onClick={() => onSelect(option.id)}
              className={cn(
                "flex min-h-14 w-full items-center gap-3 rounded-md border-2 px-4 py-3 text-left text-ink transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default",
                optionClass(question, option.id, selectedOptionId),
              )}
            >
              <kbd className="inline-flex size-7 shrink-0 items-center justify-center rounded-sm border border-line bg-surface font-mono text-xs font-bold">
                {index + 1}
              </kbd>
              <span className="whitespace-pre-line">{option.text}</span>
            </button>
          </li>
        ))}
      </ol>
      {question.hint && !answered ? (
        showHint ? (
          <p className="flex items-start gap-1.5 rounded-md border border-highlight/40 bg-highlight/15 p-3 text-sm text-ink">
            <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
            {question.hint}
          </p>
        ) : (
          <Button variant="ghost" size="md" icon={Lightbulb} onClick={onShowHint}>
            Ver dica
          </Button>
        )
      ) : null}
      {selectedOptionId ? <Feedback question={question} selectedOptionId={selectedOptionId} /> : null}
    </div>
  );
}
