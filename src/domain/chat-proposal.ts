import { z } from "zod";
import {
  ERROR_CATEGORY_IDS,
  ERROR_CODE_MAX_LENGTH,
  ERROR_DESCRIPTION_MAX_LENGTH,
  ERROR_TITLE_MAX_LENGTH,
} from "@/domain/error-note";
import { CARD_TITLE_MAX_LENGTH, NOTE_CARD_DETAIL_MAX_LENGTH } from "@/domain/kanban";

const optionalCode = z.string().max(ERROR_CODE_MAX_LENGTH).nullish().transform((value) => (value?.trim() ? value : null));

export const kanbanProposalDataSchema = z.object({
  titulo: z.string().trim().min(1).max(CARD_TITLE_MAX_LENGTH),
  descricao: z.string().trim().max(NOTE_CARD_DETAIL_MAX_LENGTH).nullish().transform((value) => value || null),
});

export const flashcardProposalDataSchema = z.object({
  pergunta: z.string().trim().min(3).max(500),
  resposta: z.string().trim().min(1).max(4000),
  dia: z.number().int().positive().nullish().transform((value) => value ?? null),
});

export const errorProposalDataSchema = z.object({
  titulo: z.string().trim().min(1).max(ERROR_TITLE_MAX_LENGTH),
  descricao: z.string().trim().min(1).max(ERROR_DESCRIPTION_MAX_LENGTH),
  categoria: z.enum(ERROR_CATEGORY_IDS),
  codigoErrado: optionalCode,
  codigoCerto: optionalCode,
  aula: z.number().int().positive().nullish().transform((value) => value ?? null),
});

export const PROPOSAL_STATUSES = ["pendente", "criado", "descartado"] as const;

export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

const proposalBase = { id: z.string().min(1), status: z.enum(PROPOSAL_STATUSES) };

export const chatProposalSchema = z.discriminatedUnion("tipo", [
  z.object({ ...proposalBase, tipo: z.literal("kanban"), dados: kanbanProposalDataSchema }),
  z.object({ ...proposalBase, tipo: z.literal("flashcard"), dados: flashcardProposalDataSchema }),
  z.object({ ...proposalBase, tipo: z.literal("erro"), dados: errorProposalDataSchema }),
]);

export type ChatProposal = z.infer<typeof chatProposalSchema>;

export const PROPOSAL_TYPE_LABELS: Record<ChatProposal["tipo"], string> = {
  kanban: "Card no Kanban",
  flashcard: "Flashcard",
  erro: "Erro no caderno de erros",
};
