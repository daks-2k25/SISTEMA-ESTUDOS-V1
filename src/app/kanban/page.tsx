import type { Metadata } from "next";
import { Suspense } from "react";
import { KanbanSection } from "@/components/features/kanban-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Kanban · DevJr 120",
};

export default function KanbanPage() {
  return (
    <Suspense fallback={<RouteLoading area="o kanban" />}>
      <KanbanSection />
    </Suspense>
  );
}
