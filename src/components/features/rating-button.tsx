import { cn } from "@/lib/cn";
import {
  FLASHCARD_RATING_LABELS,
  type FlashcardRating,
} from "@/domain/flashcard";

const RATING_STYLES: Record<FlashcardRating, string> = {
  1: "border-danger/40 bg-danger/15 text-danger hover:bg-danger/25",
  2: "border-warning/40 bg-warning/15 text-warning hover:bg-warning/25",
  3: "border-highlight/40 bg-highlight/15 text-accent-ink hover:bg-highlight/25",
  4: "border-success/40 bg-success/15 text-success hover:bg-success/25",
};

interface RatingButtonProps {
  rating: FlashcardRating;
  interval: string;
  onRate: (rating: FlashcardRating) => void;
}

export function RatingButton({ rating, interval, onRate }: RatingButtonProps) {
  const label = FLASHCARD_RATING_LABELS[rating];

  return (
    <button
      type="button"
      onClick={() => onRate(rating)}
      aria-label={label + ", próxima revisão em " + interval + ", atalho " + rating}
      className={cn(
        "flex min-h-20 flex-col items-center justify-center gap-0.5 rounded-md border px-2 py-3 font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        RATING_STYLES[rating],
      )}
    >
      <span className="text-base">{label}</span>
      <span className="text-xs font-normal opacity-80">{interval}</span>
      <kbd className="mt-1 rounded-md bg-ink/10 px-1.5 text-[11px]">{rating}</kbd>
    </button>
  );
}
