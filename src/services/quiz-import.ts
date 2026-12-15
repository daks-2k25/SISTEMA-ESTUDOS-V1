import { z } from "zod";
import { quizSchema, type Quiz } from "@/domain/quiz";

export interface ImportedQuiz {
  position: number;
  courseLesson: number;
  topic: string | null;
  quiz: Quiz;
}

export interface QuizImportError {
  position: number;
  message: string;
}

export interface ParsedQuizImport {
  quizzes: ImportedQuiz[];
  errors: QuizImportError[];
}

const importedQuizSchema = quizSchema.and(
  z.object({
    courseLesson: z
      .number({ error: "courseLesson precisa ser um número" })
      .int("courseLesson precisa ser inteiro")
      .positive("courseLesson precisa ser maior que zero"),
    topic: z
      .string({ error: "topic precisa ser um texto" })
      .trim()
      .max(120, "topic passa de 120 caracteres")
      .nullish()
      .transform((value) => (value ? value : null)),
  }),
);

export const QUIZ_IMPORT_EXAMPLE = JSON.stringify(
  {
    courseLesson: 7,
    title: "Arrow functions e closures",
    questions: [
      {
        id: "q1",
        prompt: "O que uma closure guarda?",
        options: [
          { id: "a", text: "Uma cópia do código da função" },
          { id: "b", text: "As variáveis do escopo onde a função foi criada" },
          { id: "c", text: "Apenas os parâmetros recebidos" },
        ],
        correctOptionId: "b",
        explanation: "A função continua acessando as variáveis do escopo em que nasceu, mesmo depois que ele terminou.",
        hint: "Pense em um contador que lembra o último valor.",
      },
    ],
  },
  null,
  2,
);

function readJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function describePath(path: PropertyKey[]): string {
  const parts: string[] = [];
  for (let index = 0; index < path.length; index += 1) {
    const key = path[index];
    const next = path[index + 1];
    if (key === "questions" && typeof next === "number") {
      parts.push("questão " + (next + 1));
      index += 1;
    } else if (key === "options" && typeof next === "number") {
      parts.push("opção " + (next + 1));
      index += 1;
    } else if (typeof key === "string") {
      parts.push(key);
    }
  }
  return parts.join(", ");
}

function describeIssue(issue: z.core.$ZodIssue): string {
  const location = describePath(issue.path);
  return location ? location + ": " + issue.message : issue.message;
}

function fallbackMessage(): string {
  return "tem um valor inválido";
}

function parseEntry(entry: unknown, position: number): ImportedQuiz | QuizImportError[] {
  const parsed = importedQuizSchema.safeParse(entry, { error: fallbackMessage });
  if (!parsed.success) return parsed.error.issues.map((issue) => ({ position, message: describeIssue(issue) }));
  const { courseLesson, topic, ...quiz } = parsed.data;
  return { position, courseLesson, topic, quiz };
}

export function parseQuizImport(text: string): ParsedQuizImport {
  const data = readJson(text);
  if (data === undefined) return { quizzes: [], errors: [{ position: 0, message: "O texto não é um JSON válido." }] };

  const entries = Array.isArray(data) ? data : [data];
  const result: ParsedQuizImport = { quizzes: [], errors: [] };
  const seenLessons = new Set<number>();

  entries.forEach((entry, index) => {
    const parsed = parseEntry(entry, index + 1);
    if (Array.isArray(parsed)) {
      result.errors.push(...parsed);
    } else if (seenLessons.has(parsed.courseLesson)) {
      result.errors.push({ position: parsed.position, message: "a aula " + parsed.courseLesson + " aparece mais de uma vez" });
    } else {
      seenLessons.add(parsed.courseLesson);
      result.quizzes.push(parsed);
    }
  });

  return result;
}
