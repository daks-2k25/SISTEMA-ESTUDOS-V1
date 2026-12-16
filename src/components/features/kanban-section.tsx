import { connection } from "next/server";
import { Lightbulb, SquareKanban } from "lucide-react";
import { IdeaBoard } from "@/components/features/ideas/idea-board";
import { QuizCyclePanels } from "@/components/features/kanban/quiz-cycle-panels";
import { KanbanBoard } from "@/components/features/kanban/kanban-board";
import {
  flashcardRepository,
  generatedQuizRepository,
  ideaCardRepository,
  kanbanCardRepository,
  kanbanColumnRepository,
  quizErrorLinkRepository,
  studyDayRepository,
} from "@/lib/repositories";
import { getIdeaBoard } from "@/use-cases/ideas";
import { getKanbanBoard } from "@/use-cases/kanban";
import { listKanbanColumns } from "@/use-cases/kanban-columns";
import { getCyclePanels } from "@/use-cases/quiz-cycles";

export async function KanbanSection() {
  await connection();
  const columns = await listKanbanColumns(kanbanColumnRepository);
  const [board, ideas, panels, links] = await Promise.all([
    getKanbanBoard(kanbanCardRepository, columns),
    getIdeaBoard(ideaCardRepository),
    getCyclePanels({
      studyDays: studyDayRepository,
      generatedQuizzes: generatedQuizRepository,
      errorLinks: quizErrorLinkRepository,
      flashcards: flashcardRepository,
      kanbanCards: kanbanCardRepository,
    }),
    quizErrorLinkRepository.findAll(),
  ]);
  const flashcardCandidates = links
    .filter((link) => link.flashcardId === null && !link.flashcardDismissed)
    .map((link) => link.cardId);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <h1 className="glitch-title flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
          <SquareKanban aria-hidden className="size-7 text-accent-ink" />
          Kanban
        </h1>
        <p className="text-sm text-ink-soft">
          Marque o que você vai estudar, está estudando, já pesquisou e já fez. Arraste os cards entre as colunas.
        </p>
      </header>
      <QuizCyclePanels panels={panels} />
      <section aria-labelledby="quadro-estudos" className="space-y-4">
        <h2 id="quadro-estudos" className="sr-only">
          Quadro de estudos
        </h2>
        <KanbanBoard columns={columns} initialBoard={board} flashcardCandidates={flashcardCandidates} />
      </section>
      <section aria-labelledby="quadro-ideias" className="mt-6 space-y-4 border-t border-dashed border-line pt-8">
        <header className="space-y-2">
          <h2
            id="quadro-ideias"
            className="glitch-title flex items-center gap-2 text-xl font-extrabold tracking-tight text-ink uppercase sm:text-2xl"
          >
            <Lightbulb aria-hidden className="size-6 text-accent-ink" />
            Ideias e automações
          </h2>
          <p className="text-sm text-ink-soft">Anote o que você quer construir no app. Arraste entre as colunas.</p>
        </header>
        <IdeaBoard initialBoard={ideas} />
      </section>
    </main>
  );
}
