import { InvalidInputError, NotFoundError } from "@/domain/errors";
import type { ChatProposal } from "@/domain/chat-proposal";
import { GEMINI_CARD_COLOR, GEMINI_CARD_LABEL } from "@/domain/generated-quiz";
import type { ChatMessage } from "@/domain/chat";
import type { ChatThreadRepository } from "@/repositories/chat-repositories";
import type { ErrorNoteRepository } from "@/repositories/error-note-repository";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { replaceProposal, splitReply } from "@/services/chat-proposals";
import { saveReplyFlashcard } from "@/use-cases/chat-reply-actions";
import { registerErrorNote } from "@/use-cases/error-notes";
import { createKanbanCard } from "@/use-cases/kanban";

export interface ResolveProposalRepositories {
  threads: ChatThreadRepository;
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
  kanbanCards: KanbanCardRepository;
  errorNotes: ErrorNoteRepository;
}

export type ProposalDecision = "confirmar" | "descartar";

export interface ResolveProposalInput {
  threadId: string;
  proposalId: string;
  decision: ProposalDecision;
}

const ALREADY_RESOLVED = "Esta proposta já foi respondida. Recarregue a página.";

async function findProposal(
  threads: ChatThreadRepository,
  input: ResolveProposalInput,
): Promise<{ message: ChatMessage; proposal: ChatProposal }> {
  for (const message of await threads.findMessages(input.threadId)) {
    if (message.role !== "ASSISTANT") continue;
    const proposal = splitReply(message.content).proposals.find((item) => item.id === input.proposalId);
    if (proposal) return { message, proposal };
  }
  throw new NotFoundError("Proposta");
}

async function create(repositories: ResolveProposalRepositories, proposal: ChatProposal, now: Date): Promise<void> {
  switch (proposal.tipo) {
    case "kanban":
      await createKanbanCard(
        repositories.kanbanCards,
        {
          title: proposal.dados.titulo,
          description: proposal.dados.descricao,
          referenceUrl: null,
          sectionKey: null,
          label: GEMINI_CARD_LABEL,
          labelColor: GEMINI_CARD_COLOR,
        },
        "PARA_ESTUDAR",
      );
      return;
    case "flashcard":
      await saveReplyFlashcard(
        repositories,
        { question: proposal.dados.pergunta, answer: proposal.dados.resposta, dayNumber: proposal.dados.dia },
        now,
      );
      return;
    case "erro":
      await registerErrorNote(repositories, {
        title: proposal.dados.titulo,
        description: proposal.dados.descricao,
        category: proposal.dados.categoria,
        codeWrong: proposal.dados.codigoErrado,
        codeRight: proposal.dados.codigoCerto,
        studyDayId: null,
        courseLesson: proposal.dados.aula,
      });
  }
}

export async function resolveChatProposal(
  repositories: ResolveProposalRepositories,
  input: ResolveProposalInput,
  now: Date,
): Promise<void> {
  const { message, proposal } = await findProposal(repositories.threads, input);
  if (proposal.status !== "pendente") throw new InvalidInputError(ALREADY_RESOLVED);

  const status = input.decision === "confirmar" ? "criado" : "descartado";
  const resolved = replaceProposal(message.content, { ...proposal, status });
  const claimed = await repositories.threads.replaceMessageContent(message.id, message.content, resolved);
  if (!claimed) throw new InvalidInputError(ALREADY_RESOLVED);
  if (status === "descartado") return;

  try {
    await create(repositories, proposal, now);
  } catch (error) {
    await repositories.threads.replaceMessageContent(message.id, resolved, message.content);
    throw error;
  }
}
