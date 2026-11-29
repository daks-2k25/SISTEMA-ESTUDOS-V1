import Link from "next/link";
import { connection } from "next/server";
import { FileUp, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button-styles";
import { GlassCard } from "@/components/ui/glass-card";
import { studyDayRepository } from "@/lib/repositories";
import { QUIZ_TARGET, scoreStatus } from "@/services/quiz";
import { listQuizzes, type QuizListItem } from "@/use-cases/quiz";

function ScoreBadge({ score }: { score: number | null }) {
  const status = scoreStatus(score, QUIZ_TARGET);
  if (status === "sem-nota") return <Badge>Sem nota</Badge>;
  return <Badge tone={status === "atingido" ? "success" : "warning"}>{score}%</Badge>;
}

function QuizRow({ item }: { item: QuizListItem }) {
  return (
    <li>
      <Link
        href={"/quiz/" + item.dayNumber}
        className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-surface-2 p-4 transition hover:border-accent"
      >
        <span className="min-w-0">
          <span className="block font-semibold text-ink">{item.title}</span>
          <span className="text-sm text-ink-soft">
            Dia {item.dayNumber}
            {item.courseLesson === null ? "" : " · Aula " + item.courseLesson} · {item.questionCount} questões
          </span>
        </span>
        <ScoreBadge score={item.quizScore} />
      </Link>
    </li>
  );
}

export async function QuizListSection() {
  await connection();
  const quizzes = await listQuizzes(studyDayRepository);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <h1 className="glitch-title flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
            <ListChecks aria-hidden className="size-7 text-accent-ink" />
            Quiz
          </h1>
          <p className="text-sm text-ink-soft">Meta de {QUIZ_TARGET}% em cada quiz. Você pode refazer quantas vezes quiser.</p>
        </div>
        <Link href="/quiz/importar" className={buttonStyles({ variant: "secondary", size: "md" })}>
          <FileUp aria-hidden className="size-5" />
          Importar quiz
        </Link>
      </header>
      {quizzes.length === 0 ? (
        <GlassCard>
          <p className="text-center text-ink-soft">Nenhum quiz importado ainda.</p>
        </GlassCard>
      ) : (
        <ul className="space-y-2">
          {quizzes.map((item) => (
            <QuizRow key={item.dayNumber} item={item} />
          ))}
        </ul>
      )}
    </main>
  );
}
