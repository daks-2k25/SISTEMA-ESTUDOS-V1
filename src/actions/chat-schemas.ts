import { z } from "zod";
import { CHAT_MODEL_IDS } from "@/domain/chat-models";
import {
  ASSISTANT_DESCRIPTION_MAX_LENGTH,
  ASSISTANT_HISTORY_DEFAULT,
  ASSISTANT_HISTORY_MAX,
  ASSISTANT_HISTORY_MIN,
  ASSISTANT_INSTRUCTION_MAX_LENGTH,
  ASSISTANT_NAME_MAX_LENGTH,
  CHAT_MESSAGE_MAX_LENGTH,
  CHAT_THREAD_TITLE_MAX_LENGTH,
} from "@/domain/chat";

const idSchema = z.string().min(1);

export const chatRequestSchema = z.object({
  threadId: idSchema.nullable(),
  assistantId: idSchema.nullable(),
  message: z
    .string({ error: "A mensagem precisa ser um texto" })
    .trim()
    .min(1, "Escreva uma mensagem")
    .max(CHAT_MESSAGE_MAX_LENGTH, "A mensagem pode ter até " + CHAT_MESSAGE_MAX_LENGTH + " caracteres"),
  attachNotes: z.boolean().default(false),
  useSystem: z.boolean().default(false),
  model: z.enum(CHAT_MODEL_IDS).nullable().default(null),
  dayNumber: z.number().int().positive().nullable().default(null),
});

export const assistantFieldsSchema = z.object({
  name: z
    .string({ error: "O nome precisa ser um texto" })
    .trim()
    .min(1, "O nome é obrigatório")
    .max(ASSISTANT_NAME_MAX_LENGTH, "O nome pode ter até " + ASSISTANT_NAME_MAX_LENGTH + " caracteres"),
  description: z
    .string({ error: "A descrição precisa ser um texto" })
    .trim()
    .max(ASSISTANT_DESCRIPTION_MAX_LENGTH, "A descrição pode ter até " + ASSISTANT_DESCRIPTION_MAX_LENGTH + " caracteres")
    .nullable()
    .transform((value) => (value ? value : null)),
  instruction: z
    .string({ error: "A instrução precisa ser um texto" })
    .refine((value) => value.trim() !== "", "A instrução é obrigatória")
    .refine(
      (value) => value.length <= ASSISTANT_INSTRUCTION_MAX_LENGTH,
      "A instrução pode ter até " + ASSISTANT_INSTRUCTION_MAX_LENGTH.toLocaleString("pt-BR") + " caracteres",
    ),
  useDayContext: z.boolean(),
  attachCourseSummary: z.boolean(),
  quizGenerator: z.boolean().default(false),
  historyLimit: z
    .number({ error: "O limite de histórico precisa ser um número" })
    .int()
    .min(ASSISTANT_HISTORY_MIN, "O histórico vai de " + ASSISTANT_HISTORY_MIN + " a " + ASSISTANT_HISTORY_MAX)
    .max(ASSISTANT_HISTORY_MAX, "O histórico vai de " + ASSISTANT_HISTORY_MIN + " a " + ASSISTANT_HISTORY_MAX)
    .default(ASSISTANT_HISTORY_DEFAULT),
});

export const assistantIdInputSchema = z.object({ assistantId: idSchema });
export const updateAssistantSchema = z.object({ assistantId: idSchema, fields: assistantFieldsSchema });
export const threadIdInputSchema = z.object({ threadId: idSchema });
export const renameThreadSchema = z.object({
  threadId: idSchema,
  title: z
    .string()
    .trim()
    .min(1, "O título é obrigatório")
    .max(CHAT_THREAD_TITLE_MAX_LENGTH, "O título pode ter até " + CHAT_THREAD_TITLE_MAX_LENGTH + " caracteres"),
});
export const noInputSchema = z.object({});
export const resolveProposalSchema = z.object({
  threadId: idSchema,
  proposalId: idSchema,
  decision: z.enum(["confirmar", "descartar"]),
});

export const replyToKanbanSchema = z.object({
  question: z.string().max(CHAT_MESSAGE_MAX_LENGTH),
  reply: z.string().min(1).max(100_000),
});

export const replyFlashcardSchema = z.object({
  question: z.string().trim().min(3, "A pergunta precisa ter ao menos 3 caracteres").max(500, "A pergunta pode ter até 500 caracteres"),
  answer: z.string().trim().min(1, "A resposta é obrigatória").max(4000, "A resposta pode ter até 4.000 caracteres"),
  dayNumber: z.number().int().positive().nullable(),
});

