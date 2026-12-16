"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";

const AiChatPanel = dynamic(
  () => import("@/components/features/chat/panel/ai-chat-panel").then((module) => module.AiChatPanel),
  { ssr: false },
);

const BUTTON_CLASS =
  "inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 font-mono text-xs font-bold tracking-wider text-on-accent uppercase transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function closedState() {
  return { isOpen: false, wasOpened: false };
}

export function AiChatButton() {
  const [state, setState] = useState(closedState);

  function toggle() {
    setState((current) => ({ isOpen: !current.isOpen, wasOpened: true }));
  }

  function close() {
    setState((current) => ({ ...current, isOpen: false }));
  }

  return (
    <>
      <button type="button" aria-expanded={state.isOpen} aria-label="Chat com a IA" onClick={toggle} className={BUTTON_CLASS}>
        <Sparkles aria-hidden className="size-4" />
        IA
      </button>
      {state.wasOpened ? <AiChatPanel open={state.isOpen} onClose={close} /> : null}
    </>
  );
}
