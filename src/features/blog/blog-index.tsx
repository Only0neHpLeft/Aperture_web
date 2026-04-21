import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import { BlurFade } from "@/shared/ui/blur-fade";
import { GlowCard } from "@/shared/components/glow-card";
import { POSTS } from "@/features/blog/data/posts";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function BlogIndex() {
  return (
    <div className="mx-auto max-w-4xl px-6 pt-32 pb-24">
      <BlurFade delay={0.1}>
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-foreground/30">
          Long-form
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">Blog</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/35">
          Technical writeups, architecture deep-dives, and the reasoning behind every model decision.
          The changelog tracks <em>what</em>. This is <em>why</em>.
        </p>
      </BlurFade>

      <div className="mt-16 flex flex-col gap-4">
        {POSTS.map((post, i) => (
          <BlurFade key={post.slug} delay={0.15 + i * 0.05} inView>
            <Link
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="block"
            >
              <GlowCard>
                <article className="group flex flex-col gap-4 p-8 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-semibold text-foreground transition-colors sm:text-2xl">
                      {post.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-foreground/50">{post.summary}</p>

                    <div className="mt-5 flex flex-wrap items-center gap-4 text-[11px] text-foreground/30">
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

                    {post.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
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
                  </div>

                  <div className="flex shrink-0 items-center gap-1 text-xs text-foreground/30 transition-all group-hover:gap-2 group-hover:text-foreground/60">
                    Read
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </div>
                </article>
              </GlowCard>
            </Link>
          </BlurFade>
        ))}
      </div>
    </div>
  );
}
