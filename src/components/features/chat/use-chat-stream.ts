"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ChatMessage } from "@/domain/chat";
import type { ChatModelId } from "@/domain/chat-models";
import { CHAT_GENERIC_ERROR_MESSAGE } from "@/domain/chat";
import { decodeStream } from "@/services/chat-stream-protocol";

const CHAT_URL = "/api/chat";
const THREAD_HEADER = "X-Thread-Id";

export interface StreamTarget {
  threadId: string | null;
  assistantId: string | null;
  dayNumber: number | null;
}

export interface OutgoingMessage {
  message: string;
  attachNotes: boolean;
  useSystem: boolean;
  model: ChatModelId | null;
}

function localMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return { id: "local-" + crypto.randomUUID(), threadId: "", role, content, createdAt: new Date() };
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "error" in body && typeof body.error === "string") return body.error;
  } catch {
    return CHAT_GENERIC_ERROR_MESSAGE;
  }
  return CHAT_GENERIC_ERROR_MESSAGE;
}

export function useChatStream(
  initialMessages: ChatMessage[],
  target: StreamTarget,
  onSettled?: (createdThreadId: string | null) => void,
) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const controllerRef = useRef<AbortController | null>(null);

  const replaceLastReply = useCallback((content: string) => {
    setMessages((current) => current.map((message, index) => (index === current.length - 1 ? { ...message, content } : message)));
  }, []);

  const consume = useCallback(
    async (response: Response): Promise<string | null> => {
      const reader = response.body?.getReader();
      if (!reader) return CHAT_GENERIC_ERROR_MESSAGE;
      const decoder = new TextDecoder();
      let raw = "";
      for (let step = await reader.read(); !step.done; step = await reader.read()) {
        raw += decoder.decode(step.value, { stream: true });
        replaceLastReply(decodeStream(raw).text);
      }
      return decodeStream(raw).error;
    },
    [replaceLastReply],
  );

  const send = useCallback(
    async (outgoing: OutgoingMessage) => {
      const controller = new AbortController();
      controllerRef.current = controller;
      setError(null);
      setIsStreaming(true);
      setMessages((current) => [...current, localMessage("USER", outgoing.message), localMessage("ASSISTANT", "")]);

      let createdThreadId: string | null = null;
      try {
        const response = await fetch(CHAT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, ...outgoing }),
          signal: controller.signal,
        });
        if (!response.ok) {
          setError(await readErrorMessage(response));
          setMessages((current) => current.slice(0, -1));
        } else {
          createdThreadId = target.threadId ? null : response.headers.get(THREAD_HEADER);
          const streamError = await consume(response);
          if (streamError) setError(streamError);
          else setAnnouncement("Nova resposta do assistente recebida.");
        }
      } catch {
        if (!controller.signal.aborted) setError(CHAT_GENERIC_ERROR_MESSAGE);
      } finally {
        controllerRef.current = null;
        setIsStreaming(false);
        if (onSettled) onSettled(createdThreadId);
        else if (createdThreadId) router.replace("/chat?c=" + createdThreadId);
        else router.refresh();
      }
    },
    [consume, onSettled, router, target],
  );

  const stop = useCallback(() => controllerRef.current?.abort(), []);

  return { messages, isStreaming, error, announcement, send, stop };
}
