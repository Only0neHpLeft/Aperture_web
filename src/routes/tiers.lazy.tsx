import { createLazyFileRoute } from "@tanstack/react-router";
import { TiersPage } from "@/features/tiers/tiers-page";

export const Route = createLazyFileRoute("/tiers")({
  component: TiersPage,
});
