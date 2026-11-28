import Link from "next/link";
import { CalendarClock, CheckCircle2, Layers3 } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { GlassCard } from "@/components/ui/glass-card";
import type { StudyDay } from "@/domain/study-day";
import {
  STUDY_DAY_KIND_LABELS,
  type StudyDayKind,
} from "@/domain/study-day-kind";
import { formatLongDate } from "@/lib/format";
import { roadmapAnchor, sectionKeyOf } from "@/services/roadmap-progress";

const KIND_TONES: Record<StudyDayKind, BadgeTone> = {
  AULA: "highlight",
  AVALIACAO: "warning",
  REVISAO: "success",
  PROJETO: "highlight",
  TRILHA: "neutral",
};

interface DayHeaderProps {
  day: Pick<
    StudyDay,
    | "dayNumber"
    | "sectionTitle"
    | "kind"
    | "courseLesson"
    | "topicTitle"
    | "scheduledDate"
    | "isCompleted"
  >;
}

function SectionBadge({ day }: { day: Pick<StudyDay, "dayNumber" | "sectionTitle"> }) {
  const badge = (
    <Badge tone="neutral">
      <Layers3 aria-hidden className="size-3.5" />
      {day.sectionTitle}
    </Badge>
  );
  const key = sectionKeyOf(day);
  if (key === null) return badge;

  return (
    <Link
      href={"/roadmap#" + roadmapAnchor(key)}
      title="Ver esta seção no Roadmap"
      className="rounded-sm transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {badge}
    </Link>
  );
}

function padDay(dayNumber: number): string {
  return String(dayNumber).padStart(2, "0");
}

export function DayHeader({ day }: DayHeaderProps) {
  const kindLabel =
    day.kind === "AULA" && day.courseLesson !== null
      ? "Aula " + day.courseLesson
      : STUDY_DAY_KIND_LABELS[day.kind];

  return (
    <GlassCard as="div">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="tag">Dia {padDay(day.dayNumber)} / 120</Badge>
        <Badge tone={KIND_TONES[day.kind]}>{kindLabel}</Badge>
        <SectionBadge day={day} />
        {day.isCompleted ? (
          <Badge tone="success">
            <CheckCircle2 aria-hidden className="size-3.5" />
            Concluído
          </Badge>
        ) : null}
      </div>
      <h1 className="glitch-title text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-4xl">
        {day.topicTitle}
      </h1>
      <p className="mt-3 flex items-center gap-2 font-mono text-xs tracking-wider text-ink-faint uppercase">
        <CalendarClock aria-hidden className="size-4" />
        <span>{formatLongDate(day.scheduledDate)}</span>
      </p>
    </GlassCard>
  );
}
