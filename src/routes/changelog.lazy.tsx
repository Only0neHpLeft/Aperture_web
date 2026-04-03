import { createLazyFileRoute } from "@tanstack/react-router";
import { ChangelogPage } from "@/features/changelog/changelog-page";

export const Route = createLazyFileRoute("/changelog")({
  component: ChangelogPage,
});
