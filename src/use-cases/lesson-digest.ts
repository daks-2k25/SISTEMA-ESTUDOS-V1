import {
  CHAT_BUSY_MESSAGE,
  CHAT_DAILY_LIMIT,
  CHAT_LIMIT_MESSAGE,
  CHAT_TOOLS_LOCK_MS,
  CHAT_TOOLS_TIMEOUT_MS,
  CHAT_UNAVAILABLE_MESSAGE,
} from "@/domain/chat";
import type { ChatProvider } from "@/domain/chat-provider";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import type { LessonAnalysis, LessonDigest, LessonSaveResult } from "@/domain/lesson-digest";
import type { StudyDay } from "@/domain/study-day";
import type { ChatUsageRepository } from "@/repositories/chat-repositories";
import type { ErrorNoteRepository } from "@/repositories/error-note-repository";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { GeneratedQuizRepository } from "@/repositories/generated-quiz-repositories";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { KanbanColumnRepository } from "@/repositories/kanban-column-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { GEMINI_CARD_COLOR, GEMINI_CARD_LABEL } from "@/domain/generated-quiz";
import { calendarDateKey } from "@/services/dates";
import { chooseDayNumber } from "@/services/day-selection";
import { buildDigestRequest, DIGEST_SYSTEM_INSTRUCTION, parseDigest } from "@/services/lesson-digest";
import { collectKnownPrompts, dropRepeatedQuestions } from "@/services/quiz-dedupe";
import { createFlashcard } from "@/use-cases/create-flashcard";
import { knownQuizzes } from "@/use-cases/generated-quizzes";
import { createKanbanCard } from "@/use-cases/kanban";
import { listKanbanColumns } from "@/use-cases/kanban-columns";

const UNREADABLE_MESSAGE = "A IA não conseguiu separar esta aula agora. Tente novamente.";

export interface AnalyzeDependencies {
  provider: ChatProvider;
  usage: ChatUsageRepository;
  studyDays: StudyDayRepository;
  errorNotes: ErrorNoteRepository;
  kanbanColumns: KanbanColumnRepository;
}

export interface SaveLessonDependencies {
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
  errorNotes: ErrorNoteRepository;
  generatedQuizzes: GeneratedQuizRepository;
  kanbanCards: KanbanCardRepository;
  kanbanColumns: KanbanColumnRepository;
}

export interface SaveLessonInput extends LessonDigest {
  dayNumber: number | null;
}

async function askProvider(provider: ChatProvider, request: string): Promise<string> {
  const signal = AbortSignal.timeout(CHAT_TOOLS_TIMEOUT_MS);
  let reply = "";
  try {
    const turns = [{ role: "USER" as const, content: request }];
    for await (const chunk of provider.stream({ systemInstruction: DIGEST_SYSTEM_INSTRUCTION, turns, signal })) {
      reply += chunk;
    }
  } catch {
    throw new InvalidInputError(UNREADABLE_MESSAGE);
  }
  return reply;
}

export async function analyzeLesson(
  deps: AnalyzeDependencies,
  input: { material: string; dayNumber: number | null },
  now: Date,
  timeZone: string,
): Promise<LessonAnalysis> {
  if (!deps.provider.isConfigured()) throw new InvalidInputError(CHAT_UNAVAILABLE_MESSAGE);
  const [columns, notes, days] = await Promise.all([
    listKanbanColumns(deps.kanbanColumns),
    deps.errorNotes.findAll(),
    deps.studyDays.findAll(),
  ]);
  const targetColumns = columns.filter((column) => column.id !== "FEITO");
  const knownErrors = notes.map((note) => ({ id: note.id, title: note.title, timesRepeated: note.timesRepeated }));

  const dateKey = calendarDateKey(now, timeZone);
  const claim = await deps.usage.claim(dateKey, CHAT_DAILY_LIMIT, now, new Date(now.getTime() + CHAT_TOOLS_LOCK_MS));
  if (claim === "limit") throw new InvalidInputError(CHAT_LIMIT_MESSAGE);
  if (claim === "busy") throw new InvalidInputError(CHAT_BUSY_MESSAGE);

  try {
    const reply = await askProvider(deps.provider, buildDigestRequest(input.material, targetColumns, knownErrors));
    const digest = parseDigest(reply, targetColumns, knownErrors);
    if (!digest) throw new InvalidInputError(UNREADABLE_MESSAGE);
    return {
      digest,
      columns,
      knownErrors,
      days: days.map((day) => ({ dayNumber: day.dayNumber, topic: day.topicTitle })),
      suggestedDayNumber: chooseDayNumber(input.dayNumber, days),
    };
  } finally {
    await deps.usage.release(dateKey);
  }
}

async function findRequiredDay(studyDays: StudyDayRepository, input: SaveLessonInput): Promise<StudyDay | null> {
  if (input.dayNumber === null) {
    if (input.flashcards.length > 0 || input.quiz) throw new InvalidInputError("Escolha o dia para salvar flashcards e quiz.");
    return null;
  }
  const day = (await studyDays.findAll()).find((item) => item.dayNumber === input.dayNumber);
  if (!day) throw new NotFoundError("Dia de estudo");
  return day;
}

async function assertColumnsExist(columns: KanbanColumnRepository, input: SaveLessonInput): Promise<void> {
  const ids = new Set((await listKanbanColumns(columns)).map((column) => column.id));
  if (input.cards.some((card) => !ids.has(card.column))) {
    throw new InvalidInputError("Uma das colunas escolhidas não existe mais. Escolha outra.");
  }
}

async function saveFlashcards(deps: SaveLessonDependencies, input: SaveLessonInput, day: StudyDay, now: Date): Promise<number> {
  const known = new Set((await deps.flashcards.findByStudyDayId(day.id)).map((card) => card.question));
  let created = 0;
  for (const item of input.flashcards) {
    if (known.has(item.question)) continue;
    await createFlashcard(deps, { ...item, studyDayId: day.id, codeExample: "" }, now);
    known.add(item.question);
    created += 1;
  }
  return created;
}

async function saveErrors(deps: SaveLessonDependencies, input: SaveLessonInput, day: StudyDay | null) {
  let newErrors = 0;
  let repeatedErrors = 0;
  for (const { repeatsErrorId, ...fields } of input.errors) {
    if (repeatsErrorId && (await deps.errorNotes.findById(repeatsErrorId))) {
      await deps.errorNotes.incrementRepeated(repeatsErrorId);
      repeatedErrors += 1;
    } else {
      await deps.errorNotes.create({ ...fields, studyDayId: day?.id ?? null, courseLesson: day?.courseLesson ?? null });
      newErrors += 1;
    }
  }
  return { newErrors, repeatedErrors };
}

async function saveQuiz(deps: SaveLessonDependencies, input: SaveLessonInput, day: StudyDay) {
  if (!input.quiz) return { quizQuestions: 0, skippedQuizQuestions: 0 };
  const deduped = dropRepeatedQuestions(input.quiz, collectKnownPrompts(await knownQuizzes(deps)));
  if (!deduped.quiz) return { quizQuestions: 0, skippedQuizQuestions: input.quiz.questions.length };
  await deps.generatedQuizzes.create({
    studyDayId: day.id,
    kind: "EXTRA",
    topic: day.topicTitle,
    title: deduped.quiz.title,
    quiz: deduped.quiz,
    sourceQuizId: null,
  });
  return { quizQuestions: deduped.quiz.questions.length, skippedQuizQuestions: deduped.repeated };
}

export async function saveLesson(deps: SaveLessonDependencies, input: SaveLessonInput, now: Date): Promise<LessonSaveResult> {
  const day = await findRequiredDay(deps.studyDays, input);
  await assertColumnsExist(deps.kanbanColumns, input);

  for (const card of input.cards) {
    await createKanbanCard(
      deps.kanbanCards,
      {
        title: card.title,
        description: card.description,
        referenceUrl: null,
        sectionKey: null,
        label: GEMINI_CARD_LABEL,
        labelColor: GEMINI_CARD_COLOR,
      },
      card.column,
      day ? { studyDayId: day.id, sourceLesson: day.courseLesson } : undefined,
    );
  }
  const flashcards = day ? await saveFlashcards(deps, input, day, now) : 0;
  const errors = await saveErrors(deps, input, day);
  const quiz = day ? await saveQuiz(deps, input, day) : { quizQuestions: 0, skippedQuizQuestions: 0 };

  return {
    cards: input.cards.length,
    flashcards,
    skippedFlashcards: input.flashcards.length - flashcards,
    ...errors,
    ...quiz,
  };
}
