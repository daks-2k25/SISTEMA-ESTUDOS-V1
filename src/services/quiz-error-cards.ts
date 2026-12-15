import {
  GEMINI_CARD_COLOR,
  GEMINI_CARD_LABEL,
  QUIZ_CARD_DETAIL_MAX_LENGTH,
} from "@/domain/generated-quiz";
import { CARD_TITLE_MAX_LENGTH, type KanbanCardFields } from "@/domain/kanban";
import type { QuizQuestion } from "@/domain/quiz";
import { truncateText } from "@/services/chat-instruction";

export function buildErrorCardFields(question: QuizQuestion): KanbanCardFields {
  const correct = question.options.find((option) => option.id === question.correctOptionId);
  const codeBlock = question.code ? "\n\nCódigo:\n" + question.code : "";
  const description =
    "Pergunta: " + question.prompt.trim() + codeBlock +
    "\n\nResposta certa: " + (correct?.text ?? "") +
    "\n\nPor quê: " + question.explanation.trim();

  return {
    title: truncateText("Revisar: " + question.prompt.replace(/\s+/g, " ").trim(), CARD_TITLE_MAX_LENGTH),
    description: truncateText(description, QUIZ_CARD_DETAIL_MAX_LENGTH),
    referenceUrl: null,
    sectionKey: null,
    label: GEMINI_CARD_LABEL,
    labelColor: GEMINI_CARD_COLOR,
  };
}
