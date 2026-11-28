import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";

export const ROADMAP_BLUE = "bg-[#2B78E4]";
export const MANDATORY_BOX = "bg-[#FFFF00]";
export const DELIVERY_BOX = "bg-[#FFE599]";

interface RoadmapBoxesProps {
  items: string[];
  tone: string;
  align: "start" | "end";
  ariaLabel: string;
  checkedPrefix?: string;
}

export function RoadmapBoxes({ items, tone, align, ariaLabel, checkedPrefix }: RoadmapBoxesProps) {
  return (
    <ul
      aria-label={ariaLabel}
      className={cn("flex flex-col gap-2", align === "end" ? "md:items-end" : "md:items-start")}
    >
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-[4px] border-2 border-black px-3 py-2 text-sm leading-5 font-semibold text-black md:max-w-[17rem]",
            tone,
          )}
        >
          {item}
          {checkedPrefix && item.startsWith(checkedPrefix) ? (
            <CheckCircle2 aria-label="Entregue" className="size-4 shrink-0 text-black" />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
