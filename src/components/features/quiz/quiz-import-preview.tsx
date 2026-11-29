import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { QuizImportPreview as Preview } from "@/use-cases/quiz";

function errorLabel(position: number): string {
  return position === 0 ? "Arquivo" : "Quiz " + position;
}

export function QuizImportPreview({ preview }: { preview: Preview }) {
  const questionCount = preview.ready.reduce((total, item) => total + item.questionCount, 0);

  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-ink">
        {preview.ready.length} quiz(zes) válido(s), {questionCount} questões, {preview.errors.length} erro(s).
      </p>

      {preview.ready.length > 0 ? (
        <ul className="space-y-2">
          {preview.ready.map((item) => (
            <li key={item.position} className="flex items-start gap-2 rounded-md border border-success/40 bg-success/10 p-3 text-sm">
              <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
              <span className="text-ink">
                <strong>Dia {item.dayNumber}</strong> · Aula {item.courseLesson} · {item.title} ({item.questionCount} questões)
                {item.replacesExisting ? <span className="block text-warning">Substitui o quiz que já existe neste dia.</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {preview.errors.length > 0 ? (
        <ul className="space-y-2">
          {preview.errors.map((error, index) => (
            <li key={index} className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 p-3 text-sm">
              <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
              <span className="text-ink">
                <strong>{errorLabel(error.position)}:</strong> {error.message}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
