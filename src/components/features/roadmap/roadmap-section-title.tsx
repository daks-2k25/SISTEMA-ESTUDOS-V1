import Link from "next/link";
import { CheckCircle2, MapPin } from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { RoadmapSection } from "@/domain/roadmap";
import { cn } from "@/lib/cn";
import type { RoadmapSectionProgress } from "@/services/roadmap-progress";

interface RoadmapSectionTitleProps {
  section: RoadmapSection;
  progress: RoadmapSectionProgress;
}

function sectionLabel(section: RoadmapSection): string {
  return section.sectionNumber === null ? "Final" : "Seção " + section.sectionNumber;
}

function TitleContent({ section, progress }: RoadmapSectionTitleProps) {
  const percentage = progress.total === 0 ? 0 : Math.round((progress.completed / progress.total) * 100);
  return (
    <>
      {progress.isCurrent ? (
        <span className="mb-2 inline-flex items-center gap-1 rounded-sm bg-accent px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-on-accent uppercase">
          <MapPin aria-hidden className="size-3.5" />
          Você está aqui
        </span>
      ) : null}
      <p className="font-mono text-xs tracking-[0.2em] text-ink-faint uppercase">{sectionLabel(section)}</p>
      <h2 className="mt-1 flex items-center justify-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase">
        {section.title}
        {progress.isComplete ? <CheckCircle2 aria-label="Seção concluída" className="size-6 text-success" /> : null}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        {progress.completed} de {progress.total} {progress.unit}
      </p>
      <ProgressBar
        value={percentage}
        label={"Progresso de " + sectionLabel(section) + ": " + progress.completed + " de " + progress.total + " " + progress.unit}
        className="mt-2 h-1.5"
      />
    </>
  );
}

export function RoadmapSectionTitle({ section, progress }: RoadmapSectionTitleProps) {
  const targetDay = progress.firstPendingDayNumber ?? progress.firstDayNumber;
  const frame = cn(
    "relative z-10 block rounded-md border-2 bg-surface p-4 text-center",
    progress.isCurrent ? "border-accent" : "border-line",
  );

  if (targetDay === null) {
    return (
      <div className={frame}>
        <TitleContent section={section} progress={progress} />
      </div>
    );
  }

  return (
    <Link
      href={"/?dia=" + targetDay}
      className={cn(frame, "transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent")}
    >
      <TitleContent section={section} progress={progress} />
    </Link>
  );
}
