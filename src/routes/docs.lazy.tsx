import { createLazyFileRoute } from "@tanstack/react-router";
import { DocsPage } from "@/features/docs/docs-page";

export const Route = createLazyFileRoute("/docs")({
  component: DocsPage,
});
