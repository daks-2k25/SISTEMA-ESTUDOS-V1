import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizDaySection } from "@/components/features/quiz/quiz-day-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Quiz do dia · DevJr 120",
};

interface QuizDayPageProps {
  params: Promise<{ dia: string }>;
}

export default function QuizDayPage({ params }: QuizDayPageProps) {
  return (
    <Suspense fallback={<RouteLoading area="o quiz" />}>
      <QuizDaySection params={params} />
    </Suspense>
  );
}
