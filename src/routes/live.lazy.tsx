import { createLazyFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/features/live/live-page";

export const Route = createLazyFileRoute("/live")({
  component: LivePage,
});
