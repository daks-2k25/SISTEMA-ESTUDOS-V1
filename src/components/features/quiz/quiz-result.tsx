import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { cn } from "@/lib/cn";
import type { ScoreFeedback } from "@/services/quiz";

export type SaveState = "saving" | "saved" | "error";

interface QuizResultProps {
  score: number;
  correct: number;
  total: number;
  feedback: ScoreFeedback;
  saveState: SaveState;
  backHref: string;
  backLabel: string;
  savedLabel: string;
  note: string | null;
  onRetry: () => void;
}

function saveLabel(state: SaveState, savedLabel: string): string {
  if (state === "saving") return "Salvando o resultado…";
  if (state === "saved") return savedLabel;
  return "Não foi possível salvar o resultado. Tente refazer o quiz.";
}

export function QuizResult({ score, correct, total, feedback, saveState, backHref, backLabel, savedLabel, note, onRetry }: QuizResultProps) {
  const reached = feedback.status === "atingido";

  return (
    <div className="space-y-5 text-center">
      <Trophy aria-hidden className={cn("mx-auto size-12", reached ? "text-success" : "text-warning")} />
      <p className="font-mono text-5xl font-black text-ink">{score}%</p>
      <p className="text-sm text-ink-soft">
        {correct} de {total} questões certas · meta de {feedback.target}%
      </p>
      <p className={cn("text-lg font-bold", reached ? "text-success" : "text-warning")}>
        {reached ? "Meta atingida" : "Abaixo da meta"}
      </p>
      <p role="status" className={cn("text-sm font-semibold", saveState === "error" ? "text-danger" : "text-ink-soft")}>
        {saveLabel(saveState, savedLabel)}
      </p>
      {note ? <p className="text-sm font-semibold text-ink">{note}</p> : null}
      <div className="flex flex-col justify-center gap-2 sm:flex-row">
        <Button variant="secondary" icon={RotateCcw} disabled={saveState === "saving"} onClick={onRetry}>
          Refazer quiz
        </Button>
        <Link href={backHref} className={buttonStyles({ variant: "primary" })}>
          <ArrowLeft aria-hidden className="size-5" />
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
