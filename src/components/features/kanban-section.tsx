import { connection } from "next/server";
import { SquareKanban } from "lucide-react";
import { KanbanBoard } from "@/components/features/kanban/kanban-board";
import { kanbanCardRepository } from "@/lib/repositories";
import { getKanbanBoard } from "@/use-cases/kanban";

export async function KanbanSection() {
  await connection();
  const board = await getKanbanBoard(kanbanCardRepository);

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
      <KanbanBoard initialBoard={board} />
    </main>
  );
}
