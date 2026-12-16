export const CHAT_MODELS = [
  { id: "gemini-3.5-flash-lite", label: "3.5 Flash Lite (rápido)", slow: false },
  { id: "gemini-3.1-flash-lite", label: "3.1 Flash Lite (rápido, reserva)", slow: false },
  { id: "gemini-3.5-flash", label: "3.5 Flash (mais capaz, lento)", slow: true },
  { id: "openrouter-free", label: "OpenRouter (grátis, reserva)", slow: true },
] as const;

export type ChatModelId = (typeof CHAT_MODELS)[number]["id"];

export const CHAT_MODEL_IDS = CHAT_MODELS.map((model) => model.id) as [ChatModelId, ...ChatModelId[]];

export function isChatModelId(value: string): value is ChatModelId {
  return (CHAT_MODEL_IDS as readonly string[]).includes(value);
}

export function isBackupChatModel(id: ChatModelId | undefined): boolean {
  return id === "openrouter-free";
}

export function isSlowChatModel(id: ChatModelId | null): boolean {
  return CHAT_MODELS.some((model) => model.id === id && model.slow);
}
