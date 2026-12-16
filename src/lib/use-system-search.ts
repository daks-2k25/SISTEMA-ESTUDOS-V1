"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "devjr-chat-buscar-no-sistema";
const listeners = new Set<() => void>();
let fallbackValue = false;

function read(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return fallbackValue;
  }
}

function write(value: boolean): void {
  fallbackValue = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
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

export function useSystemSearch(): [boolean, (value: boolean) => void] {
  return [useSyncExternalStore(subscribe, read, () => false), write];
}
