import { Link } from "@tanstack/react-router";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BlurFade } from "@/shared/ui/blur-fade";
import { findPost } from "@/features/blog/data/posts";

interface BlogPostPageProps {
  readonly slug: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function BlogPostPage({ slug }: BlogPostPageProps) {
  const post = findPost(slug);

  if (!post) {
    return (
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
        <h1 className="mb-3 text-3xl font-bold text-foreground">Post not found</h1>
        <p className="mb-8 text-sm text-foreground/40">
          This post doesn't exist or has been moved.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 rounded-full border border-foreground/10 px-5 py-2.5 text-sm text-foreground/60 transition-all hover:border-foreground/20 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to blog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 pt-32 pb-32">
      <BlurFade delay={0.05}>
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs text-foreground/35 transition-colors hover:text-foreground/70"
        >
          <ArrowLeft className="h-3 w-3" />
          All posts
        </Link>
      </BlurFade>

      <BlurFade delay={0.1}>
        <header className="mt-8">
          <div className="mb-4 flex flex-wrap items-center gap-4 text-[11px] text-foreground/30">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3 w-3" />
              {formatDate(post.publishedAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3 w-3" />
              {post.readingMinutes} min read
            </span>
            <span className="font-mono">{post.author}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-foreground/50">{post.summary}</p>

          {post.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-foreground/[0.06] bg-foreground/[0.03] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-foreground/40"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>
      </BlurFade>

      <BlurFade delay={0.2}>
        <article className="mt-12">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h2: ({ children }) => (
                <h2 className="mt-12 mb-4 text-2xl font-semibold tracking-tight text-foreground">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="mt-8 mb-3 text-xl font-semibold text-foreground/90">{children}</h3>
              ),
              p: ({ children }) => (
                <p className="my-4 text-[15px] leading-relaxed text-foreground/65">{children}</p>
              ),
              strong: ({ children }) => (
                <strong className="font-medium text-foreground/85">{children}</strong>
              ),
              em: ({ children }) => <em className="italic text-foreground/75">{children}</em>,
              ul: ({ children }) => (
                <ul className="my-4 flex flex-col gap-2 pl-2">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="my-4 flex list-decimal flex-col gap-2 pl-6 text-[15px] text-foreground/65">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="flex items-start gap-2 text-[15px] leading-relaxed text-foreground/65">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-foreground/25" />
                  <span className="min-w-0 flex-1">{children}</span>
                </li>
              ),
              a: ({ href, children }) => {
                const isInternal = typeof href === "string" && href.startsWith("/");
                if (isInternal && href) {
                  return (
                    <Link
                      to={href as "/"}
                      className="text-foreground/80 underline decoration-foreground/20 underline-offset-4 transition-colors hover:decoration-foreground/60"
                    >
                      {children}
                    </Link>
                  );
                }
                return (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground/80 underline decoration-foreground/20 underline-offset-4 transition-colors hover:decoration-foreground/60"
                  >
                    {children}
                  </a>
                );
              },
              code: ({ children }) => (
                <code className="rounded-md border border-foreground/[0.06] bg-foreground/[0.04] px-1.5 py-0.5 font-mono text-[13px] text-foreground/80">
                  {children}
                </code>
              ),
              pre: ({ children }) => (
                <pre className="my-6 overflow-x-auto rounded-xl border border-foreground/[0.06] bg-foreground/[0.02] p-5 font-mono text-[13px] leading-relaxed text-foreground/75">
                  {children}
                </pre>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-6 border-l-2 border-foreground/20 pl-4 text-foreground/60">
                  {children}
                </blockquote>
              ),
              hr: () => <hr className="my-10 border-foreground/[0.08]" />,
            }}
          >
            {post.content}
          </ReactMarkdown>
        </article>
      </BlurFade>
    </div>
  );
}
