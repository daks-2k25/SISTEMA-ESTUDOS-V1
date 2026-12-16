"use client";

import { useSyncExternalStore } from "react";
import { isChatModelId, type ChatModelId } from "@/domain/chat-models";

const STORAGE_KEY = "devjr-chat-modelo";
const listeners = new Set<() => void>();
let fallbackValue: ChatModelId | null = null;

function read(): ChatModelId | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored !== null && isChatModelId(stored) ? stored : null;
  } catch {
    return fallbackValue;
  }
}

function write(value: ChatModelId | null): void {
  fallbackValue = value;
  try {
    if (value === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    fallbackValue = value;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useChatModel(): [ChatModelId | null, (value: ChatModelId | null) => void] {
  return [useSyncExternalStore(subscribe, read, () => null), write];
}
