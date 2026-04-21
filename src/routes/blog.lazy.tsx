import { createLazyFileRoute } from "@tanstack/react-router";
import { BlogIndex } from "@/features/blog/blog-index";

export const Route = createLazyFileRoute("/blog")({
  component: BlogIndex,
});
