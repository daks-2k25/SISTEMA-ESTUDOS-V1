"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import type { OutgoingMessage } from "@/components/features/chat/use-chat-stream";
import { CHAT_MESSAGE_MAX_LENGTH } from "@/domain/chat";
import { useChatModel } from "@/lib/use-chat-model";
import { useSystemSearch } from "@/lib/use-system-search";
import { appendQuizRequest, QUIZ_COUNT_DEFAULT, type QuizMode } from "@/services/quiz-request";

interface ChatComposerOptions {
  disabled: boolean;
  isStreaming: boolean;
  quizControls: boolean;
  onSend: (message: OutgoingMessage) => void;
}

export function useChatComposer({ disabled, isStreaming, quizControls, onSend }: ChatComposerOptions) {
  const [text, setText] = useState("");
  const [attachNotes, setAttachNotes] = useState(false);
  const [useSystem, setUseSystem] = useSystemSearch();
  const [model, setModel] = useChatModel();
  const [quizMode, setQuizMode] = useState<QuizMode>("multipla");
  const [quizCount, setQuizCount] = useState(QUIZ_COUNT_DEFAULT);
  const trimmed = text.trim();
  const tooLong = text.length > CHAT_MESSAGE_MAX_LENGTH;
  const canSend = !disabled && !isStreaming && trimmed !== "" && !tooLong;

  function submit() {
    if (!canSend) return;
    const message = quizControls ? appendQuizRequest(trimmed, { mode: quizMode, count: quizCount }) : trimmed;
    onSend({ message, attachNotes, useSystem, model });
    setText("");
    setAttachNotes(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    submit();
  }

  return {
    text, setText, attachNotes, setAttachNotes, useSystem, setUseSystem, model, setModel,
    quizMode, setQuizMode, quizCount, setQuizCount, tooLong, canSend, handleSubmit, handleKeyDown,
  };
}
