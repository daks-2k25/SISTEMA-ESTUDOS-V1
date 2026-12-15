"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Flag } from "lucide-react";
import { submitGeneratedQuizAction } from "@/actions/generated-quiz-actions";
import { saveQuizScore } from "@/actions/quiz-actions";
import { QuizQuestionView } from "@/components/features/quiz/quiz-question-view";
import { QuizResult, type SaveState } from "@/components/features/quiz/quiz-result";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { Quiz } from "@/domain/quiz";
import type { StudyDayKind } from "@/domain/study-day-kind";
import { evaluateDayScore } from "@/services/quiz";
import { calculateQuizScore, countCorrectAnswers, type QuizAnswers } from "@/services/quiz-session";

export type QuizTarget = { type: "day"; studyDayId: string } | { type: "generated"; quizId: string };

interface QuizRunnerProps {
  target: QuizTarget;
  dayNumber: number;
  kind: StudyDayKind;
  quiz: Quiz;
}

interface KeyboardActions {
  selectByIndex: (index: number) => void;
  advance: () => void;
}

const INTERACTIVE_TAGS = new Set(["BUTTON", "INPUT", "TEXTAREA", "SELECT", "A"]);

function useQuizKeyboard(actions: KeyboardActions) {
  const actionsRef = useRef(actions);

  useEffect(() => {
    actionsRef.current = actions;
  });

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (/^[1-9]$/.test(event.key)) {
        actionsRef.current.selectByIndex(Number(event.key) - 1);
        return;
      }
      const target = event.target as HTMLElement | null;
      if (event.key === "Enter" && !INTERACTIVE_TAGS.has(target?.tagName ?? "")) {
        event.preventDefault();
        actionsRef.current.advance();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
}

export function QuizRunner({ target, dayNumber, kind, quiz }: QuizRunnerProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [showHint, setShowHint] = useState(false);
  const [saveState, setSaveState] = useState<SaveState | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const selected = answers[question.id] ?? null;
  const isLast = index === total - 1;
  const correct = countCorrectAnswers(quiz.questions, answers);
  const score = calculateQuizScore(correct, total);

  function select(optionId: string) {
    if (selected !== null || saveState !== null) return;
    setAnswers((current) => ({ ...current, [question.id]: optionId }));
  }

  async function finish() {
    setSaveState("saving");
    if (target.type === "day") {
      const result = await saveQuizScore({ studyDayId: target.studyDayId, score });
      setSaveState(result.ok ? "saved" : "error");
      return;
    }
    const result = await submitGeneratedQuizAction({ quizId: target.quizId, answers });
    setSaveState(result.ok ? "saved" : "error");
    if (result.ok && result.data.cardsCreated > 0) {
      setNote(result.data.cardsCreated + " card(s) de revisão criado(s) no Kanban, em Para estudar.");
    }
  }

  function advance() {
    if (selected === null || saveState !== null) return;
    if (isLast) {
      void finish();
      return;
    }
    setIndex(index + 1);
    setShowHint(false);
  }

  function retry() {
    setIndex(0);
    setAnswers({});
    setShowHint(false);
    setSaveState(null);
    setNote(null);
  }

  useQuizKeyboard({
    selectByIndex: (optionIndex) => {
      const option = question.options[optionIndex];
      if (option) select(option.id);
    },
    advance,
  });

  if (saveState !== null) {
    return (
      <QuizResult
        score={score}
        correct={correct}
        total={total}
        feedback={evaluateDayScore(kind, score)}
        saveState={saveState}
        backHref={target.type === "day" ? "/?dia=" + dayNumber : "/kanban"}
        backLabel={target.type === "day" ? "Voltar ao dia " + dayNumber : "Ir para o Kanban"}
        savedLabel={target.type === "day" ? "Nota salva no dia." : "Resultado salvo. A nota do dia só muda se for maior."}
        note={note}
        onRetry={retry}
      />
    );
  }

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="flex justify-between font-mono text-xs font-bold tracking-wider text-ink-soft uppercase">
          <span>Questão {index + 1} de {total}</span>
          <span>{correct} certa(s)</span>
        </p>
        <ProgressBar value={(answeredCount / total) * 100} label={"Progresso do quiz: " + answeredCount + " de " + total} />
      </div>
      <QuizQuestionView
        key={question.id}
        question={question}
        selectedOptionId={selected}
        showHint={showHint}
        onSelect={select}
        onShowHint={() => setShowHint(true)}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-faint">Atalhos: 1 a {question.options.length} escolhem, Enter avança.</p>
        <Button icon={isLast ? Flag : ArrowRight} disabled={selected === null} onClick={advance}>
          {isLast ? "Ver resultado" : "Próxima"}
        </Button>
      </div>
    </div>
  );
}
