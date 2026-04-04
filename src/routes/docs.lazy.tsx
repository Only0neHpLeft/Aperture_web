import { createLazyFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/shared/components/coming-soon";

export const Route = createLazyFileRoute("/docs")({
  component: () => (
    <ComingSoon
      title="Docs"
      desc="API reference, model cards, integration guides, and SDK documentation. Everything you need to build with Aperture."
    />
  ),
});
