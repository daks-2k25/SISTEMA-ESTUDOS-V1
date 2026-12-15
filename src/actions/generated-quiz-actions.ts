"use server";

import { z } from "zod";
import type { ActionResult } from "@/actions/action-result";
import { runAction } from "@/actions/run-action";
import { APP_TIME_ZONE } from "@/lib/app-config";
import { createChatProvider } from "@/lib/chat-provider";
import {
  chatUsageRepository,
  generatedQuizRepository,
  kanbanCardRepository,
  quizErrorLinkRepository,
  studyDayRepository,
} from "@/lib/repositories";
import {
  importGeneratedQuizzes,
  planGeneratedQuizImport,
  submitGeneratedQuizAttempt,
  toGeneratedImportPreview,
  type AttemptResult,
  type GeneratedImportPreview,
} from "@/use-cases/generated-quizzes";
import { generateReinforcementQuiz } from "@/use-cases/quiz-cycles";

const MAX_IMPORT_CHARACTERS = 200_000;

const importSchema = z.object({ text: z.string().trim().min(1).max(MAX_IMPORT_CHARACTERS) });

const attemptSchema = z.object({
  quizId: z.string().min(1),
  answers: z.record(z.string().min(1), z.string().min(1)),
});

const quizIdSchema = z.object({ quizId: z.string().min(1) });

const quizDeps = { studyDays: studyDayRepository, generatedQuizzes: generatedQuizRepository };

export async function previewGeneratedQuizImport(input: unknown): Promise<ActionResult<GeneratedImportPreview>> {
  return runAction({
    schema: importSchema,
    input,
    shouldRevalidate: false,
    handler: async (data) => toGeneratedImportPreview(await planGeneratedQuizImport(quizDeps, data.text)),
  });
}

export async function importGeneratedQuizAction(input: unknown): Promise<ActionResult<{ imported: number }>> {
  return runAction({
    schema: importSchema,
    input,
    revalidate: "/quiz",
    handler: async (data) => ({ imported: await importGeneratedQuizzes(quizDeps, data.text) }),
  });
}

export async function submitGeneratedQuizAction(input: unknown): Promise<ActionResult<AttemptResult>> {
  return runAction({
    schema: attemptSchema,
    input,
    handler: (data) =>
      submitGeneratedQuizAttempt(
        { ...quizDeps, kanbanCards: kanbanCardRepository, errorLinks: quizErrorLinkRepository },
        data.quizId,
        data.answers,
      ),
  });
}

export async function generateReinforcementAction(input: unknown): Promise<ActionResult<{ quizId: string }>> {
  return runAction({
    schema: quizIdSchema,
    input,
    revalidate: "/kanban",
    handler: (data) =>
      generateReinforcementQuiz(
        { ...quizDeps, errorLinks: quizErrorLinkRepository, provider: createChatProvider(), usage: chatUsageRepository },
        data.quizId,
        new Date(),
        APP_TIME_ZONE,
      ),
  });
}
