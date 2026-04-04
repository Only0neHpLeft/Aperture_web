import { createLazyFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/shared/components/coming-soon";

export const Route = createLazyFileRoute("/status")({
  component: () => (
    <ComingSoon
      title="Status"
      desc="Real-time model availability, API health, and system uptime. Monitor every service in the Aperture infrastructure."
    />
  ),
});
