import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, FileUp, ListChecks } from "lucide-react";
import { QuizRunner } from "@/components/features/quiz/quiz-runner";
import { buttonStyles } from "@/components/ui/button-styles";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import { studyDayRepository } from "@/lib/repositories";
import { parseRequestedDay } from "@/services/day-selection";
import { shuffleQuiz } from "@/services/quiz-session";
import { getQuizDay } from "@/use-cases/quiz";

interface QuizDaySectionProps {
  params: Promise<{ dia: string }>;
}

function NoQuiz({ dayNumber }: { dayNumber: number | null }) {
  return (
    <GlassCard>
      <div className="space-y-4 text-center">
        <p className="text-ink-soft">
          {dayNumber === null ? "Dia inválido." : "O dia " + dayNumber + " ainda não tem quiz."}
        </p>
        <Link href="/quiz/importar" className={buttonStyles({ variant: "secondary", size: "md" })}>
          <FileUp aria-hidden className="size-5" />
          Importar quiz
        </Link>
      </div>
    </GlassCard>
  );
}

export async function QuizDaySection({ params }: QuizDaySectionProps) {
  await connection();
  const dayNumber = parseRequestedDay((await params).dia);
  const quizDay = dayNumber === null ? null : await getQuizDay(studyDayRepository, dayNumber);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <Link
          href={dayNumber === null ? "/quiz" : "/?dia=" + dayNumber}
          className="inline-flex items-center gap-1 text-sm font-semibold text-accent-ink hover:text-accent"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {dayNumber === null ? "Voltar para Quiz" : "Voltar ao dia " + dayNumber}
        </Link>
        <h1 className="glitch-title text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
          {quizDay ? quizDay.quiz.title : "Quiz"}
        </h1>
        {quizDay ? (
          <p className="text-sm text-ink-soft">
            Dia {quizDay.dayNumber}
            {quizDay.courseLesson === null ? "" : " · Aula " + quizDay.courseLesson} · {quizDay.topicTitle}
          </p>
        ) : null}
      </header>
      {quizDay ? (
        <GlassCard ariaLabel="Quiz">
          <CardTitle icon={<ListChecks aria-hidden className="size-5 text-accent-ink" />}>Responda</CardTitle>
          <QuizRunner
            target={{ type: "day", studyDayId: quizDay.studyDayId }}
            dayNumber={quizDay.dayNumber}
            kind={quizDay.kind}
            quiz={shuffleQuiz(quizDay.quiz, Math.random)}
          />
        </GlassCard>
      ) : (
        <NoQuiz dayNumber={dayNumber} />
      )}
    </main>
  );
}
