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
  dayNumber: number;
  onRetry: () => void;
}

const SAVE_LABELS: Record<SaveState, string> = {
  saving: "Salvando a nota…",
  saved: "Nota salva no dia.",
  error: "Não foi possível salvar a nota. Tente refazer o quiz.",
};

export function QuizResult({ score, correct, total, feedback, saveState, dayNumber, onRetry }: QuizResultProps) {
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
        {SAVE_LABELS[saveState]}
      </p>
      <div className="flex flex-col justify-center gap-2 sm:flex-row">
        <Button variant="secondary" icon={RotateCcw} disabled={saveState === "saving"} onClick={onRetry}>
          Refazer quiz
        </Button>
        <Link href={"/?dia=" + dayNumber} className={buttonStyles({ variant: "primary" })}>
          <ArrowLeft aria-hidden className="size-5" />
          Voltar ao dia {dayNumber}
        </Link>
      </div>
    </div>
  );
}
