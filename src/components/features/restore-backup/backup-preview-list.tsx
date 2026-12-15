import type { BackupPreview } from "@/domain/backup";
import { APP_TIME_ZONE } from "@/lib/app-config";
import { formatDateTime } from "@/lib/format";

interface PreviewRow {
  label: string;
  value: number | null;
}

const KEPT_AS_IS = "não vem no arquivo (fica como está)";

function rowsOf(preview: BackupPreview): PreviewRow[] {
  return [
    { label: "Dias de estudo", value: preview.studyDays },
    { label: "Dias com notas", value: preview.notes },
    { label: "Flashcards", value: preview.flashcards },
    { label: "Desafios", value: preview.challenges },
    { label: "Cards do Kanban", value: preview.kanbanCards },
    { label: "Trabalhos das seções", value: preview.sectionWorks },
    { label: "Atividades (sequência)", value: preview.studyActivities },
    { label: "Caderno de erros", value: preview.errorNotes },
    { label: "Ideias e automações", value: preview.ideaCards },
    { label: "Prompts", value: preview.prompts },
    { label: "Assistentes do chat", value: preview.chatAssistants },
    { label: "Conversas do chat", value: preview.chatThreads },
    { label: "Mensagens do chat", value: preview.chatMessages },
    { label: "Quizzes gerados por IA", value: preview.generatedQuizzes },
    { label: "Respostas por pergunta", value: preview.quizQuestionResults },
  ];
}

export function BackupPreviewList({ preview }: { preview: BackupPreview }) {
  return (
    <div className="space-y-2 rounded-md border border-line bg-surface-2 p-4 text-sm">
      <p className="text-ink-soft">
        Backup de <strong className="text-ink">{formatDateTime(new Date(preview.exportedAt), APP_TIME_ZONE)}</strong>
        {" · versão "}
        <strong className="text-ink">{preview.version}</strong>
      </p>
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
        {rowsOf(preview).map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-ink-soft">{row.label}</dt>
            <dd className="text-right font-mono font-bold text-ink">{row.value ?? KEPT_AS_IS}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
