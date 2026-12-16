"use client";

import { useEffect, useRef } from "react";
import { ChatMarkdown } from "@/components/features/chat/chat-markdown";
import { ProposalCard } from "@/components/features/chat/proposal-card";
import { ReplyActions } from "@/components/features/chat/reply-actions";
import { Planet } from "@/components/features/chat/panel/panel-decor";
import type { ChatMessage } from "@/domain/chat";
import { lastUserQuestion } from "@/services/chat-reply-extract";
import { splitReply } from "@/services/chat-proposals";

interface PanelMessagesProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  threadId: string | null;
}

const BOX = "chat-panel-step min-w-0 border-4 p-3 text-xs leading-relaxed";
const REPLY_BOX = BOX + " border-[#a78bfa] bg-[#150b33]/90 shadow-[0_0_20px_rgba(167,139,250,0.25)]";
const USER_BOX = BOX + " ml-8 border-[#fde047] bg-[#2f1f62]/90 whitespace-pre-wrap break-words text-[#fde047]";

function Thinking() {
  return (
    <div className="chat-panel-step flex items-center gap-4">
      <Planet className="size-16" />
      <span className="animate-pulse text-xs text-[#fde047]">* consultando as estrelas *</span>
    </div>
  );
}

interface PanelReplyProps {
  content: string;
  question: string;
  isPending: boolean;
  isStreaming: boolean;
  threadId: string | null;
}

function PanelReply({ content, question, isPending, isStreaming, threadId }: PanelReplyProps) {
  if (content === "") return isPending ? <Thinking /> : null;
  const { text, proposals } = splitReply(content);
  return (
    <article aria-label="Assistente" className={REPLY_BOX}>
      <ChatMarkdown content={text} />
      {proposals.map((proposal) => (
        <ProposalCard key={proposal.id} proposal={proposal} threadId={threadId} disabled={isStreaming} />
      ))}
      {!isPending && text !== "" ? <ReplyActions question={question} reply={text} dayNumber={null} /> : null}
    </article>
  );
}

export function PanelMessages({ messages, isStreaming, threadId }: PanelMessagesProps) {
  const ref = useRef<HTMLDivElement>(null);
  const lastLength = messages[messages.length - 1]?.content.length ?? 0;

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [messages.length, lastLength]);

  return (
    <div ref={ref} role="log" aria-label="Conversa" aria-live="off" className="relative min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
      {messages.length === 0 ? (
        <>
          <div className="flex justify-center py-8"><Planet className="size-36" /></div>
          <p className={REPLY_BOX}>Saudações, astronauta. Qual bug te aflige nesta galáxia?</p>
        </>
      ) : null}
      {messages.map((message, index) =>
        message.role === "USER" ? (
          <article key={message.id} aria-label="Você" className={USER_BOX}>▶ {message.content}</article>
        ) : (
          <PanelReply
            key={message.id}
            content={message.content}
            question={lastUserQuestion(messages, index)}
            isPending={isStreaming && index === messages.length - 1}
            isStreaming={isStreaming}
            threadId={threadId}
          />
        ),
      )}
    </div>
  );
}
