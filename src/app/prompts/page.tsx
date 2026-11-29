import type { Metadata } from "next";
import { Suspense } from "react";
import { PromptsSection } from "@/components/features/prompts/prompts-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Prompts · DevJr 120",
};

export default function PromptsPage() {
  return (
    <Suspense fallback={<RouteLoading area="os prompts" />}>
      <PromptsSection />
    </Suspense>
  );
}
