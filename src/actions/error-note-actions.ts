"use server";

import type { ActionResult } from "@/actions/action-result";
import { errorNoteIdSchema, registerErrorSchema } from "@/actions/error-note-schemas";
import { runAction } from "@/actions/run-action";
import { errorNoteRepository, flashcardRepository, studyDayRepository } from "@/lib/repositories";
import {
  registerErrorNote,
  repeatErrorNote,
  turnErrorIntoFlashcard,
  type ErrorFlashcardResult,
} from "@/use-cases/error-notes";

const ERRORS_PATH = "/erros";

export async function registerError(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: registerErrorSchema,
    input,
    revalidate: ERRORS_PATH,
    handler: async (data) => {
      await registerErrorNote({ errorNotes: errorNoteRepository, studyDays: studyDayRepository }, data);
      return null;
    },
  });
}

export async function repeatError(input: unknown): Promise<ActionResult<{ timesRepeated: number }>> {
  return runAction({
    schema: errorNoteIdSchema,
    input,
    revalidate: ERRORS_PATH,
    handler: async (data) => {
      const note = await repeatErrorNote(errorNoteRepository, data.errorNoteId);
      return { timesRepeated: note.timesRepeated };
    },
  });
}

export async function errorToFlashcard(input: unknown): Promise<ActionResult<ErrorFlashcardResult>> {
  return runAction({
    schema: errorNoteIdSchema,
    input,
    handler: (data) =>
      turnErrorIntoFlashcard(
        { errorNotes: errorNoteRepository, studyDays: studyDayRepository, flashcards: flashcardRepository },
        data.errorNoteId,
        new Date(),
      ),
  });
}
