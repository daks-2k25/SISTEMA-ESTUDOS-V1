"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useChatStream } from "@/components/features/chat/use-chat-stream";
import { PanelComposer } from "@/components/features/chat/panel/panel-composer";
import { PanelMessages } from "@/components/features/chat/panel/panel-messages";
import type { PanelSession } from "@/components/features/chat/panel/use-chat-panel";
import { CHAT_UNAVAILABLE_MESSAGE, type ChatAssistant } from "@/domain/chat";

interface PanelConversationProps {
  session: PanelSession;
  assistants: ChatAssistant[];
  isAvailable: boolean;
  onThreadCreated: (threadId: string) => void;
  onSettled: () => void;
  onBusyChange: (busy: boolean) => void;
}

export function PanelConversation({ session, assistants, isAvailable, onThreadCreated, onSettled, onBusyChange }: PanelConversationProps) {
  const router = useRouter();
  const { threadId, assistantId } = session;
  const target = useMemo(() => ({ threadId, assistantId, dayNumber: null }), [threadId, assistantId]);
  const settle = useCallback(
    (createdThreadId: string | null) => {
      if (createdThreadId) onThreadCreated(createdThreadId);
      onSettled();
      router.refresh();
    },
    [onThreadCreated, onSettled, router],
  );
  const { messages, isStreaming, error, announcement, send, stop } = useChatStream(session.initialMessages, target, settle);

  useEffect(() => {
    onBusyChange(isStreaming);
  }, [isStreaming, onBusyChange]);

  const isRemovedAssistant = threadId !== null && assistantId === null;
  const notice = !isAvailable
    ? CHAT_UNAVAILABLE_MESSAGE
    : isRemovedAssistant
      ? "O assistente desta conversa foi removido. Dá pra ler, mas pra continuar comece uma conversa nova."
      : null;

  return (
    <>
      {notice ? <p role="alert" className="relative border-b-4 border-[#a78bfa] bg-[#24164f] p-3 text-xs text-[#fbbf24]">{notice}</p> : null}
      <PanelMessages messages={messages} isStreaming={isStreaming} threadId={threadId} />
      <p role="status" className="sr-only">{announcement}</p>
      {error ? <p role="alert" className="relative border-t-4 border-[#fb7185] bg-[#24164f] p-3 text-xs text-[#fb7185]">{error}</p> : null}
      <PanelComposer
        disabled={!isAvailable || isRemovedAssistant || (!threadId && !assistantId)}
        isStreaming={isStreaming}
        quizControls={assistants.find((assistant) => assistant.id === assistantId)?.quizGenerator ?? false}
        onSend={send}
        onStop={stop}
      />
    </>
  );
}
