"use client";

import { RouteError } from "@/components/features/route-error";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ChatError({ reset }: ErrorProps) {
  return <RouteError area="o chat" reset={reset} />;
}
