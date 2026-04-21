import { useEffect, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  FolderGit2,
  GitFork,
  Loader2,
  Scale,
  Star,
} from "lucide-react";
import { GlowCard } from "@/shared/components/glow-card";
import {
  fetchRepoStats,
  formatCompactNumber,
  formatRelativeTime,
  type GitHubRepoStats,
} from "@/shared/lib/github";

/**
 * GitHub repo whose stats fill this block. Configurable via
 * VITE_GITHUB_REPO for deployments pointing at a different fork.
 * Default targets a peer model's repo — easy to swap to the live
 * Aperture repo when it goes public.
 */
const DEFAULT_REPO = "jzhang38/TinyLlama";
const configuredRepo = import.meta.env.VITE_GITHUB_REPO as string | undefined;
const REPO_SLUG = configuredRepo && configuredRepo.trim().length > 0 ? configuredRepo : DEFAULT_REPO;

type LoadState =
  | { readonly kind: "loading" }
  | { readonly kind: "ready"; readonly data: GitHubRepoStats }
  | { readonly kind: "error"; readonly message: string };

export function RepoStats() {
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchRepoStats(REPO_SLUG, controller.signal)
      .then((data) => setState({ kind: "ready", data }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message = err instanceof Error ? err.message : "Network error";
        setState({ kind: "error", message });
      });
    return () => controller.abort();
  }, []);

  return (
    <GlowCard>
      <div className="p-8 lg:p-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FolderGit2 className="h-5 w-5 text-foreground/60" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-foreground/40">
                Repository
              </p>
              <p className="font-mono text-sm text-foreground/60">{REPO_SLUG}</p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.04] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400/70">
            Live
          </span>
        </div>

        {state.kind === "loading" && (
          <div className="flex items-center gap-3 py-8 text-foreground/40">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Reading from the GitHub API…</span>
          </div>
        )}

        {state.kind === "error" && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-400/15 bg-rose-400/[0.03] p-4">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400/70" />
            <div className="min-w-0">
              <p className="text-sm text-foreground/70">Couldn't reach GitHub</p>
              <p className="mt-1 font-mono text-xs text-foreground/40">{state.message}</p>
              <a
                href={`https://github.com/${REPO_SLUG}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs text-foreground/50 hover:text-foreground/80"
              >
                Open on GitHub anyway
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        )}

        {state.kind === "ready" && (
          <>
            {state.data.description && (
              <p className="mb-6 text-sm leading-relaxed text-foreground/50">
                {state.data.description}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCell
                icon={<Star className="h-3.5 w-3.5 text-foreground/40" />}
                value={formatCompactNumber(state.data.stars)}
                label="Stars"
              />
              <StatCell
                icon={<GitFork className="h-3.5 w-3.5 text-foreground/40" />}
                value={formatCompactNumber(state.data.forks)}
                label="Forks"
              />
              <StatCell
                icon={<AlertCircle className="h-3.5 w-3.5 text-foreground/40" />}
                value={formatCompactNumber(state.data.openIssues)}
                label="Open issues"
              />
              <StatCell
                icon={<Scale className="h-3.5 w-3.5 text-foreground/40" />}
                value={state.data.license ?? "—"}
                label="License"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] text-foreground/30">
              {state.data.language && (
                <span className="rounded-full border border-foreground/[0.06] bg-foreground/[0.02] px-2.5 py-0.5 font-mono">
                  {state.data.language}
                </span>
              )}
              {state.data.pushedAt && (
                <span className="font-mono">
                  Updated {formatRelativeTime(state.data.pushedAt)}
                </span>
              )}
              {state.data.topics.slice(0, 3).map((topic) => (
                <span
                  key={topic}
                  className="rounded-full border border-foreground/[0.06] bg-foreground/[0.02] px-2.5 py-0.5 font-mono"
                >
                  {topic}
                </span>
              ))}
            </div>

            <a
              href={state.data.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-1.5 text-xs text-foreground/50 transition-colors hover:text-foreground/80"
            >
              View on GitHub
              <ExternalLink className="h-3 w-3" />
            </a>
          </>
        )}
      </div>
    </GlowCard>
  );
}

interface StatCellProps {
  readonly icon: React.ReactNode;
  readonly value: string;
  readonly label: string;
}

function StatCell({ icon, value, label }: StatCellProps) {
  return (
    <div className="rounded-lg border border-foreground/[0.04] bg-foreground/[0.02] px-4 py-3">
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="font-mono text-lg font-semibold text-foreground/85">{value}</span>
      </div>
      <p className="mt-0.5 text-[11px] text-foreground/30">{label}</p>
    </div>
  );
}
