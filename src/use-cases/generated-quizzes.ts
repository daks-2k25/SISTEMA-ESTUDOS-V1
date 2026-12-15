import { InvalidInputError, NotFoundError } from "@/domain/errors";
import type { GeneratedQuiz } from "@/domain/generated-quiz";
import type { Quiz } from "@/domain/quiz";
import type { GeneratedQuizRepository, QuizErrorLinkRepository } from "@/repositories/generated-quiz-repositories";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { calculateQuizScore } from "@/services/quiz-session";
import { buildErrorCardFields } from "@/services/quiz-error-cards";
import { collectKnownPrompts, dropRepeatedQuestions } from "@/services/quiz-dedupe";
import { parseQuizImport, type QuizImportError } from "@/services/quiz-import";

const KANBAN_START_COLUMN = "PARA_ESTUDAR";
const DONE_COLUMN = "FEITO";

export interface GeneratedQuizDependencies {
  studyDays: StudyDayRepository;
  generatedQuizzes: GeneratedQuizRepository;
}

export interface AttemptDependencies extends GeneratedQuizDependencies {
  kanbanCards: KanbanCardRepository;
  errorLinks: QuizErrorLinkRepository;
}

export interface GeneratedImportItem {
  position: number;
  courseLesson: number;
  dayNumber: number;
  studyDayId: string;
  title: string;
  topic: string;
  questionCount: number;
  repeatedCount: number;
  quiz: Quiz;
}

export interface GeneratedImportPlan {
  ready: GeneratedImportItem[];
  errors: QuizImportError[];
}

export type GeneratedImportPreview = {
  ready: Array<Omit<GeneratedImportItem, "quiz" | "studyDayId">>;
  errors: QuizImportError[];
};

export interface AttemptResult {
  score: number;
  correct: number;
  total: number;
  cardsCreated: number;
}

export async function knownQuizzes(deps: GeneratedQuizDependencies): Promise<Quiz[]> {
  const [days, generated] = await Promise.all([deps.studyDays.findWithQuiz(), deps.generatedQuizzes.findAll()]);
  return [...days.flatMap((day) => (day.quizContent ? [day.quizContent] : [])), ...generated.map((item) => item.quiz)];
}

export async function planGeneratedQuizImport(deps: GeneratedQuizDependencies, text: string): Promise<GeneratedImportPlan> {
  const parsed = parseQuizImport(text);
  const [days, known] = await Promise.all([deps.studyDays.findAll(), knownQuizzes(deps)]);
  const knownPrompts = collectKnownPrompts(known);
  const plan: GeneratedImportPlan = { ready: [], errors: [...parsed.errors] };

  for (const item of parsed.quizzes) {
    const day = days.find((candidate) => candidate.courseLesson === item.courseLesson);
    if (!day) {
      plan.errors.push({ position: item.position, message: "não existe dia com a aula " + item.courseLesson });
      continue;
    }
    const deduped = dropRepeatedQuestions(item.quiz, knownPrompts);
    if (!deduped.quiz) {
      plan.errors.push({ position: item.position, message: "todas as perguntas já existem em outros quizzes" });
      continue;
    }
    plan.ready.push({
      position: item.position,
      courseLesson: item.courseLesson,
      dayNumber: day.dayNumber,
      studyDayId: day.id,
      title: deduped.quiz.title,
      topic: item.topic ?? deduped.quiz.title,
      questionCount: deduped.quiz.questions.length,
      repeatedCount: deduped.repeated,
      quiz: deduped.quiz,
    });
  }

  plan.errors.sort((first, second) => first.position - second.position);
  return plan;
}

export function toGeneratedImportPreview(plan: GeneratedImportPlan): GeneratedImportPreview {
  return {
    ready: plan.ready.map((item) => ({
      position: item.position,
      courseLesson: item.courseLesson,
      dayNumber: item.dayNumber,
      title: item.title,
      topic: item.topic,
      questionCount: item.questionCount,
      repeatedCount: item.repeatedCount,
    })),
    errors: plan.errors,
  };
}

export async function importGeneratedQuizzes(deps: GeneratedQuizDependencies, text: string): Promise<number> {
  const plan = await planGeneratedQuizImport(deps, text);
  if (plan.ready.length === 0) throw new InvalidInputError("Nenhum quiz válido para importar.");
  for (const item of plan.ready) {
    await deps.generatedQuizzes.create({
      studyDayId: item.studyDayId,
      kind: "EXTRA",
      topic: item.topic,
      title: item.title,
      quiz: item.quiz,
      sourceQuizId: null,
    });
  }
  return plan.ready.length;
}

export async function listGeneratedQuizzes(deps: GeneratedQuizDependencies): Promise<GeneratedQuiz[]> {
  return deps.generatedQuizzes.findAll();
}

export async function getGeneratedQuiz(deps: GeneratedQuizDependencies, id: string) {
  const quiz = await deps.generatedQuizzes.findById(id);
  if (!quiz) return null;
  const day = await deps.studyDays.findById(quiz.studyDayId);
  return day ? { quiz, day } : null;
}

function validateAnswers(quiz: Quiz, answers: Record<string, string>): void {
  for (const question of quiz.questions) {
    const chosen = answers[question.id];
    if (!chosen || !question.options.some((option) => option.id === chosen)) {
      throw new InvalidInputError("Responda todas as perguntas antes de enviar.");
    }
  }
}

async function createErrorCards(deps: AttemptDependencies, generated: GeneratedQuiz, wrongIds: string[], lesson: number | null): Promise<number> {
  const links = await deps.errorLinks.findByQuizId(generated.id);
  let created = 0;
  for (const questionId of wrongIds) {
    const hasPending = links.some((link) => link.questionId === questionId && link.column !== DONE_COLUMN);
    const question = generated.quiz.questions.find((item) => item.id === questionId);
    if (hasPending || !question) continue;
    const position = await deps.kanbanCards.countInColumn(KANBAN_START_COLUMN);
    const card = await deps.kanbanCards.create(buildErrorCardFields(question), KANBAN_START_COLUMN, position, {
      studyDayId: generated.studyDayId,
      sourceLesson: lesson,
    });
    await deps.errorLinks.create({ cardId: card.id, quizId: generated.id, questionId });
    created += 1;
  }
  return created;
}

export async function submitGeneratedQuizAttempt(
  deps: AttemptDependencies,
  quizId: string,
  answers: Record<string, string>,
): Promise<AttemptResult> {
  const generated = await deps.generatedQuizzes.findById(quizId);
  if (!generated) throw new NotFoundError("Quiz");
  validateAnswers(generated.quiz, answers);

  const attempt = generated.attempts + 1;
  const results = generated.quiz.questions.map((question) => ({
    quizId,
    questionId: question.id,
    prompt: question.prompt,
    correct: question.correctOptionId === answers[question.id],
    chosenOptionId: answers[question.id],
    attempt,
  }));
  const correct = results.filter((result) => result.correct).length;
  const score = calculateQuizScore(correct, results.length);

  await deps.generatedQuizzes.registerAttempt(quizId, score, results);

  const day = await deps.studyDays.findById(generated.studyDayId);
  if (day && score > (day.quizScore ?? -1)) {
    await deps.studyDays.updateReflection(day.id, { quizScore: score, difficulties: day.difficulties });
  }
  const wrongIds = results.filter((result) => !result.correct).map((result) => result.questionId);
  const cardsCreated = await createErrorCards(deps, generated, wrongIds, day?.courseLesson ?? null);

  return { score, correct, total: results.length, cardsCreated };
}
