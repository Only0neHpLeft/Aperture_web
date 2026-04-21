/**
 * Lightweight client for the public GitHub REST API.
 * Unauthenticated quota is 60 req/hr/IP — cache aggressively.
 */

const BASE_URL = "https://api.github.com";
const CACHE_PREFIX = "gh-cache:";
const CACHE_TTL_MS = 15 * 60 * 1000;

export interface GitHubRepoStats {
  readonly fullName: string;
  readonly stars: number;
  readonly forks: number;
  readonly watchers: number;
  readonly openIssues: number;
  readonly language: string | null;
  readonly topics: readonly string[];
  readonly pushedAt: string | null;
  readonly license: string | null;
  readonly htmlUrl: string;
  readonly description: string | null;
}

interface GitHubApiRepo {
  readonly full_name?: string;
  readonly stargazers_count?: number;
  readonly forks_count?: number;
  readonly subscribers_count?: number;
  readonly watchers_count?: number;
  readonly open_issues_count?: number;
  readonly language?: string | null;
  readonly topics?: readonly string[];
  readonly pushed_at?: string;
  readonly license?: { readonly spdx_id?: string | null } | null;
  readonly html_url?: string;
  readonly description?: string | null;
}

function readCache(key: string): GitHubRepoStats | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { readonly ts: number; readonly data: GitHubRepoStats };
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(key: string, data: GitHubRepoStats): void {
  try {
    window.sessionStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ ts: Date.now(), data }),
    );
  } catch {
    // Ignore storage failures.
  }
}

function normalize(raw: GitHubApiRepo, fallback: string): GitHubRepoStats {
  return {
    fullName: raw.full_name ?? fallback,
    stars: raw.stargazers_count ?? 0,
    forks: raw.forks_count ?? 0,
    watchers: raw.subscribers_count ?? raw.watchers_count ?? 0,
    openIssues: raw.open_issues_count ?? 0,
    language: raw.language ?? null,
    topics: raw.topics ?? [],
    pushedAt: raw.pushed_at ?? null,
    license: raw.license?.spdx_id ?? null,
    htmlUrl: raw.html_url ?? `https://github.com/${fallback}`,
    description: raw.description ?? null,
  };
}

/**
 * Fetch repo stats. `repo` is an "owner/name" slug.
 */
export async function fetchRepoStats(
  repo: string,
  signal?: AbortSignal,
): Promise<GitHubRepoStats> {
  const cached = readCache(repo);
  if (cached) return cached;

  const res = await fetch(`${BASE_URL}/repos/${repo}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  });

  if (!res.ok) {
    if (res.status === 403) {
      throw new Error(
        "GitHub rate limit reached. Unauthenticated API is capped at 60 req/hour per IP.",
      );
    }
    if (res.status === 404) {
      throw new Error(`Repository not found: ${repo}`);
    }
    throw new Error(`GitHub ${res.status} for ${repo}`);
  }

  const raw = (await res.json()) as GitHubApiRepo;
  const stats = normalize(raw, repo);
  writeCache(repo, stats);
  return stats;
}

export function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "unknown";
  const diff = Date.now() - then;
  const minutes = Math.floor(diff / (60 * 1000));
  if (minutes < 60) return minutes <= 1 ? "just now" : `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
}

export function formatCompactNumber(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}
