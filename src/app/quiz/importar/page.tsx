import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileJson, Upload } from "lucide-react";
import { QuizImportForm } from "@/components/features/quiz/quiz-import-form";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import { CopyableCode } from "@/components/ui/copyable-code";
import { MAX_QUIZ_OPTIONS, MIN_QUIZ_OPTIONS } from "@/domain/quiz";
import { QUIZ_IMPORT_EXAMPLE } from "@/services/quiz-import";

export const metadata: Metadata = {
  title: "Importar quiz · DevJr 120",
};

export default function ImportQuizPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <Link href="/quiz" className="inline-flex items-center gap-1 text-sm font-semibold text-accent-ink hover:text-accent">
          <ArrowLeft aria-hidden className="size-4" />
          Voltar para Quiz
        </Link>
        <h1 className="glitch-title text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">Importar quiz</h1>
        <p className="text-sm text-ink-soft">
          Cole o quiz, confira a prévia e só então clique em Importar. Cada quiz vai para o dia da aula indicada em{" "}
          <code>courseLesson</code> e substitui o quiz anterior desse dia.
        </p>
      </header>

      <GlassCard ariaLabel="Importação de quiz">
        <CardTitle icon={<Upload aria-hidden className="size-5 text-accent-ink" />}>Seu quiz</CardTitle>
        <QuizImportForm />
      </GlassCard>

      <GlassCard ariaLabel="Formato aceito">
        <CardTitle icon={<FileJson aria-hidden className="size-5 text-accent-ink" />}>Formato aceito</CardTitle>
        <div className="space-y-3 text-sm text-ink-soft">
          <p>
            Cada questão tem <code>id</code>, <code>prompt</code>, de {MIN_QUIZ_OPTIONS} a {MAX_QUIZ_OPTIONS}{" "}
            <code>options</code>, <code>correctOptionId</code> e <code>explanation</code>. A <code>hint</code> é opcional.
          </p>
          <CopyableCode code={QUIZ_IMPORT_EXAMPLE} />
        </div>
      </GlassCard>
    </main>
  );
}
