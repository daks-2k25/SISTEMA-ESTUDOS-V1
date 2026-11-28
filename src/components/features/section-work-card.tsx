"use client";

import { useState, useTransition, type FormEvent } from "react";
import { BadgeCheck, GraduationCap, Save, Undo2 } from "lucide-react";
import { saveSectionWork } from "@/actions/section-work-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import type { SectionWork } from "@/domain/section-work";

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";

function parseGrade(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? "").trim();
  return text === "" ? null : Number(text);
}

function nextDeliveredState(intent: string | undefined, current: boolean): boolean {
  if (intent === "entregar") return true;
  if (intent === "desfazer") return false;
  return current;
}

export function SectionWorkCard({ work }: { work: SectionWork }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await saveSectionWork({
        sectionNumber: work.sectionNumber,
        repoUrl: String(data.get("repoUrl") ?? ""),
        grade: parseGrade(data.get("grade")),
        delivered: nextDeliveredState(submitter?.value, work.delivered),
      });
      setMessage(result.ok ? "Trabalho salvo." : result.error);
    });
  }

  return (
    <GlassCard ariaLabel="Trabalho da seção">
      <CardTitle
        icon={<GraduationCap aria-hidden className="size-5 text-accent-ink" />}
        action={work.delivered ? <Badge tone="success"><BadgeCheck aria-hidden className="size-3.5" />Entregue</Badge> : null}
      >
        Trabalho da seção {work.sectionNumber}
      </CardTitle>
      <h3 className="text-lg font-bold text-ink">{work.title}</h3>
      <p className="mt-1 text-sm text-ink-soft">{work.summary}</p>
      <p className="mt-1 text-xs text-ink-faint">Entrega no GitHub com README explicando como rodar e o que foi feito.</p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-ink">Link do repositório</span>
            <input name="repoUrl" type="url" placeholder="https://github.com/..." defaultValue={work.repoUrl ?? ""} className={FIELD_CLASS} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-ink">Nota (0 a 100)</span>
            <input name="grade" type="number" min={0} max={100} step={1} inputMode="numeric" defaultValue={work.grade ?? ""} className={FIELD_CLASS} />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {work.delivered ? (
            <Button type="submit" value="desfazer" variant="secondary" size="md" icon={Undo2} loading={isPending}>Desfazer entrega</Button>
          ) : (
            <Button type="submit" value="entregar" size="md" icon={BadgeCheck} loading={isPending}>Marcar como entregue</Button>
          )}
          <Button type="submit" value="salvar" variant="secondary" size="md" icon={Save} disabled={isPending}>Salvar</Button>
          {message ? <p role="status" className="text-sm font-semibold text-ink">{message}</p> : null}
        </div>
      </form>
    </GlassCard>
  );
}
