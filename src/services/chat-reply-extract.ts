import { parseFlashcardImport } from "@/services/flashcard-import";
import { parseQuizImport } from "@/services/quiz-import";

const FENCED_BLOCK = /```[a-zA-Z]*\n([\s\S]*?)```/g;

export function extractFlashcardJson(reply: string): string | null {
  for (const match of reply.matchAll(FENCED_BLOCK)) {
    const block = (match[1] ?? "").trim();
    if (!block.startsWith("[")) continue;
    if (parseFlashcardImport(block).rows.length > 0) return block;
  }
  return null;
}

export function lastUserQuestion(messages: Array<{ role: string; content: string }>, replyIndex: number): string {
  for (let index = replyIndex - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message?.role === "USER") return message.content;
  }
  return "";
}

export function extractQuizJson(reply: string): string | null {
  const candidates = [...reply.matchAll(FENCED_BLOCK)].map((match) => (match[1] ?? "").trim());
  candidates.push(reply.trim());
  return candidates.find((candidate) => /^[[{]/.test(candidate) && parseQuizImport(candidate).quizzes.length > 0) ?? null;
}
