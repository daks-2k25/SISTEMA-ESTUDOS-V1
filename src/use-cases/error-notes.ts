import { InvalidInputError, NotFoundError } from "@/domain/errors";
import {
  FREQUENT_ERRORS_LIMIT,
  type ErrorNote,
  type ErrorNoteFields,
  type ErrorNoteFilter,
} from "@/domain/error-note";
import type { StudyDay } from "@/domain/study-day";
import type { ErrorNoteRepository } from "@/repositories/error-note-repository";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { buildErrorFlashcard, rankFrequentErrors, type RankedError } from "@/services/error-notes";

export interface ErrorNoteRepositories {
  errorNotes: ErrorNoteRepository;
  studyDays: StudyDayRepository;
}

export interface ErrorFlashcardRepositories extends ErrorNoteRepositories {
  flashcards: FlashcardRepository;
}

export interface RegisterErrorInput extends ErrorNoteFields {
  studyDayId: string | null;
  courseLesson: number | null;
}

export interface ErrorNotebook {
  notes: ErrorNote[];
  ranking: RankedError[];
}

export interface ErrorFlashcardResult {
  flashcardId: string;
  created: boolean;
}

async function findLinkedDay(studyDays: StudyDayRepository, input: RegisterErrorInput): Promise<StudyDay | null> {
  if (input.studyDayId) {
    const day = await studyDays.findById(input.studyDayId);
    if (!day) throw new NotFoundError("Dia de estudo");
    return day;
  }
  if (input.courseLesson === null) return null;
  const days = await studyDays.findSummaries();
  const summary = days.find((day) => day.courseLesson === input.courseLesson);
  return summary ? studyDays.findById(summary.id) : null;
}

export async function getErrorNotebook(
  repository: ErrorNoteRepository,
  filter: ErrorNoteFilter,
): Promise<ErrorNotebook> {
  const [notes, all] = await Promise.all([repository.findMany(filter), repository.findAll()]);
  return { notes, ranking: rankFrequentErrors(all, FREQUENT_ERRORS_LIMIT) };
}

export async function registerErrorNote(
  repositories: ErrorNoteRepositories,
  input: RegisterErrorInput,
): Promise<ErrorNote> {
  const day = await findLinkedDay(repositories.studyDays, input);
  return repositories.errorNotes.create({
    title: input.title,
    description: input.description,
    category: input.category,
    codeWrong: input.codeWrong,
    codeRight: input.codeRight,
    studyDayId: day?.id ?? null,
    courseLesson: day?.courseLesson ?? input.courseLesson,
  });
}

async function requireNote(repository: ErrorNoteRepository, id: string): Promise<ErrorNote> {
  const note = await repository.findById(id);
  if (!note) throw new NotFoundError("Erro");
  return note;
}

export async function repeatErrorNote(repository: ErrorNoteRepository, id: string): Promise<ErrorNote> {
  await requireNote(repository, id);
  return repository.incrementRepeated(id);
}

export async function turnErrorIntoFlashcard(
  repositories: ErrorFlashcardRepositories,
  id: string,
  now: Date,
): Promise<ErrorFlashcardResult> {
  const note = await requireNote(repositories.errorNotes, id);
  if (note.flashcardId) return { flashcardId: note.flashcardId, created: false };

  const day = await findLinkedDay(repositories.studyDays, { ...note });
  if (!day) throw new InvalidInputError("Ligue o erro a uma aula ou dia para ele virar flashcard.");

  const flashcard = await repositories.flashcards.create(
    buildErrorFlashcard(note, { studyDayId: day.id, moduleTitle: day.moduleTitle }, now),
  );
  await repositories.errorNotes.linkFlashcard(note.id, flashcard.id);
  return { flashcardId: flashcard.id, created: true };
}

export interface ErrorFormPrefill {
  studyDayId: string;
  dayNumber: number;
  courseLesson: number | null;
}

export async function getErrorFormPrefill(
  repository: StudyDayRepository,
  dayNumber: number | null,
): Promise<ErrorFormPrefill | null> {
  if (dayNumber === null) return null;
  const day = (await repository.findSummaries()).find((summary) => summary.dayNumber === dayNumber);
  return day ? { studyDayId: day.id, dayNumber: day.dayNumber, courseLesson: day.courseLesson } : null;
}
