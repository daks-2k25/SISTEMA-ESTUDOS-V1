"use server";

import { z } from "zod";
import type { ActionResult } from "@/actions/action-result";
import { runAction } from "@/actions/run-action";
import { APP_TIME_ZONE } from "@/lib/app-config";
import { createChatProvider } from "@/lib/chat-provider";
import {
  chatUsageRepository,
  flashcardRepository,
  generatedQuizRepository,
  kanbanCardRepository,
  quizErrorLinkRepository,
  studyDayRepository,
} from "@/lib/repositories";
import type { FlashcardSuggestion } from "@/services/error-flashcard-suggestion";
import { dismissErrorFlashcard, saveErrorFlashcard, suggestErrorFlashcard } from "@/use-cases/error-flashcards";

const cardId = z.string().min(1);

const suggestSchema = z.object({ cardId, avoid: z.string().max(500).nullable() });
const saveSchema = z.object({
  cardId,
  question: z.string().trim().min(3).max(500),
  answer: z.string().trim().min(1).max(4000),
});
const dismissSchema = z.object({ cardId });
const passSchema = z.object({ flashcardId: z.string().min(1) });

export async function suggestErrorFlashcardAction(input: unknown): Promise<ActionResult<FlashcardSuggestion>> {
  return runAction({
    schema: suggestSchema,
    input,
    shouldRevalidate: false,
    handler: (data) =>
      suggestErrorFlashcard(
        {
          errorLinks: quizErrorLinkRepository,
          kanbanCards: kanbanCardRepository,
          provider: createChatProvider(),
          usage: chatUsageRepository,
        },
        data,
        new Date(),
        APP_TIME_ZONE,
      ),
  });
}

export async function saveErrorFlashcardAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: saveSchema,
    input,
    handler: async (data) => {
      await saveErrorFlashcard(
        {
          errorLinks: quizErrorLinkRepository,
          generatedQuizzes: generatedQuizRepository,
          studyDays: studyDayRepository,
          flashcards: flashcardRepository,
        },
        data,
        new Date(),
      );
      return null;
    },
  });
}

export async function dismissErrorFlashcardAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: dismissSchema,
    input,
    handler: async (data) => {
      await dismissErrorFlashcard(quizErrorLinkRepository, data.cardId);
      return null;
    },
  });
}

export async function passErrorFlashcardAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: passSchema,
    input,
    revalidate: "/kanban",
    handler: async (data) => {
      await quizErrorLinkRepository.markFlashcardPassed(data.flashcardId, new Date());
      return null;
    },
  });
}
