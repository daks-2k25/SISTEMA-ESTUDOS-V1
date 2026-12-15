import { defaultChatAssistants } from "@/domain/default-chat-assistants";
import { ASSISTANT_NAME_MAX_LENGTH, type ChatAssistant, type ChatAssistantFields } from "@/domain/chat";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import type { ChatAssistantRepository } from "@/repositories/chat-repositories";

const COPY_SUFFIX = " (cópia)";

async function requireAssistant(repository: ChatAssistantRepository, id: string): Promise<ChatAssistant> {
  const assistant = await repository.findById(id);
  if (!assistant) throw new NotFoundError("Assistente");
  return assistant;
}

async function assertNameAvailable(repository: ChatAssistantRepository, name: string, ownId: string | null): Promise<void> {
  const same = (await repository.findAll()).find(
    (assistant) => assistant.name.toLowerCase() === name.toLowerCase() && assistant.id !== ownId,
  );
  if (same) throw new InvalidInputError("Já existe um assistente com esse nome.");
}

function uniqueCopyName(baseName: string, taken: Set<string>): string {
  const base = baseName.slice(0, ASSISTANT_NAME_MAX_LENGTH - COPY_SUFFIX.length - 4);
  let candidate = base + COPY_SUFFIX;
  for (let attempt = 2; taken.has(candidate.toLowerCase()); attempt += 1) {
    candidate = base + COPY_SUFFIX + " " + attempt;
  }
  return candidate;
}

export async function listChatAssistants(repository: ChatAssistantRepository): Promise<ChatAssistant[]> {
  return repository.findAll();
}

export async function createChatAssistant(
  repository: ChatAssistantRepository,
  fields: ChatAssistantFields,
): Promise<ChatAssistant> {
  await assertNameAvailable(repository, fields.name, null);
  return repository.create(fields);
}

export async function updateChatAssistant(
  repository: ChatAssistantRepository,
  id: string,
  fields: ChatAssistantFields,
): Promise<ChatAssistant> {
  await requireAssistant(repository, id);
  await assertNameAvailable(repository, fields.name, id);
  return repository.update(id, fields);
}

export async function duplicateChatAssistant(repository: ChatAssistantRepository, id: string): Promise<ChatAssistant> {
  const original = await requireAssistant(repository, id);
  const taken = new Set((await repository.findNames()).map((name) => name.toLowerCase()));
  const { name, description, instruction, useDayContext, attachCourseSummary, historyLimit, quizGenerator } = original;
  return repository.create({
    name: uniqueCopyName(name, taken),
    description,
    instruction,
    useDayContext,
    attachCourseSummary,
    historyLimit,
    quizGenerator,
  });
}

export async function deleteChatAssistant(repository: ChatAssistantRepository, id: string): Promise<void> {
  await requireAssistant(repository, id);
  await repository.delete(id);
}

export async function restoreDefaultChatAssistants(repository: ChatAssistantRepository): Promise<string[]> {
  const existing = new Set(await repository.findNames());
  const missing = defaultChatAssistants.filter((assistant) => !existing.has(assistant.name));
  for (const assistant of missing) await repository.create(assistant);
  return missing.map((assistant) => assistant.name);
}
