import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, History, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GlassCard, CardTitle } from "@/components/ui/glass-card";
import { generatedQuizRepository } from "@/lib/repositories";
import { QUIZ_TARGET, scoreStatus } from "@/services/quiz";
import { buildCycleHistory, summarizeWeakPoints } from "@/services/weak-points";

function ScoreText({ score }: { score: number | null }) {
  if (score === null) return <span className="text-ink-faint">sem nota</span>;
  const reached = scoreStatus(score, QUIZ_TARGET) === "atingido";
  return <span className={reached ? "font-bold text-success" : "font-bold text-warning"}>{score}%</span>;
}

export async function WeakPointsSection() {
  await connection();
  const [quizzes, results] = await Promise.all([generatedQuizRepository.findAll(), generatedQuizRepository.findAllResults()]);
  const weakPoints = summarizeWeakPoints(quizzes, results);
  const history = buildCycleHistory(quizzes);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <Link href="/quiz" className="inline-flex items-center gap-1 text-sm font-semibold text-accent-ink hover:text-accent">
          <ArrowLeft aria-hidden className="size-4" />
          Voltar para Quiz
        </Link>
        <h1 className="glitch-title flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
          <Target aria-hidden className="size-7 text-accent-ink" />
          Pontos fracos
        </h1>
        <p className="text-sm text-ink-soft">Temas em que você mais erra nos quizzes extras e nos reforços. Meta de {QUIZ_TARGET}%.</p>
      </header>

      <GlassCard ariaLabel="Temas com mais erros">
        <CardTitle icon={<Target aria-hidden className="size-5 text-accent-ink" />}>Temas com mais erros</CardTitle>
        {weakPoints.length === 0 ? (
          <p className="text-sm text-ink-soft">Nenhum erro registrado ainda. Faça um quiz extra para começar.</p>
        ) : (
          <ul className="space-y-2">
            {weakPoints.map((point) => (
              <li key={point.topic} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface-2 p-3">
                <span className="font-semibold text-ink">{point.topic}</span>
                <span className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                  {point.wrong} erro(s) em {point.answered} · {point.errorRate}%
                  <Badge tone="neutral">{point.reinforcements} reforço(s)</Badge>
                </span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <GlassCard ariaLabel="Histórico de ciclos">
        <CardTitle icon={<History aria-hidden className="size-5 text-accent-ink" />}>Histórico de ciclos</CardTitle>
        {history.length === 0 ? (
          <p className="text-sm text-ink-soft">Nenhum quiz respondido ainda.</p>
        ) : (
          <ul className="space-y-2">
            {history.map((row) => (
              <li key={row.quizId} className="rounded-md border border-line bg-surface-2 p-3 text-sm">
                <p className="font-semibold text-ink">{row.title}</p>
                <p className="text-ink-soft">
                  {row.kind === "REFORCO" ? "Reforço de “" + (row.sourceTitle ?? "quiz removido") + "”" : "Quiz extra"} ·{" "}
                  {row.attempts} tentativa(s) · melhor nota <ScoreText score={row.bestScore} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </main>
  );
}
