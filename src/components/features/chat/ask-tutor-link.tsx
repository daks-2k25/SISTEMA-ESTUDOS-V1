import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";

export function AskTutorLink({ dayNumber }: { dayNumber: number }) {
  return (
    <div className="flex justify-end">
      <Link
        href={"/chat?tutor=1&dia=" + dayNumber}
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-ink-soft transition hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <MessageCircleQuestion aria-hidden className="size-4" />
        Perguntar ao tutor
      </Link>
    </div>
  );
}
