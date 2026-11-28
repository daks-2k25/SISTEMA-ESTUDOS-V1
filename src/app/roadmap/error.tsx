"use client";

import { RouteError } from "@/components/features/route-error";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RoadmapError({ reset }: ErrorProps) {
  return <RouteError area="o roadmap" reset={reset} />;
}
