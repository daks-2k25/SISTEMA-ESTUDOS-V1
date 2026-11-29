import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizListSection } from "@/components/features/quiz/quiz-list-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Quiz · DevJr 120",
};

export default function QuizPage() {
  return (
    <Suspense fallback={<RouteLoading area="os quizzes" />}>
      <QuizListSection />
    </Suspense>
  );
}
