import { describe, expect, it } from "vitest";
import { InMemoryChatProvider } from "@/adapters/in-memory-chat-provider";
import { CHAT_DAILY_LIMIT, CHAT_LIMIT_MESSAGE, CHAT_UNAVAILABLE_MESSAGE, type ChatAssistantFields } from "@/domain/chat";
import { buildFlashcard, InMemoryFlashcardRepository } from "@/repositories/in-memory-flashcard-repository";
import { InMemoryErrorNoteRepository } from "@/repositories/in-memory-error-note-repository";
import { InMemoryStudyActivityRepository } from "@/repositories/in-memory-study-activity-repository";
import { buildStudyDay, InMemoryStudyDayRepository } from "@/repositories/in-memory-study-day-repository";
import {
  InMemoryChatAssistantRepository,
  InMemoryChatThreadRepository,
  InMemoryChatUsageRepository,
} from "@/repositories/in-memory-chat-repositories";
import { InMemoryGeneratedQuizRepository } from "@/repositories/in-memory-generated-quiz-repositories";
import { buildQuiz } from "@/services/quiz-fixtures";
import { FIXED_SECURITY_RULE } from "@/services/chat-instruction";
import { decodeStream } from "@/services/chat-stream-protocol";
import { splitReply } from "@/services/chat-proposals";
import { sendChatMessage, type SendChatDependencies, type SendChatInput } from "@/use-cases/send-chat-message";

const NOW = new Date("2026-12-10T15:00:00.000Z");
const ZONE = "America/Sao_Paulo";
const NEVER_ABORTED = new AbortController().signal;

const BASE_FIELDS: ChatAssistantFields = {
  name: "Teste",
  description: null,
  instruction: "INSTRUCAO-BASE",
  useDayContext: false,
  attachCourseSummary: false,
  historyLimit: 10,
  quizGenerator: false,
};

interface Setup {
  deps: SendChatDependencies;
  provider: InMemoryChatProvider;
  usage: InMemoryChatUsageRepository;
  threads: InMemoryChatThreadRepository;
  assistants: InMemoryChatAssistantRepository;
}

async function setup(provider = new InMemoryChatProvider()): Promise<Setup> {
  const assistants = new InMemoryChatAssistantRepository();
  const threads = new InMemoryChatThreadRepository(assistants);
  const usage = new InMemoryChatUsageRepository();
  const deps: SendChatDependencies = {
    assistants,
    threads,
    usage,
    provider,
    generatedQuizzes: new InMemoryGeneratedQuizRepository(),
    studyDays: new InMemoryStudyDayRepository([buildStudyDay({ dayNumber: 3, topicTitle: "Closures", notes: "NOTA-PRIVADA" })]),
    flashcards: new InMemoryFlashcardRepository([buildFlashcard()]),
    studyActivities: new InMemoryStudyActivityRepository(),
    errorNotes: new InMemoryErrorNoteRepository(),
  };
  return { deps, provider, usage, threads, assistants };
}

function input(overrides: Partial<SendChatInput> = {}): SendChatInput {
  return { threadId: null, assistantId: "assistente-1", message: "O que é closure?", attachNotes: false, dayNumber: null, ...overrides };
}

async function run(context: Setup, overrides: Partial<SendChatInput> = {}) {
  const result = await sendChatMessage(context.deps, input(overrides), NEVER_ABORTED, NOW, ZONE);
  if (!result.ok) return result;
  let raw = "";
  for await (const chunk of result.stream) raw += chunk;
  return { ...result, raw };
}

describe("sendChatMessage", () => {
  it("responde em streaming e salva a conversa com título, assistente e mensagens", async () => {
    const context = await setup();
    await context.assistants.create(BASE_FIELDS);

    const result = await run(context);

    expect(result.ok && result.raw).toBe("Olá, mundo");
    const thread = (await context.threads.findAll())[0];
    expect(thread).toMatchObject({ title: "O que é closure?", assistantName: "Teste" });
    const messages = await context.threads.findMessages(thread.id);
    expect(messages.map((message) => [message.role, message.content])).toEqual([
      ["USER", "O que é closure?"],
      ["ASSISTANT", "Olá, mundo"],
    ]);
  });

  it("separa a instrução do usuário e sempre acrescenta a regra fixa no fim", async () => {
    const context = await setup();
    await context.assistants.create(BASE_FIELDS);
    await run(context);

    const request = context.provider.requests[0];
    expect(request.systemInstruction.startsWith("INSTRUCAO-BASE")).toBe(true);
    expect(request.systemInstruction.endsWith(FIXED_SECURITY_RULE)).toBe(true);
    expect(request.turns.every((turn) => !turn.content.includes("INSTRUCAO-BASE"))).toBe(true);
  });

  it("anexa contexto do dia e resumo do curso só quando o assistente liga cada opção", async () => {
    const off = await setup();
    await off.assistants.create(BASE_FIELDS);
    await run(off);
    expect(off.provider.requests[0].systemInstruction).not.toContain("Closures");
    expect(off.provider.requests[0].systemInstruction).not.toContain("resumo de estudos");

    const on = await setup();
    await on.assistants.create({ ...BASE_FIELDS, useDayContext: true, attachCourseSummary: true });
    await run(on);
    const instruction = on.provider.requests[0].systemInstruction;
    expect(instruction).toContain("Dia atual do plano: 3");
    expect(instruction).toContain("Closures");
    expect(instruction).toContain("resumo de estudos");
    expect(instruction).not.toContain("NOTA-PRIVADA");
  });

  it("anexa as perguntas de quiz já feitas só no modo gerador de quiz", async () => {
    const off = await setup();
    await off.assistants.create(BASE_FIELDS);
    await off.deps.generatedQuizzes.create({ studyDayId: "dia-3", kind: "EXTRA", topic: "t", title: "t", quiz: buildQuiz(), sourceQuizId: null });
    await run(off);
    expect(off.provider.requests[0].systemInstruction).not.toContain("O que uma closure guarda?");

    const on = await setup();
    await on.assistants.create({ ...BASE_FIELDS, quizGenerator: true });
    await on.deps.generatedQuizzes.create({ studyDayId: "dia-3", kind: "EXTRA", topic: "t", title: "t", quiz: buildQuiz(), sourceQuizId: null });
    await run(on);
    expect(on.provider.requests[0].systemInstruction).toContain("- O que uma closure guarda?");
  });

  it("só envia as notas do dia quando a mensagem pede para anexar", async () => {
    const without = await setup();
    await without.assistants.create({ ...BASE_FIELDS, useDayContext: true });
    await run(without);
    expect(JSON.stringify(without.provider.requests[0])).not.toContain("NOTA-PRIVADA");

    const withNotes = await setup();
    await withNotes.assistants.create({ ...BASE_FIELDS, useDayContext: true });
    await run(withNotes, { attachNotes: true });
    expect(withNotes.provider.requests[0].turns.at(-1)?.content).toContain("NOTA-PRIVADA");
  });

  it("limita o histórico enviado às mensagens mais recentes", async () => {
    const context = await setup();
    const assistant = await context.assistants.create({ ...BASE_FIELDS, historyLimit: 10 });
    const thread = await context.threads.create({ title: "x", assistantId: assistant.id, assistantName: assistant.name });
    for (let index = 0; index < 30; index += 1) {
      await context.threads.addMessage(thread.id, index % 2 === 0 ? "USER" : "ASSISTANT", "msg " + index);
    }

    await run(context, { threadId: thread.id, assistantId: null, message: "ultima" });

    const turns = context.provider.requests[0].turns;
    expect(turns).toHaveLength(10);
    expect(turns.at(-1)?.content).toBe("ultima");
  });

  it("soma o limite diário de todos os assistentes e avisa ao estourar", async () => {
    const context = await setup();
    const first = await context.assistants.create(BASE_FIELDS);
    const second = await context.assistants.create({ ...BASE_FIELDS, name: "Outro" });

    for (let count = 0; count < CHAT_DAILY_LIMIT; count += 1) {
      const result = await run(context, { assistantId: count % 2 === 0 ? first.id : second.id });
      expect(result.ok).toBe(true);
    }
    const blocked = await run(context, { assistantId: first.id });

    expect(blocked).toEqual({ ok: false, status: 429, error: CHAT_LIMIT_MESSAGE });
    expect(context.usage.countOn("2026-12-10")).toBe(CHAT_DAILY_LIMIT);
  });

  it("permite só uma resposta em andamento por vez", async () => {
    const context = await setup();
    const assistant = await context.assistants.create(BASE_FIELDS);

    const first = await sendChatMessage(context.deps, input({ assistantId: assistant.id }), NEVER_ABORTED, NOW, ZONE);
    const second = await sendChatMessage(context.deps, input({ assistantId: assistant.id }), NEVER_ABORTED, NOW, ZONE);

    expect(first.ok).toBe(true);
    expect(second).toMatchObject({ ok: false, status: 409 });
  });

  it("mostra a mensagem de chat indisponível quando falta a chave, sem gastar a cota", async () => {
    const context = await setup(new InMemoryChatProvider([], false));
    await context.assistants.create(BASE_FIELDS);

    const result = await run(context);

    expect(result).toEqual({ ok: false, status: 503, error: CHAT_UNAVAILABLE_MESSAGE });
    expect(context.usage.countOn("2026-12-10")).toBe(0);
  });

  it("traduz erros da API sem vazar detalhes, antes e durante o streaming", async () => {
    const early = await setup(new InMemoryChatProvider([], true, "quota"));
    await early.assistants.create(BASE_FIELDS);
    const earlyResult = await run(early);
    expect(earlyResult).toMatchObject({ ok: false, status: 429 });
    expect(JSON.stringify(earlyResult)).not.toMatch(/API|key|chave inv/i);

    const late = await setup(new InMemoryChatProvider(["parcial", "x"], true, "generic", 1));
    await late.assistants.create(BASE_FIELDS);
    const lateResult = await run(late);
    const decoded = decodeStream(lateResult.ok ? lateResult.raw : "");
    expect(decoded.text).toBe("parcial");
    expect(decoded.error).toBe("Não foi possível obter a resposta agora. Tente novamente.");
    const saved = await late.threads.findMessages((await late.threads.findAll())[0].id);
    expect(saved.at(-1)?.content).toBe("parcial");
  });

  it("só entrega as ferramentas do sistema ao provedor quando a busca está ligada", async () => {
    const off = await setup();
    off.deps.createSystemToolbox = () => ({ declarations: [], proposals: [], execute: async () => ({}) });
    await off.assistants.create(BASE_FIELDS);
    await run(off);
    expect(off.provider.requests[0].tools).toBeUndefined();
    expect(off.provider.requests[0].systemInstruction).not.toContain("Acesso ao sistema");

    const on = await setup();
    on.deps.createSystemToolbox = off.deps.createSystemToolbox;
    await on.assistants.create(BASE_FIELDS);
    await run(on, { useSystem: true });
    expect(on.provider.requests[0].tools).toBeDefined();
    expect(on.provider.requests[0].systemInstruction).toContain("Acesso ao sistema");
  });

  it("anexa as propostas no fim da resposta e as salva junto com a mensagem", async () => {
    const context = await setup();
    const proposal = { id: "p1", status: "pendente", tipo: "kanban", dados: { titulo: "Revisar closures", descricao: null } } as const;
    context.deps.createSystemToolbox = () => ({ declarations: [], proposals: [proposal], execute: async () => ({}) });
    await context.assistants.create(BASE_FIELDS);

    const result = await run(context, { useSystem: true });

    const raw = result.ok ? result.raw : "";
    expect(splitReply(raw)).toEqual({ text: "Olá, mundo", proposals: [proposal] });
    const saved = await context.threads.findMessages(result.ok ? result.threadId : "");
    expect(saved.at(-1)?.content).toBe(raw);
  });

  it("usa o modelo escolhido no chat e deixa o padrão do servidor quando não há escolha", async () => {
    const standard = await setup();
    await standard.assistants.create(BASE_FIELDS);
    await run(standard);
    expect(standard.provider.requests[0].model).toBeUndefined();

    const chosen = await setup();
    await chosen.assistants.create(BASE_FIELDS);
    await run(chosen, { model: "gemini-3.5-flash" });
    expect(chosen.provider.requests[0].model).toBe("gemini-3.5-flash");
  });

  it("recusa continuar uma conversa cujo assistente foi removido, mantendo as mensagens", async () => {
    const context = await setup();
    const assistant = await context.assistants.create(BASE_FIELDS);
    const result = await run(context, { assistantId: assistant.id });
    const threadId = result.ok ? result.threadId : "";

    await context.assistants.delete(assistant.id);

    expect(await run(context, { threadId, assistantId: null })).toMatchObject({ ok: false, status: 409 });
    const thread = await context.threads.findById(threadId);
    expect(thread).toMatchObject({ assistantId: null, assistantName: "Teste" });
    expect(await context.threads.findMessages(threadId)).toHaveLength(2);
  });
});
