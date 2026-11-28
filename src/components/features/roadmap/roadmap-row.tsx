import { DELIVERY_BOX, MANDATORY_BOX, RoadmapBoxes } from "@/components/features/roadmap/roadmap-boxes";
import { RoadmapSectionTitle } from "@/components/features/roadmap/roadmap-section-title";
import type { RoadmapSection } from "@/domain/roadmap";
import { roadmapAnchor, type RoadmapSectionProgress } from "@/services/roadmap-progress";

interface RoadmapRowProps {
  section: RoadmapSection;
  progress: RoadmapSectionProgress;
  workDelivered: boolean;
}

const WORK_PREFIX = "Trabalho:";

const CONNECTOR = "hidden md:block md:row-start-1 mt-[19px] h-0 border-t-[2.5px] border-[#2B78E4]";

function regionLabel(section: RoadmapSection): string {
  const prefix = section.sectionNumber === null ? "Final" : "Seção " + section.sectionNumber;
  return prefix + ": " + section.title;
}

export function RoadmapRow({ section, progress, workDelivered }: RoadmapRowProps) {
  const leftTone = section.leftKind === "aulas" ? MANDATORY_BOX : DELIVERY_BOX;
  const leftLabel = section.leftKind === "aulas" ? "Aulas obrigatórias" : "Extras opcionais";

  return (
    <section
      id={roadmapAnchor(section.key)}
      aria-label={regionLabel(section)}
      className="grid scroll-mt-48 grid-cols-1 gap-3 md:grid-cols-[1fr_2.5rem_minmax(15rem,19rem)_2.5rem_1fr] md:gap-0"
    >
      <div className="md:col-start-3 md:row-start-1">
        <RoadmapSectionTitle section={section} progress={progress} />
      </div>
      <span aria-hidden className={CONNECTOR + " border-solid md:col-start-2"} />
      <div className="md:col-start-1 md:row-start-1">
        <RoadmapBoxes items={section.left} tone={leftTone} align="end" ariaLabel={leftLabel} />
      </div>
      <span aria-hidden className={CONNECTOR + " border-dotted md:col-start-4"} />
      <div className="md:col-start-5 md:row-start-1">
        <RoadmapBoxes
          items={section.right}
          tone={DELIVERY_BOX}
          align="start"
          ariaLabel="Entregas e extras"
          checkedPrefix={workDelivered ? WORK_PREFIX : undefined}
        />
      </div>
    </section>
  );
}
