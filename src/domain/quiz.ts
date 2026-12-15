import { z } from "zod";

export const MIN_QUIZ_OPTIONS = 2;
export const MAX_QUIZ_OPTIONS = 4;
export const MAX_QUIZ_QUESTIONS = 50;
export const QUESTION_KINDS = ["multipla", "codigo", "lacuna"] as const;

export type QuestionKind = (typeof QUESTION_KINDS)[number];

export const QUESTION_KIND_LABELS: Record<QuestionKind, string> = {
  multipla: "Múltipla escolha",
  codigo: "O que este código imprime?",
  lacuna: "Complete a lacuna",
};

const text = (label: string, maxLength: number) =>
  z
    .string({ error: label + " precisa ser um texto" })
    .trim()
    .min(1, label + " está vazio")
    .max(maxLength, label + " passa de " + maxLength + " caracteres");

const quizOptionSchema = z.object({
  id: text("o id da opção", 40),
  text: text("o texto da opção", 500),
});

const quizQuestionSchema = z
  .object({
    id: text("o id da questão", 40),
    prompt: text("o enunciado", 2000),
    options: z
      .array(quizOptionSchema, { error: "options precisa ser uma lista" })
      .min(MIN_QUIZ_OPTIONS, "precisa de pelo menos " + MIN_QUIZ_OPTIONS + " opções")
      .max(MAX_QUIZ_OPTIONS, "pode ter no máximo " + MAX_QUIZ_OPTIONS + " opções"),
    kind: z
      .enum(QUESTION_KINDS, { error: "kind deve ser multipla, codigo ou lacuna" })
      .nullish()
      .transform((value) => value ?? "multipla"),
    code: z
      .string({ error: "o código precisa ser um texto" })
      .max(3000, "o código passa de 3000 caracteres")
      .nullish()
      .transform((value) => (value && value.trim() !== "" ? value : null)),
    correctOptionId: text("correctOptionId", 40),
    explanation: text("a explicação", 2000),
    hint: z
      .string({ error: "a dica precisa ser um texto" })
      .trim()
      .max(1000, "a dica passa de 1000 caracteres")
      .nullish()
      .transform((value) => (value ? value : null)),
  })
  .superRefine((question, context) => {
    const optionIds = question.options.map((option) => option.id);
    if (new Set(optionIds).size !== optionIds.length) {
      context.addIssue({ code: "custom", path: ["options"], message: "tem opções com o mesmo id" });
    }
    if (!optionIds.includes(question.correctOptionId)) {
      context.addIssue({
        code: "custom",
        path: ["correctOptionId"],
        message: "correctOptionId não corresponde a nenhuma opção",
      });
    }
  });

export const quizSchema = z
  .object({
    title: text("o título", 200),
    questions: z
      .array(quizQuestionSchema, { error: "questions precisa ser uma lista" })
      .min(1, "precisa de pelo menos uma questão")
      .max(MAX_QUIZ_QUESTIONS, "pode ter no máximo " + MAX_QUIZ_QUESTIONS + " questões"),
  })
  .superRefine((quiz, context) => {
    const questionIds = quiz.questions.map((question) => question.id);
    if (new Set(questionIds).size !== questionIds.length) {
      context.addIssue({ code: "custom", path: ["questions"], message: "tem questões com o mesmo id" });
    }
  });

export type Quiz = z.infer<typeof quizSchema>;
export type QuizQuestion = Quiz["questions"][number];
export type QuizOption = QuizQuestion["options"][number];
