import type {
  DigestCard,
  DigestError,
  DigestFlashcard,
  LessonAnalysis,
  LessonSaveResult,
} from "@/domain/lesson-digest";
import type { QuizQuestion } from "@/domain/quiz";

type Selectable<Item> = Item & { selected: boolean };

export interface LessonDraft {
  dayNumber: number | null;
  cards: Selectable<DigestCard>[];
  flashcards: Selectable<DigestFlashcard>[];
  errors: Selectable<DigestError>[];
  questions: Selectable<QuizQuestion>[];
}

export function createLessonDraft(analysis: LessonAnalysis): LessonDraft {
  const select = <Item,>(items: Item[]) => items.map((item) => ({ ...item, selected: true }));
  return {
    dayNumber: analysis.suggestedDayNumber,
    cards: select(analysis.digest.cards),
    flashcards: select(analysis.digest.flashcards),
    errors: select(analysis.digest.errors),
    questions: select(analysis.digest.quiz?.questions ?? []),
  };
}

function chosen<Item extends { selected: boolean }>(items: Item[]): Omit<Item, "selected">[] {
  return items
    .filter((item) => item.selected)
    .map((item) => {
      const copy: Omit<Item, "selected"> & { selected?: boolean } = { ...item };
      delete copy.selected;
      return copy;
    });
}

export function countSelected(draft: LessonDraft): number {
  return [...draft.cards, ...draft.flashcards, ...draft.errors, ...draft.questions].filter((item) => item.selected).length;
}

export function toSaveLessonInput(draft: LessonDraft, quizTitle: string) {
  const questions = chosen(draft.questions);
  return {
    dayNumber: draft.dayNumber,
    cards: chosen(draft.cards),
    flashcards: chosen(draft.flashcards),
    errors: chosen(draft.errors),
    quiz: questions.length > 0 ? { title: quizTitle, questions } : null,
  };
}

function count(amount: number, singular: string, plural: string): string | null {
  return amount === 0 ? null : amount + " " + (amount === 1 ? singular : plural);
}

export function describeSaveResult(result: LessonSaveResult): string {
  const parts = [
    count(result.cards, "card no Kanban", "cards no Kanban"),
    count(result.flashcards, "flashcard", "flashcards"),
    count(result.newErrors, "erro no Caderno", "erros no Caderno"),
    count(result.repeatedErrors, "erro repetido contado", "erros repetidos contados"),
    count(result.quizQuestions, "pergunta de quiz", "perguntas de quiz"),
  ].filter((part): part is string => part !== null);
  const skipped = result.skippedFlashcards + result.skippedQuizQuestions;
  const saved = parts.length > 0 ? "Aula salva: " + parts.join(", ") + "." : "Nada novo para salvar.";
  return skipped > 0 ? saved + " " + skipped + " item(ns) já existiam e foram ignorados." : saved;
}
