"use client";

import { RouteError } from "@/components/features/route-error";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorsError({ reset }: ErrorProps) {
  return <RouteError area="o caderno de erros" reset={reset} />;
}
