import { z } from "zod";
import { CHAT_ROLES } from "@/domain/chat";
import { GENERATED_QUIZ_KINDS } from "@/domain/generated-quiz";
import { ERROR_CATEGORY_IDS } from "@/domain/error-note";
import { IDEA_CATEGORY_IDS, IDEA_COLUMN_IDS, IDEA_PRIORITY_IDS } from "@/domain/idea";
import { PROMPT_CATEGORY_IDS } from "@/domain/prompt";
import { LABEL_COLORS } from "@/domain/kanban";
import { quizSchema } from "@/domain/quiz";
import { STUDY_DAY_KINDS } from "@/domain/study-day-kind";

const dateSchema = z.iso.datetime({ offset: true }).transform((value) => new Date(value));
const idSchema = z.string().min(1);
const nullableText = z.string().nullable();
const nullableInt = z.number().int().nullable();

const checklistTaskSchema = z.object({
  id: idSchema,
  label: z.string(),
  done: z.boolean(),
  isCustom: z.boolean(),
});

const studyDaySchema = z.object({
  id: idSchema,
  dayNumber: z.number().int().positive(),
  scheduledDate: dateSchema,
  sectionTitle: z.string(),
  kind: z.enum(STUDY_DAY_KINDS),
  courseLesson: nullableInt,
  moduleTitle: z.string(),
  topicTitle: z.string(),
  summaryContent: z.string(),
  keyTakeaways: z.array(z.string()),
  checklistTasks: z.array(checklistTaskSchema),
  isCompleted: z.boolean(),
  completedAt: dateSchema.nullable(),
  minutesStudied: z.number().int().min(0),
  notes: nullableText,
  quizScore: nullableInt,
  difficulties: nullableText,
  quizContent: quizSchema.nullable().default(null),
});

const flashcardSchema = z.object({
  id: idSchema,
  studyDayId: idSchema,
  moduleTitle: z.string(),
  question: z.string(),
  answer: z.string(),
  codeExample: nullableText,
  nextReviewAt: dateSchema,
  intervalDays: z.number().int(),
  easeFactor: z.number(),
  repetitions: z.number().int(),
});

const challengeSchema = z.object({
  id: idSchema,
  studyDayId: idSchema,
  title: z.string(),
  description: z.string(),
  starterCode: nullableText,
  hint: z.string(),
  solutionCode: z.string(),
  isCompleted: z.boolean(),
  userCode: nullableText,
});

const kanbanOriginSchema = z.object({
  studyDayId: idSchema,
  dayNumber: z.number().int(),
  sourceLesson: nullableInt,
});

const kanbanCardSchema = z.object({
  id: idSchema,
  title: z.string(),
  description: nullableText,
  referenceUrl: nullableText,
  sectionKey: nullableText,
  label: nullableText,
  labelColor: z.enum(LABEL_COLORS).nullable(),
  column: z.string().min(1),
  position: z.number().int().min(0),
  origin: kanbanOriginSchema.nullable().default(null),
});

const kanbanColumnSchema = z.object({
  id: idSchema,
  label: z.string().min(1),
  position: z.number().int().min(0),
});

const sectionWorkSchema = z.object({
  sectionNumber: z.number().int().positive(),
  title: z.string(),
  summary: z.string(),
  repoUrl: nullableText,
  delivered: z.boolean(),
  grade: nullableInt,
});

const studyActivitySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  flashcardsReviewed: z.number().int().min(0),
  minutesLogged: z.number().int().min(0),
  dayCompleted: z.boolean(),
});

const errorNoteSchema = z.object({
  id: idSchema,
  studyDayId: idSchema.nullable(),
  dayNumber: nullableInt,
  courseLesson: nullableInt,
  title: z.string(),
  description: z.string(),
  category: z.enum(ERROR_CATEGORY_IDS),
  codeWrong: nullableText,
  codeRight: nullableText,
  timesRepeated: z.number().int().min(1),
  flashcardId: idSchema.nullable(),
  createdAt: dateSchema,
});

const ideaCardSchema = z.object({
  id: idSchema,
  title: z.string(),
  detail: nullableText,
  category: z.enum(IDEA_CATEGORY_IDS),
  priority: z.enum(IDEA_PRIORITY_IDS),
  column: z.enum(IDEA_COLUMN_IDS),
  position: z.number().int().min(0),
  createdAt: dateSchema,
});

const promptSchema = z.object({
  id: idSchema,
  title: z.string(),
  description: nullableText,
  content: z.string(),
  category: z.enum(PROMPT_CATEGORY_IDS),
  favorite: z.boolean(),
  uses: z.number().int().min(0),
  createdAt: dateSchema,
  updatedAt: dateSchema,
});

const chatAssistantSchema = z.object({
  id: idSchema,
  name: z.string(),
  description: nullableText,
  instruction: z.string(),
  useDayContext: z.boolean(),
  attachCourseSummary: z.boolean(),
  historyLimit: z.number().int(),
  quizGenerator: z.boolean().default(false),
  position: z.number().int(),
  createdAt: dateSchema,
});

const chatThreadSchema = z.object({
  id: idSchema,
  title: z.string(),
  assistantId: idSchema.nullable(),
  assistantName: z.string(),
  createdAt: dateSchema,
  updatedAt: dateSchema,
});

const chatMessageSchema = z.object({
  id: idSchema,
  threadId: idSchema,
  role: z.enum(CHAT_ROLES),
  content: z.string(),
  createdAt: dateSchema,
});

const generatedQuizSchema = z.object({
  id: idSchema,
  studyDayId: idSchema,
  kind: z.enum(GENERATED_QUIZ_KINDS),
  topic: z.string(),
  title: z.string(),
  quiz: quizSchema,
  sourceQuizId: idSchema.nullable(),
  bestScore: nullableInt,
  attempts: z.number().int().min(0),
  createdAt: dateSchema,
});

const quizQuestionResultSchema = z.object({
  id: idSchema,
  quizId: idSchema,
  questionId: idSchema,
  prompt: z.string(),
  correct: z.boolean(),
  chosenOptionId: z.string(),
  attempt: z.number().int().min(1),
  createdAt: dateSchema,
});

const quizErrorLinkSchema = z.object({
  id: idSchema,
  cardId: idSchema,
  quizId: idSchema,
  questionId: idSchema,
  flashcardId: idSchema.nullable().default(null),
  flashcardPassedAt: dateSchema.nullable().default(null),
  flashcardDismissed: z.boolean().default(false),
});

const baseBackupSchema = z.object({
  exportedAt: z.iso.datetime({ offset: true }),
  studyDays: z.array(studyDaySchema),
  flashcards: z.array(flashcardSchema),
  challenges: z.array(challengeSchema),
});

const versionOneSchema = baseBackupSchema.extend({ version: z.literal(1) });

const versionTwoSchema = baseBackupSchema.extend({
  version: z.literal(2),
  kanbanCards: z.array(kanbanCardSchema),
  sectionWorks: z.array(sectionWorkSchema),
});

const versionThreeSchema = versionTwoSchema.extend({
  version: z.literal(3),
  studyActivities: z.array(studyActivitySchema),
});

const versionFourSchema = versionThreeSchema.extend({
  version: z.literal(4),
  errorNotes: z.array(errorNoteSchema),
});

const versionFiveSchema = versionFourSchema.extend({
  version: z.literal(5),
  ideaCards: z.array(ideaCardSchema),
  prompts: z.array(promptSchema),
});

const versionSixSchema = versionFiveSchema.extend({
  version: z.literal(6),
  chatAssistants: z.array(chatAssistantSchema),
  chatThreads: z.array(chatThreadSchema),
  chatMessages: z.array(chatMessageSchema),
});

const versionSevenSchema = versionSixSchema.extend({
  version: z.literal(7),
  generatedQuizzes: z.array(generatedQuizSchema),
  quizQuestionResults: z.array(quizQuestionResultSchema),
  quizErrorLinks: z.array(quizErrorLinkSchema),
  kanbanColumns: z.array(kanbanColumnSchema).nullable().default(null),
});

export const backupFileSchema = z.discriminatedUnion("version", [
  versionOneSchema,
  versionTwoSchema,
  versionThreeSchema,
  versionFourSchema,
  versionFiveSchema,
  versionSixSchema,
  versionSevenSchema,
]);

export type BackupFile = z.infer<typeof backupFileSchema>;
