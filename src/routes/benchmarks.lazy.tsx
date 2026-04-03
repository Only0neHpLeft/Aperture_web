import { createLazyFileRoute } from "@tanstack/react-router";
import { BenchmarksPage } from "@/features/benchmarks/benchmarks-page";

export const Route = createLazyFileRoute("/benchmarks")({
  component: BenchmarksPage,
});
