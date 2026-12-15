import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, ListChecks } from "lucide-react";
import { QuizRunner } from "@/components/features/quiz/quiz-runner";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button-styles";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import { generatedQuizRepository, studyDayRepository } from "@/lib/repositories";
import { shuffleQuiz } from "@/services/quiz-session";
import { getGeneratedQuiz } from "@/use-cases/generated-quizzes";

export async function GeneratedQuizSection({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const found = await getGeneratedQuiz({ studyDays: studyDayRepository, generatedQuizzes: generatedQuizRepository }, (await params).id);

  if (!found) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <GlassCard>
          <div className="space-y-4 text-center">
            <p className="text-ink-soft">Quiz não encontrado.</p>
            <Link href="/quiz" className={buttonStyles({ variant: "secondary", size: "md" })}>Voltar para Quiz</Link>
          </div>
        </GlassCard>
      </main>
    );
  }

  const { quiz, day } = found;
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <Link href="/quiz" className="inline-flex items-center gap-1 text-sm font-semibold text-accent-ink hover:text-accent">
          <ArrowLeft aria-hidden className="size-4" />
          Voltar para Quiz
        </Link>
        <h1 className="glitch-title text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">{quiz.title}</h1>
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          <Badge tone={quiz.kind === "REFORCO" ? "warning" : "highlight"}>{quiz.kind === "REFORCO" ? "Reforço" : "Quiz extra"}</Badge>
          Dia {day.dayNumber}
          {day.courseLesson === null ? "" : " · Aula " + day.courseLesson} · {quiz.topic}
        </p>
      </header>
      <GlassCard ariaLabel="Quiz">
        <CardTitle icon={<ListChecks aria-hidden className="size-5 text-accent-ink" />}>Responda</CardTitle>
        <QuizRunner
          target={{ type: "generated", quizId: quiz.id }}
          dayNumber={day.dayNumber}
          kind={day.kind}
          quiz={shuffleQuiz(quiz.quiz, Math.random)}
        />
      </GlassCard>
    </main>
  );
}
