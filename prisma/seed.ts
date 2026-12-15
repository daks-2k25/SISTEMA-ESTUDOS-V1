import "./env-setup";
import { prisma } from "@/lib/prisma";
import { PrismaStudyDayRepository } from "@/repositories/prisma-study-day-repository";
import { PrismaFlashcardRepository } from "@/repositories/prisma-flashcard-repository";
import { PrismaDailyChallengeRepository } from "@/repositories/prisma-daily-challenge-repository";
import { PrismaSectionWorkRepository } from "@/repositories/prisma-section-work-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { DailyChallengeRepository } from "@/repositories/daily-challenge-repository";
import type { NewFlashcard } from "@/domain/flashcard";
import type { ChecklistTask, StudyDay } from "@/domain/study-day";
import { syncTemplateTasks } from "@/services/checklist";
import {
  calendarDateFrom,
  completionTimeFrom,
  scheduledDateFor,
  studiedDateFor,
} from "./seed-data/config";
import { seedPlan } from "./seed-data";
import { PrismaChatAssistantRepository } from "@/repositories/prisma-chat-assistant-repository";
import { restoreDefaultChatAssistants } from "@/use-cases/chat-assistants";
import { SECTION_WORKS } from "./seed-data/section-works";
import type { SeedPlanDay } from "./seed-data/types";

interface SeedRepositories {
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
  challenges: DailyChallengeRepository;
}

interface StudiedDates {
  scheduledDate: Date;
  completedAt: Date;
}

function studiedDatesFor(day: SeedPlanDay, now: Date): StudiedDates | null {
  const studiedOn = studiedDateFor(day.courseLesson);
  if (!studiedOn) return null;
  return {
    scheduledDate: calendarDateFrom(studiedOn),
    completedAt: completionTimeFrom(studiedOn, now),
  };
}

async function applyStudiedDates(
  studyDays: StudyDayRepository,
  studyDayId: string,
  dates: StudiedDates,
): Promise<void> {
  await studyDays.updateCompletion(studyDayId, { isCompleted: true, completedAt: dates.completedAt });
  await studyDays.updateScheduledDates([{ id: studyDayId, scheduledDate: dates.scheduledDate }]);
}

function buildChecklist(day: SeedPlanDay, done: boolean): ChecklistTask[] {
  return day.tasks.map((label, index) => ({
    id: "dia-" + day.dayNumber + "-tarefa-" + (index + 1),
    label,
    done,
    isCustom: false,
  }));
}

async function syncChecklist(
  studyDays: StudyDayRepository,
  studyDay: StudyDay,
  template: ChecklistTask[],
): Promise<void> {
  const synced = syncTemplateTasks(studyDay.checklistTasks, template);
  if (JSON.stringify(synced) !== JSON.stringify(studyDay.checklistTasks)) {
    await studyDays.updateChecklist(studyDay.id, synced);
  }
}

function questionsUsedOnce(plan: SeedPlanDay[]): Set<string> {
  const counts = new Map<string, number>();
  for (const card of plan.flatMap((day) => day.flashcards)) {
    counts.set(card.question, (counts.get(card.question) ?? 0) + 1);
  }
  return new Set([...counts.entries()].filter(([, count]) => count === 1).map(([question]) => question));
}

async function placeFlashcards(
  flashcards: FlashcardRepository,
  studyDayId: string,
  cards: NewFlashcard[],
  movableQuestions: Set<string>,
): Promise<void> {
  const existing = await flashcards.findByQuestions(cards.map((card) => card.question));
  const missing: NewFlashcard[] = [];

  for (const card of cards) {
    const sameQuestion = existing.filter((item) => item.question === card.question);
    if (sameQuestion.some((item) => item.studyDayId === studyDayId)) continue;
    const elsewhere = movableQuestions.has(card.question) ? sameQuestion[0] : undefined;
    if (elsewhere) await flashcards.reassign(elsewhere.id, studyDayId, card.moduleTitle);
    else missing.push(card);
  }

  await flashcards.createMany(missing);
}

async function seedDay(
  repositories: SeedRepositories,
  day: SeedPlanDay,
  now: Date,
  movableQuestions: Set<string>,
): Promise<void> {
  const studiedDates = studiedDatesFor(day, now);
  const studied = studiedDates !== null;
  const scheduledDate = studiedDates?.scheduledDate ?? scheduledDateFor(day.dayNumber);

  const studyDay = await repositories.studyDays.upsertByDayNumber({
    dayNumber: day.dayNumber,
    scheduledDate,
    sectionTitle: day.sectionTitle,
    kind: day.kind,
    courseLesson: day.courseLesson,
    moduleTitle: day.moduleTitle,
    topicTitle: day.topicTitle,
    summaryContent: day.summaryContent,
    keyTakeaways: day.keyTakeaways,
    checklistTasks: buildChecklist(day, studied),
    isCompleted: studied,
    completedAt: studiedDates?.completedAt ?? null,
  });

  if (studiedDates && studyDay.isCompleted) {
    await applyStudiedDates(repositories.studyDays, studyDay.id, studiedDates);
  }

  if (!studyDay.isCompleted) {
    await syncChecklist(repositories.studyDays, studyDay, buildChecklist(day, false));
  }

  await placeFlashcards(
    repositories.flashcards,
    studyDay.id,
    day.flashcards.map((card) => ({
      studyDayId: studyDay.id,
      moduleTitle: day.moduleTitle,
      question: card.question,
      answer: card.answer,
      codeExample: card.codeExample ?? null,
      nextReviewAt: studied ? now : scheduledDate,
    })),
    movableQuestions,
  );

  await repositories.challenges.syncForStudyDay(
    studyDay.id,
    day.challenges.map((challenge) => ({
      studyDayId: studyDay.id,
      title: challenge.title,
      description: challenge.description,
      starterCode: challenge.starterCode ?? null,
      hint: challenge.hint,
      solutionCode: challenge.solutionCode,
    })),
  );
}

async function main(): Promise<void> {
  const repositories: SeedRepositories = {
    studyDays: new PrismaStudyDayRepository(prisma),
    flashcards: new PrismaFlashcardRepository(prisma),
    challenges: new PrismaDailyChallengeRepository(prisma),
  };
  const now = new Date();
  const movableQuestions = questionsUsedOnce(seedPlan);

  for (const day of seedPlan) {
    await seedDay(repositories, day, now, movableQuestions);
  }

  const sectionWorks = new PrismaSectionWorkRepository(prisma);
  for (const work of SECTION_WORKS) {
    await sectionWorks.upsertContent(work);
  }

  const addedAssistants = await restoreDefaultChatAssistants(new PrismaChatAssistantRepository(prisma));

  const totals = {
    dias: await repositories.studyDays.count(),
    flashcards: await repositories.flashcards.count(),
    desafios: await repositories.challenges.count(),
    trabalhos: (await sectionWorks.findAll()).length,
    assistentesDoChat: addedAssistants.length,
  };
  console.log("Seed concluído:", totals);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
