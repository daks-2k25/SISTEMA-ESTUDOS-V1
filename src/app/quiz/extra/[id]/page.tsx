import type { Metadata } from "next";
import { Suspense } from "react";
import { GeneratedQuizSection } from "@/components/features/quiz/generated-quiz-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Quiz extra · DevJr 120",
};

export default function GeneratedQuizPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<RouteLoading area="o quiz" />}>
      <GeneratedQuizSection params={params} />
    </Suspense>
  );
}
