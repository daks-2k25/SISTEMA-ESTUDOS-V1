import type { Metadata } from "next";
import { Suspense } from "react";
import { RouteLoading } from "@/components/features/route-loading";
import { WeakPointsSection } from "@/components/features/quiz/weak-points-section";

export const metadata: Metadata = {
  title: "Pontos fracos · DevJr 120",
};

export default function WeakPointsPage() {
  return (
    <Suspense fallback={<RouteLoading area="os pontos fracos" />}>
      <WeakPointsSection />
    </Suspense>
  );
}
