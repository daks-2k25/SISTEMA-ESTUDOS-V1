import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatSection, type ChatSearchParams } from "@/components/features/chat/chat-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Chat · DevJr 120",
};

export default function ChatPage({ searchParams }: { searchParams: ChatSearchParams }) {
  return (
    <Suspense fallback={<RouteLoading area="o chat" />}>
      <ChatSection searchParams={searchParams} />
    </Suspense>
  );
}
