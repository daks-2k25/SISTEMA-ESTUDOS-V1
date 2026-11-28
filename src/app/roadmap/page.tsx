import type { Metadata } from "next";
import { Suspense } from "react";
import { RoadmapSection } from "@/components/features/roadmap-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Roadmap · DevJr 120",
};

export default function RoadmapPage() {
  return (
    <Suspense fallback={<RouteLoading area="o roadmap" />}>
      <RoadmapSection />
    </Suspense>
  );
}
