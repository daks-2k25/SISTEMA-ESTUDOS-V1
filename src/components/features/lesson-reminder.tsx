import { MonitorPlay } from "lucide-react";

export function LessonReminder() {
  return (
    <aside
      aria-label="Aviso da aula"
      className="flex items-center gap-3 rounded-md border border-l-4 border-line border-l-highlight bg-surface px-5 py-4 text-ink"
    >
      <MonitorPlay aria-hidden className="size-6 shrink-0 text-highlight" />
      <p className="font-semibold">Faça esta aula no projeto do curso e volte para registrar.</p>
    </aside>
  );
}
