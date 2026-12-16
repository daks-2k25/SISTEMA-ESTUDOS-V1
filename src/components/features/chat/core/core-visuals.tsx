import { cn } from "@/lib/cn";

const BASE_SIZE_REM = 8;
const GROWTH_PER_LETTER_REM = 0.058;
const MAX_LETTERS = 60;

export function Wave({ reverse, count }: { reverse?: boolean; count: number }) {
  return (
    <span aria-hidden className={cn("flex h-full min-w-0 flex-1 items-center justify-between gap-1", reverse ? "[mask-image:linear-gradient(90deg,#000_30%,transparent)]" : "[mask-image:linear-gradient(90deg,transparent,#000_70%)]")}>
      {Array.from({ length: count }, (_, index) => (
        <i key={index} className="core-bar" style={{ height: 22 + ((index * 37) % 78) + "%", animationDelay: -((index * 13) % 16) / 10 + "s" }} />
      ))}
    </span>
  );
}

export function Heart({ letters, clicks, onClick }: { letters: number; clicks: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Clique no núcleo para trocar as sugestões" className="core-heart" style={{ width: BASE_SIZE_REM + Math.min(letters, MAX_LETTERS) * GROWTH_PER_LETTER_REM + "rem" }}>
      {clicks > 0 ? [0, 1, 2].map((ring) => <i key={clicks + "-" + ring} aria-hidden className="core-shock" style={{ animationDelay: ring * 0.16 + "s" }} />) : null}
      <span aria-hidden className="core-orb relative" />
    </button>
  );
}
