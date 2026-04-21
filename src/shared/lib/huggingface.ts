/**
 * Lightweight client for the public HuggingFace Hub API.
 * Unauthenticated endpoints only — ~100 req/hr/IP is plenty for this page.
 *
 * Response cache lives in sessionStorage with a 10-minute TTL so hot reloads
 * and tab switches don't hammer the API.
 */

const BASE_URL = "https://huggingface.co/api";
const CACHE_PREFIX = "hf-cache:";
const CACHE_TTL_MS = 10 * 60 * 1000;

export interface HfModelStats {
  readonly id: string;
  readonly downloads: number;
  readonly likes: number;
  readonly tags: readonly string[];
  readonly pipelineTag: string | null;
  readonly library: string | null;
  readonly lastModified: string | null;
  readonly paramsTotal: number | null;
}

export type PeerFetchResult =
  | { readonly status: "ok"; readonly id: string; readonly stats: HfModelStats }
  | { readonly status: "error"; readonly id: string; readonly error: string };

interface HfApiModel {
  readonly id?: string;
  readonly downloads?: number;
  readonly likes?: number;
  readonly tags?: readonly string[];
  readonly pipeline_tag?: string;
  readonly library_name?: string;
  readonly lastModified?: string;
  readonly safetensors?: { readonly total?: number };
}

function readCache(key: string): HfModelStats | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { readonly ts: number; readonly data: HfModelStats };
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(key: string, data: HfModelStats): void {
  try {
    window.sessionStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ ts: Date.now(), data }),
    );
  } catch {
    // Ignore storage failures (private mode, quota).
  }
}

function normalize(raw: HfApiModel, fallbackId: string): HfModelStats {
  return {
    id: raw.id ?? fallbackId,
    downloads: typeof raw.downloads === "number" ? raw.downloads : 0,
    likes: typeof raw.likes === "number" ? raw.likes : 0,
    tags: raw.tags ?? [],
    pipelineTag: raw.pipeline_tag ?? null,
    library: raw.library_name ?? null,
    lastModified: raw.lastModified ?? null,
    paramsTotal:
      raw.safetensors && typeof raw.safetensors.total === "number"
        ? raw.safetensors.total
        : null,
  };
}

export async function fetchModelStats(
  modelId: string,
  signal?: AbortSignal,
): Promise<HfModelStats> {
  const cached = readCache(modelId);
  if (cached) return cached;

  const res = await fetch(`${BASE_URL}/models/${modelId}`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!res.ok) {
    throw new Error(`HuggingFace ${res.status} for ${modelId}`);
  }

  const raw = (await res.json()) as HfApiModel;
  const stats = normalize(raw, modelId);
  writeCache(modelId, stats);
  return stats;
}

export async function fetchPeerModels(
  modelIds: readonly string[],
  signal?: AbortSignal,
): Promise<readonly PeerFetchResult[]> {
  const settled = await Promise.allSettled(
    modelIds.map((id) => fetchModelStats(id, signal)),
  );

  return settled.map((result, idx): PeerFetchResult => {
    const id = modelIds[idx];
    if (result.status === "fulfilled") {
      return { status: "ok", id, stats: result.value };
    }
    const err = result.reason;
    const message = err instanceof Error ? err.message : "Unknown error";
    return { status: "error", id, error: message };
  });
}

export function formatCompactNumber(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "0";
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}

export function formatParams(total: number | null): string {
  if (total === null) return "—";
  if (total >= 1_000_000_000) return `${(total / 1_000_000_000).toFixed(2)}B`;
  if (total >= 1_000_000) return `${Math.round(total / 1_000_000)}M`;
  return `${Math.round(total / 1_000)}K`;
}
