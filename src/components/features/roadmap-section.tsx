import { connection } from "next/server";
import { Map as MapIcon } from "lucide-react";
import { DELIVERY_BOX, MANDATORY_BOX, ROADMAP_BLUE } from "@/components/features/roadmap/roadmap-boxes";
import { RoadmapRow } from "@/components/features/roadmap/roadmap-row";
import { ROADMAP_SECTIONS } from "@/domain/roadmap";
import { APP_TIME_ZONE } from "@/lib/app-config";
import { cn } from "@/lib/cn";
import { sectionWorkRepository, studyDayRepository } from "@/lib/repositories";
import { getRoadmapProgress } from "@/use-cases/get-roadmap-progress";
import { getDeliveredSections } from "@/use-cases/section-work";

function LegendItem({ tone, label }: { tone: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className={cn("size-4 rounded-[4px] border-2 border-black", tone)} />
      {label}
    </span>
  );
}

export async function RoadmapSection() {
  await connection();
  const [progress, deliveredSections] = await Promise.all([
    getRoadmapProgress(studyDayRepository, new Date(), APP_TIME_ZONE),
    getDeliveredSections(sectionWorkRepository),
  ]);
  const progressByKey = new Map(progress.map((section) => [section.key, section]));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-3">
        <h1 className="glitch-title flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
          <MapIcon aria-hidden className="size-7 text-accent-ink" />
          Roadmap
        </h1>
        <p className="text-sm text-ink-soft">O currículo inteiro do curso, seção por seção. Clique no título de uma seção para abrir o próximo dia dela.</p>
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink">
          <LegendItem tone={MANDATORY_BOX} label="Aulas obrigatórias" />
          <LegendItem tone={DELIVERY_BOX} label="Entregas e extras" />
        </p>
      </header>

      <div className="relative flex flex-col gap-12 py-4 pl-8 md:pl-0">
        <span aria-hidden className={cn("absolute top-0 bottom-0 left-3 w-[2.5px] md:left-1/2 md:-translate-x-1/2", ROADMAP_BLUE)} />
        {ROADMAP_SECTIONS.map((section) => {
          const sectionProgress = progressByKey.get(section.key);
          return sectionProgress ? (
            <RoadmapRow
              key={section.key}
              section={section}
              progress={sectionProgress}
              workDelivered={section.sectionNumber !== null && deliveredSections.includes(section.sectionNumber)}
            />
          ) : null;
        })}
      </div>
    </main>
  );
}
