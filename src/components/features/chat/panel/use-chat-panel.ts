"use client";

import { useCallback, useEffect, useState } from "react";
import { loadChatPanelAction, loadThreadAction, type ChatPanelData } from "@/actions/chat-actions";
import type { ChatMessage } from "@/domain/chat";
import { rememberAssistant } from "@/lib/chat-assistant-memory";

export interface PanelSession {
  key: number;
  threadId: string | null;
  assistantId: string | null;
  initialMessages: ChatMessage[];
}

function initialAssistantId(data: ChatPanelData): string | null {
  const remembered = data.assistants.find((assistant) => assistant.id === data.rememberedAssistantId);
  return remembered?.id ?? data.assistants[0]?.id ?? null;
}

export function useChatPanel(isOpen: boolean) {
  const [data, setData] = useState<ChatPanelData | null>(null);
  const [session, setSession] = useState<PanelSession | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await loadChatPanelAction({});
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      setData(result.data);
      setSession((current) => current ?? { key: 0, threadId: null, assistantId: initialAssistantId(result.data), initialMessages: [] });
    } catch {
      setError("Não foi possível carregar o chat. Verifique a conexão.");
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(refresh, 0);
    return () => window.clearTimeout(timer);
  }, [isOpen, refresh]);

  function startNew(assistantId: string | null) {
    if (assistantId) rememberAssistant(assistantId);
    setError(null);
    setSession((current) => ({ key: (current?.key ?? 0) + 1, threadId: null, assistantId, initialMessages: [] }));
  }

  async function openThread(threadId: string): Promise<boolean> {
    try {
      const result = await loadThreadAction({ threadId });
      if (!result.ok) {
        setError(result.error);
        return false;
      }
      setError(null);
      setSession((current) => ({ key: (current?.key ?? 0) + 1, threadId, assistantId: result.data.thread.assistantId, initialMessages: result.data.messages }));
      return true;
    } catch {
      setError("Não foi possível abrir a conversa. Tente de novo.");
      return false;
    }
  }

  const adoptThread = useCallback((threadId: string) => {
    setSession((current) => (current ? { ...current, threadId } : current));
  }, []);

  return { data, session, error, refresh, startNew, openThread, adoptThread };
}
