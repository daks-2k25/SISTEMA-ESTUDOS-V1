"use server";

import { z } from "zod";
import type { ActionResult } from "@/actions/action-result";
import { runAction } from "@/actions/run-action";
import {
  ERROR_CATEGORY_IDS,
  ERROR_CODE_MAX_LENGTH,
  ERROR_DESCRIPTION_MAX_LENGTH,
  ERROR_TITLE_MAX_LENGTH,
} from "@/domain/error-note";
import { CARD_TITLE_MAX_LENGTH } from "@/domain/kanban";
import { DIGEST_SECTION_LIMIT, type LessonAnalysis, type LessonSaveResult } from "@/domain/lesson-digest";
import { quizSchema } from "@/domain/quiz";
import { APP_TIME_ZONE } from "@/lib/app-config";
import { createChatProvider } from "@/lib/chat-provider";
import {
  chatUsageRepository,
  errorNoteRepository,
  flashcardRepository,
  generatedQuizRepository,
  kanbanCardRepository,
  kanbanColumnRepository,
  studyDayRepository,
} from "@/lib/repositories";
import { analyzeLesson, saveLesson } from "@/use-cases/lesson-digest";

const dayNumber = z.number().int().positive().nullable();

const analyzeSchema = z.object({
  material: z.string().trim().min(1).max(120_000),
  dayNumber,
});

const code = z.string().max(ERROR_CODE_MAX_LENGTH).nullable();

const saveSchema = z.object({
  dayNumber,
  cards: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(CARD_TITLE_MAX_LENGTH),
        description: z.string().max(4000).nullable(),
        column: z.string().min(1),
      }),
    )
    .max(DIGEST_SECTION_LIMIT),
  flashcards: z
    .array(z.object({ question: z.string().trim().min(1).max(500), answer: z.string().trim().min(1).max(4000) }))
    .max(DIGEST_SECTION_LIMIT),
  errors: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(ERROR_TITLE_MAX_LENGTH),
        description: z.string().trim().min(1).max(ERROR_DESCRIPTION_MAX_LENGTH),
        category: z.enum(ERROR_CATEGORY_IDS),
        codeWrong: code,
        codeRight: code,
        repeatsErrorId: z.string().min(1).nullable(),
      }),
    )
    .max(DIGEST_SECTION_LIMIT),
  quiz: quizSchema.nullable(),
});

export async function analyzeLessonAction(input: unknown): Promise<ActionResult<LessonAnalysis>> {
  return runAction({
    schema: analyzeSchema,
    input,
    shouldRevalidate: false,
    handler: (data) =>
      analyzeLesson(
        {
          provider: createChatProvider(),
          usage: chatUsageRepository,
          studyDays: studyDayRepository,
          errorNotes: errorNoteRepository,
          kanbanColumns: kanbanColumnRepository,
        },
        data,
        new Date(),
        APP_TIME_ZONE,
      ),
  });
}

export async function saveLessonAction(input: unknown): Promise<ActionResult<LessonSaveResult>> {
  return runAction({
    schema: saveSchema,
    input,
    handler: (data) =>
      saveLesson(
        {
          studyDays: studyDayRepository,
          flashcards: flashcardRepository,
          errorNotes: errorNoteRepository,
          generatedQuizzes: generatedQuizRepository,
          kanbanCards: kanbanCardRepository,
          kanbanColumns: kanbanColumnRepository,
        },
        data,
        new Date(),
      ),
  });
}
