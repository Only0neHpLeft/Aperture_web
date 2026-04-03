import { createLazyFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/features/about/about-page";

export const Route = createLazyFileRoute("/about")({
  component: AboutPage,
});
