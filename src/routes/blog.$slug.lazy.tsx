/* eslint-disable react-refresh/only-export-components */
import { createLazyFileRoute } from "@tanstack/react-router";
import { BlogPostPage } from "@/features/blog/blog-post";

function BlogPostRoute() {
  const { slug } = Route.useParams();
  return <BlogPostPage slug={slug} />;
}

export const Route = createLazyFileRoute("/blog/$slug")({
  component: BlogPostRoute,
});
