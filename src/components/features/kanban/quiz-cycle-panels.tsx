"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Sparkles, Target } from "lucide-react";
import { generateReinforcementAction } from "@/actions/generated-quiz-actions";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { CyclePanel } from "@/use-cases/quiz-cycles";

function describeProgress(panel: CyclePanel): string {
  const { status } = panel;
  const base = status.studied + " de " + (status.total - status.removed) + " estudados";
  return status.removed > 0 ? base + " (" + status.removed + " card(s) removido(s) não contam)" : base;
}

function PanelAction({ panel }: { panel: CyclePanel }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function generate() {
    startTransition(async () => {
      const result = await generateReinforcementAction({ quizId: panel.quizId });
      if (result.ok) router.push("/quiz/extra/" + result.data.quizId);
      else setError(result.error);
    });
  }

  if (panel.reinforcementId) {
    return (
      <Link href={"/quiz/extra/" + panel.reinforcementId} className={buttonStyles({ size: "md" })}>
        <Sparkles aria-hidden className="size-5" />
        Fazer quiz de reforço
      </Link>
    );
  }
  if (!panel.status.unlocked) {
    return (
      <Button variant="secondary" size="md" icon={Lock} disabled>
        Estude os cards em Feito para liberar
      </Button>
    );
  }
  return (
    <div className="space-y-2">
      <Button size="md" icon={Sparkles} loading={isPending} onClick={generate}>
        Gerar quiz de reforço
      </Button>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
    </div>
  );
}

export function QuizCyclePanels({ panels }: { panels: CyclePanel[] }) {
  if (panels.length === 0) return null;

  return (
    <section aria-label="Quizzes para reforçar" className="space-y-3">
      {panels.map((panel) => {
        const counted = panel.status.total - panel.status.removed;
        const percentage = counted === 0 ? 100 : (panel.status.studied / counted) * 100;
        return (
          <div key={panel.quizId} className="space-y-3 rounded-md border border-line bg-surface p-4">
            <p className="flex items-center gap-2 font-mono text-sm font-bold tracking-wider text-ink uppercase">
              <Target aria-hidden className="size-4 text-accent-ink" />
              Reforço do quiz: {panel.title}
            </p>
            <ProgressBar value={percentage} label={describeProgress(panel)} />
            <p className="text-sm text-ink-soft">{describeProgress(panel)}</p>
            <PanelAction panel={panel} />
          </div>
        );
      })}
    </section>
  );
}
