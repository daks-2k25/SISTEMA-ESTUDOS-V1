import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantsSection } from "@/components/features/chat/assistants-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Assistentes do chat · DevJr 120",
};

export default function AssistantsPage() {
  return (
    <Suspense fallback={<RouteLoading area="os assistentes" />}>
      <AssistantsSection />
    </Suspense>
  );
}
