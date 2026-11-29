import { InvalidInputError, NotFoundError } from "@/domain/errors";
import type { Quiz } from "@/domain/quiz";
import type { StudyDayKind } from "@/domain/study-day-kind";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { MAX_QUIZ_SCORE } from "@/services/quiz";
import { parseQuizImport, type QuizImportError } from "@/services/quiz-import";

export interface QuizImportItem {
  position: number;
  courseLesson: number;
  dayNumber: number;
  studyDayId: string;
  title: string;
  questionCount: number;
  replacesExisting: boolean;
  quiz: Quiz;
}

export interface QuizImportPlan {
  ready: QuizImportItem[];
  errors: QuizImportError[];
}

export type QuizImportPreview = {
  ready: Array<Omit<QuizImportItem, "quiz" | "studyDayId">>;
  errors: QuizImportError[];
};

export interface QuizDay {
  studyDayId: string;
  dayNumber: number;
  courseLesson: number | null;
  topicTitle: string;
  kind: StudyDayKind;
  quiz: Quiz;
  quizScore: number | null;
}

export interface QuizListItem {
  dayNumber: number;
  courseLesson: number | null;
  title: string;
  questionCount: number;
  quizScore: number | null;
}

export async function planQuizImport(repository: StudyDayRepository, text: string): Promise<QuizImportPlan> {
  const parsed = parseQuizImport(text);
  const days = await repository.findAll();
  const plan: QuizImportPlan = { ready: [], errors: [...parsed.errors] };

  for (const item of parsed.quizzes) {
    const day = days.find((candidate) => candidate.courseLesson === item.courseLesson);
    if (!day) {
      plan.errors.push({ position: item.position, message: "não existe dia com a aula " + item.courseLesson });
      continue;
    }
    plan.ready.push({
      position: item.position,
      courseLesson: item.courseLesson,
      dayNumber: day.dayNumber,
      studyDayId: day.id,
      title: item.quiz.title,
      questionCount: item.quiz.questions.length,
      replacesExisting: day.quizContent !== null,
      quiz: item.quiz,
    });
  }

  plan.errors.sort((first, second) => first.position - second.position);
  return plan;
}

export function toQuizImportPreview(plan: QuizImportPlan): QuizImportPreview {
  return {
    ready: plan.ready.map((item) => ({
      position: item.position,
      courseLesson: item.courseLesson,
      dayNumber: item.dayNumber,
      title: item.title,
      questionCount: item.questionCount,
      replacesExisting: item.replacesExisting,
    })),
    errors: plan.errors,
  };
}

export async function importQuizzes(repository: StudyDayRepository, text: string): Promise<number> {
  const plan = await planQuizImport(repository, text);
  if (plan.ready.length === 0) throw new InvalidInputError("Nenhum quiz válido para importar.");
  for (const item of plan.ready) {
    await repository.updateQuizContent(item.studyDayId, item.quiz);
  }
  return plan.ready.length;
}

export async function getQuizDay(repository: StudyDayRepository, dayNumber: number): Promise<QuizDay | null> {
  const day = await repository.findByDayNumber(dayNumber);
  if (!day || !day.quizContent) return null;
  return {
    studyDayId: day.id,
    dayNumber: day.dayNumber,
    courseLesson: day.courseLesson,
    topicTitle: day.topicTitle,
    kind: day.kind,
    quiz: day.quizContent,
    quizScore: day.quizScore,
  };
}

export async function listQuizzes(repository: StudyDayRepository): Promise<QuizListItem[]> {
  const days = await repository.findWithQuiz();
  return days.flatMap((day) =>
    day.quizContent
      ? [
          {
            dayNumber: day.dayNumber,
            courseLesson: day.courseLesson,
            title: day.quizContent.title,
            questionCount: day.quizContent.questions.length,
            quizScore: day.quizScore,
          },
        ]
      : [],
  );
}

export async function recordQuizScore(
  repository: StudyDayRepository,
  input: { studyDayId: string; score: number },
): Promise<void> {
  if (!Number.isInteger(input.score) || input.score < 0 || input.score > MAX_QUIZ_SCORE) {
    throw new InvalidInputError("A nota do quiz deve ser um inteiro de 0 a 100");
  }
  const day = await repository.findById(input.studyDayId);
  if (!day) throw new NotFoundError("Dia de estudo");
  await repository.updateReflection(day.id, { quizScore: input.score, difficulties: day.difficulties });
}
