import { createLazyFileRoute } from "@tanstack/react-router";
import { PlaygroundPage } from "@/features/playground/playground-page";

export const Route = createLazyFileRoute("/playground")({
  component: PlaygroundPage,
});
