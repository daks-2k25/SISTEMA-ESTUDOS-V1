"use server";

import { z } from "zod";
import type { ActionResult } from "@/actions/action-result";
import { runAction } from "@/actions/run-action";
import { studyDayRepository } from "@/lib/repositories";
import { MAX_QUIZ_SCORE } from "@/services/quiz";
import {
  importQuizzes as importQuizzesUseCase,
  planQuizImport,
  recordQuizScore,
  toQuizImportPreview,
  type QuizImportPreview,
} from "@/use-cases/quiz";

const MAX_IMPORT_CHARACTERS = 1_000_000;

const importSchema = z.object({ text: z.string().trim().min(1).max(MAX_IMPORT_CHARACTERS) });

const scoreSchema = z.object({
  studyDayId: z.string().min(1),
  score: z.number().int().min(0).max(MAX_QUIZ_SCORE),
});

export async function previewQuizImport(input: unknown): Promise<ActionResult<QuizImportPreview>> {
  return runAction({
    schema: importSchema,
    input,
    shouldRevalidate: false,
    handler: async (data) => toQuizImportPreview(await planQuizImport(studyDayRepository, data.text)),
  });
}

export async function importQuizzes(input: unknown): Promise<ActionResult<{ imported: number }>> {
  return runAction({
    schema: importSchema,
    input,
    handler: async (data) => ({ imported: await importQuizzesUseCase(studyDayRepository, data.text) }),
  });
}

export async function saveQuizScore(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: scoreSchema,
    input,
    handler: async (data) => {
      await recordQuizScore(studyDayRepository, data);
      return null;
    },
  });
}
