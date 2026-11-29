import { z } from "zod";
import { quizSchema, type Quiz } from "@/domain/quiz";
import type { ChecklistTask } from "@/domain/study-day";

const stringListSchema = z.array(z.string());

const checklistSchema = z.array(
  z.object({
    id: z.string(),
    label: z.string(),
    done: z.boolean(),
    isCustom: z.boolean().default(false),
  }),
);

export function parseStringList(raw: string): string[] {
  return stringListSchema.parse(JSON.parse(raw));
}

export function serializeStringList(list: string[]): string {
  return JSON.stringify(list);
}

export function parseChecklist(raw: string): ChecklistTask[] {
  return checklistSchema.parse(JSON.parse(raw));
}

export function serializeChecklist(tasks: ChecklistTask[]): string {
  return JSON.stringify(tasks);
}

function readJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function parseQuiz(raw: string | null): Quiz | null {
  if (!raw) return null;
  const parsed = quizSchema.safeParse(readJson(raw));
  return parsed.success ? parsed.data : null;
}

export function serializeQuiz(quiz: Quiz | null): string | null {
  return quiz ? JSON.stringify(quiz) : null;
}
