"use client";

import { useEffect, useRef } from "react";
import { Bot, User } from "lucide-react";
import { ChatMarkdown } from "@/components/features/chat/chat-markdown";
import { ProposalCard } from "@/components/features/chat/proposal-card";
import { ReplyActions } from "@/components/features/chat/reply-actions";
import { splitReply } from "@/services/chat-proposals";
import type { ChatMessage } from "@/domain/chat";
import { cn } from "@/lib/cn";
import { lastUserQuestion } from "@/services/chat-reply-extract";

interface ChatMessageListProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  dayNumber: number | null;
  threadId: string | null;
}

interface AssistantReplyProps {
  content: string;
  question: string;
  isPending: boolean;
  isStreaming: boolean;
  dayNumber: number | null;
  threadId: string | null;
}

function AssistantReply({ content, question, isPending, isStreaming, dayNumber, threadId }: AssistantReplyProps) {
  if (content === "") return <p className="text-ink-soft">Pensando...</p>;
  const { text, proposals } = splitReply(content);
  return (
    <>
      <ChatMarkdown content={text} />
      {proposals.map((proposal) => (
        <ProposalCard key={proposal.id} proposal={proposal} threadId={threadId} disabled={isStreaming} />
      ))}
      {!isPending && text !== "" ? <ReplyActions question={question} reply={text} dayNumber={dayNumber} /> : null}
    </>
  );
}

function MessageBubble({ message, children }: { message: ChatMessage; children: React.ReactNode }) {
  const isUser = message.role === "USER";
  const Icon = isUser ? User : Bot;
  return (
    <li className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <span aria-hidden className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2">
        <Icon className="size-4" />
      </span>
      <article
        aria-label={isUser ? "Você" : "Assistente"}
        className={cn(
          "min-w-0 max-w-[85%] rounded-md border border-line p-3 text-sm text-ink",
          isUser ? "bg-tag text-tag-ink" : "bg-surface",
        )}
      >
        {children}
      </article>
    </li>
  );
}

export function ChatMessageList({ messages, isStreaming, dayNumber, threadId }: ChatMessageListProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const lastLength = messages[messages.length - 1]?.content.length ?? 0;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, lastLength]);

  if (messages.length === 0) {
    return <p className="p-6 text-center text-sm text-ink-soft">Nenhuma mensagem ainda. Escreva a primeira abaixo.</p>;
  }

  return (
    <ol aria-label="Mensagens da conversa" className="space-y-4 p-4">
      {messages.map((message, index) => {
        const isLast = index === messages.length - 1;
        const isPendingReply = isLast && isStreaming && message.role === "ASSISTANT";
        return (
          <MessageBubble key={message.id} message={message}>
            {message.role === "USER" ? (
              <p className="whitespace-pre-wrap">{message.content}</p>
            ) : (
              <AssistantReply
                content={message.content}
                question={lastUserQuestion(messages, index)}
                isPending={isPendingReply}
                isStreaming={isStreaming}
                dayNumber={dayNumber}
                threadId={threadId}
              />
            )}
          </MessageBubble>
        );
      })}
      <div ref={endRef} />
    </ol>
  );
}
