export const LAST_ASSISTANT_COOKIE = "chat-ultimo-assistente";

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export function rememberAssistant(assistantId: string): void {
  document.cookie =
    LAST_ASSISTANT_COOKIE + "=" + encodeURIComponent(assistantId) + "; path=/; max-age=" + ONE_YEAR_SECONDS + "; samesite=lax";
}
