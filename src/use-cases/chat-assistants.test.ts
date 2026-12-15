import { describe, expect, it } from "vitest";
import { defaultChatAssistants, DOUBTS_ASSISTANT_NAME, QUIZ_GENERATOR_ASSISTANT_NAME, TEACHER_ASSISTANT_NAME } from "@/domain/default-chat-assistants";
import type { ChatAssistantFields } from "@/domain/chat";
import { InMemoryChatAssistantRepository, InMemoryChatThreadRepository } from "@/repositories/in-memory-chat-repositories";
import {
  createChatAssistant,
  deleteChatAssistant,
  duplicateChatAssistant,
  restoreDefaultChatAssistants,
  updateChatAssistant,
} from "@/use-cases/chat-assistants";
import { deleteChatThread, renameChatThread } from "@/use-cases/chat-threads";

const FIELDS: ChatAssistantFields = {
  name: "Revisor",
  description: "Revisa código",
  instruction: "Revise.",
  useDayContext: false,
  attachCourseSummary: false,
  historyLimit: 20,
  quizGenerator: false,
};

describe("assistentes do chat", () => {
  it("cria, edita e recusa nome repetido", async () => {
    const repository = new InMemoryChatAssistantRepository();
    const created = await createChatAssistant(repository, FIELDS);
    const updated = await updateChatAssistant(repository, created.id, { ...FIELDS, instruction: "Nova" });

    expect(updated.instruction).toBe("Nova");
    await expect(createChatAssistant(repository, FIELDS)).rejects.toThrow("Já existe");
  });

  it("duplica com nome único", async () => {
    const repository = new InMemoryChatAssistantRepository();
    const original = await createChatAssistant(repository, FIELDS);

    const first = await duplicateChatAssistant(repository, original.id);
    const second = await duplicateChatAssistant(repository, original.id);

    expect(first.name).toBe("Revisor (cópia)");
    expect(second.name).toBe("Revisor (cópia) 2");
    expect(first.instruction).toBe(original.instruction);
  });

  it("exclui o assistente e preserva as conversas com o nome antigo", async () => {
    const assistants = new InMemoryChatAssistantRepository();
    const threads = new InMemoryChatThreadRepository(assistants);
    const assistant = await createChatAssistant(assistants, FIELDS);
    const thread = await threads.create({ title: "Dúvida", assistantId: assistant.id, assistantName: assistant.name });
    await threads.addMessage(thread.id, "USER", "oi");

    await deleteChatAssistant(assistants, assistant.id);

    expect(await threads.findById(thread.id)).toMatchObject({ assistantId: null, assistantName: "Revisor" });
    expect(await threads.findMessages(thread.id)).toHaveLength(1);
  });

  it("restaura os assistentes padrão de forma idempotente, sem sobrescrever edições", async () => {
    const repository = new InMemoryChatAssistantRepository();

    expect(await restoreDefaultChatAssistants(repository)).toEqual([TEACHER_ASSISTANT_NAME, DOUBTS_ASSISTANT_NAME, QUIZ_GENERATOR_ASSISTANT_NAME]);
    const teacher = (await repository.findAll()).find((assistant) => assistant.name === TEACHER_ASSISTANT_NAME);
    await updateChatAssistant(repository, teacher?.id ?? "", { ...FIELDS, name: TEACHER_ASSISTANT_NAME, instruction: "EDITADA" });

    expect(await restoreDefaultChatAssistants(repository)).toEqual([]);
    expect(await repository.findAll()).toHaveLength(3);
    expect((await repository.findById(teacher?.id ?? ""))?.instruction).toBe("EDITADA");
  });
});

describe("assistentes padrão", () => {
  const [teacher, doubts] = defaultChatAssistants;

  it("configura o Professor do curso sem o resumo de retomada", () => {
    expect(teacher).toMatchObject({ useDayContext: true, attachCourseSummary: true, historyLimit: 30 });
    expect(teacher.instruction).not.toContain("RESUMO DE RETOMADA");
    expect(teacher.instruction).toContain("## 1. Seu papel");
    expect(teacher.instruction).toContain("courseLesson");
  });

  it("configura o Gerador de quiz com o modo gerador ligado e o formato JSON", () => {
    const generator = defaultChatAssistants[2];

    expect(generator).toMatchObject({ name: QUIZ_GENERATOR_ASSISTANT_NAME, quizGenerator: true, useDayContext: true, attachCourseSummary: true });
    expect(generator.instruction).toContain("courseLesson");
    expect(generator.instruction).toContain("Nunca repita");
  });

  it("configura o Tira-dúvidas", () => {
    expect(doubts).toMatchObject({ useDayContext: true, attachCourseSummary: false });
    expect(doubts.instruction.startsWith("Você é meu tutor")).toBe(true);
    expect(doubts.instruction).not.toContain("Pronto? Responda só");
  });
});

describe("conversas", () => {
  it("renomeia e exclui", async () => {
    const threads = new InMemoryChatThreadRepository();
    const thread = await threads.create({ title: "A", assistantId: null, assistantName: "X" });
    await threads.addMessage(thread.id, "USER", "oi");

    await renameChatThread(threads, thread.id, "B");
    expect((await threads.findById(thread.id))?.title).toBe("B");

    await deleteChatThread(threads, thread.id);
    expect(await threads.findById(thread.id)).toBeNull();
    expect(await threads.findMessages(thread.id)).toEqual([]);
    await expect(deleteChatThread(threads, thread.id)).rejects.toThrow("não encontrado");
  });
});
