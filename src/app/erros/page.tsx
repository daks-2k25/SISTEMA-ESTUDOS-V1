import type { Metadata } from "next";
import { Suspense } from "react";
import { ErrorsSection, type ErrorsSearchParams } from "@/components/features/errors/errors-section";
import { RouteLoading } from "@/components/features/route-loading";

export const metadata: Metadata = {
  title: "Caderno de erros · DevJr 120",
};

export default function ErrorsPage({ searchParams }: { searchParams: ErrorsSearchParams }) {
  return (
    <Suspense fallback={<RouteLoading area="o caderno de erros" />}>
      <ErrorsSection searchParams={searchParams} />
    </Suspense>
  );
}
