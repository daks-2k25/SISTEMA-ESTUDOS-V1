import { describe, expect, it } from "vitest";
import { chatRequestSchema, assistantFieldsSchema } from "@/actions/chat-schemas";
import { buildChatThread } from "@/repositories/in-memory-chat-repositories";
import { extractFlashcardJson } from "@/services/chat-reply-extract";
import { decodeStream, encodeStreamError } from "@/services/chat-stream-protocol";
import { groupThreadsByAssistant } from "@/services/chat-thread-groups";
import { titleFromMessage } from "@/services/chat-thread-title";

const VALID_ASSISTANT = {
  name: "A",
  description: "",
  instruction: "x",
  useDayContext: false,
  attachCourseSummary: false,
  historyLimit: 20,
};

describe("validação do chat", () => {
  it("aceita mensagem de 1 a 4.000 caracteres", () => {
    const base = { threadId: null, assistantId: "a" };
    expect(chatRequestSchema.safeParse({ ...base, message: "oi" }).success).toBe(true);
    expect(chatRequestSchema.safeParse({ ...base, message: "   " }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ ...base, message: "a".repeat(4000) }).success).toBe(true);
    expect(chatRequestSchema.safeParse({ ...base, message: "a".repeat(4001) }).success).toBe(false);
  });

  it("limita nome, descrição, instrução e histórico do assistente", () => {
    expect(assistantFieldsSchema.safeParse({ ...VALID_ASSISTANT, description: "" }).success).toBe(true);
    expect(assistantFieldsSchema.safeParse({ ...VALID_ASSISTANT, name: "a".repeat(61) }).success).toBe(false);
    expect(assistantFieldsSchema.safeParse({ ...VALID_ASSISTANT, description: "a".repeat(201) }).success).toBe(false);
    expect(assistantFieldsSchema.safeParse({ ...VALID_ASSISTANT, instruction: "a".repeat(20_001) }).success).toBe(false);
    expect(assistantFieldsSchema.safeParse({ ...VALID_ASSISTANT, historyLimit: 9 }).success).toBe(false);
    expect(assistantFieldsSchema.safeParse({ ...VALID_ASSISTANT, historyLimit: 41 }).success).toBe(false);
  });
});

describe("serviços do chat", () => {
  it("codifica e decodifica o erro no fim do stream", () => {
    expect(decodeStream("texto" + encodeStreamError("falhou"))).toEqual({ text: "texto", error: "falhou" });
    expect(decodeStream("texto")).toEqual({ text: "texto", error: null });
  });

  it("acha o bloco JSON de flashcards na resposta", () => {
    const json = '[{"courseLesson": 7, "question": "O que é closure?", "answer": "Função com escopo.", "codeExample": ""}]';
    expect(extractFlashcardJson("Aqui:\n```json\n" + json + "\n```\nFim")).toBe(json);
    expect(extractFlashcardJson("```js\nconst a = [1, 2];\n```")).toBeNull();
    expect(extractFlashcardJson("sem bloco")).toBeNull();
  });

  it("agrupa conversas por assistente e marca os removidos", () => {
    const groups = groupThreadsByAssistant([
      buildChatThread({ id: "1" }),
      buildChatThread({ id: "2", assistantId: null, assistantName: "Antigo" }),
      buildChatThread({ id: "3", updatedAt: new Date("2026-12-05T00:00:00.000Z") }),
    ]);

    expect(groups.map((group) => [group.assistantName, group.isRemoved, group.threads.length])).toEqual([
      ["Tira-dúvidas", false, 2],
      ["Antigo", true, 1],
    ]);
  });

  it("gera o título a partir do começo da primeira pergunta", () => {
    expect(titleFromMessage("  Oi\n\n tudo bem? " + "x".repeat(200))).toHaveLength(80);
    expect(titleFromMessage("   ")).toBe("Nova conversa");
  });
});
