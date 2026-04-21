import { useEffect, useState } from "react";
import { AlertCircle, ExternalLink, Heart, Loader2, Download, Cpu } from "lucide-react";
import { GlowCard } from "@/shared/components/glow-card";
import {
  fetchPeerModels,
  formatCompactNumber,
  formatParams,
  type PeerFetchResult,
} from "@/shared/lib/huggingface";

/**
 * Peer models we benchmark ourselves against. All are real HF IDs —
 * the component fetches live stats and tolerates individual 404s.
 */
const PEER_IDS: readonly string[] = [
  "HuggingFaceTB/SmolLM-135M",
  "prism-ml/Bonsai-8B-gguf",
  "TinyLlama/TinyLlama-1.1B-Chat-v1.0",
  "EleutherAI/pythia-1b",
];

/** Self-reported Meridian row. Not on HF — our own frontier-model reference. */
const MERIDIAN_ROW = {
  id: "aperture/Meridian",
  label: "Meridian (ours)",
  params: "50M",
  downloads: null,
  likes: null,
  hardware: "M4 Pro",
  note: "Self-reported — not on HF",
} as const;

type LoadState =
  | { readonly kind: "loading" }
  | { readonly kind: "ready"; readonly results: readonly PeerFetchResult[] }
  | { readonly kind: "error"; readonly message: string };

export function PeerModels() {
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchPeerModels(PEER_IDS, controller.signal)
      .then((results) => setState({ kind: "ready", results }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message = err instanceof Error ? err.message : "Network error";
        setState({ kind: "error", message });
      });
    return () => controller.abort();
  }, []);

  if (state.kind === "loading") {
    return (
      <GlowCard>
        <div className="flex items-center justify-center gap-3 p-12 text-foreground/40">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Fetching live peer stats from HuggingFace…</span>
        </div>
      </GlowCard>
    );
  }

  if (state.kind === "error") {
    return (
      <GlowCard>
        <div className="flex flex-col items-center gap-3 p-10 text-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-400/20 bg-rose-400/[0.04]">
            <AlertCircle className="h-4 w-4 text-rose-400/70" />
          </div>
          <div>
            <p className="text-sm text-foreground/60">Couldn't reach HuggingFace</p>
            <p className="mt-1 font-mono text-xs text-foreground/30">{state.message}</p>
          </div>
        </div>
      </GlowCard>
    );
  }

  const rows = state.results;
  const anyOk = rows.some((r) => r.status === "ok");

  if (!anyOk) {
    return (
      <GlowCard>
        <div className="flex flex-col items-center gap-3 p-10 text-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/[0.06] bg-foreground/[0.02]">
            <Cpu className="h-4 w-4 text-foreground/40" />
          </div>
          <p className="text-sm text-foreground/50">
            No peer data available right now. HuggingFace may be rate-limiting.
          </p>
        </div>
      </GlowCard>
    );
  }

  return (
    <GlowCard>
      <div className="p-6 lg:p-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Peer models — live</h2>
            <p className="mt-1 text-sm text-foreground/30">
              Real stats from the HuggingFace Hub. Refreshed every 10 minutes.
            </p>
          </div>
          <span className="hidden rounded-full border border-emerald-400/20 bg-emerald-400/[0.04] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400/70 sm:inline-block">
            Live
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-foreground/[0.06] text-left">
                <th className="py-2.5 pr-4 text-[11px] font-semibold uppercase tracking-wider text-foreground/30">
                  Model
                </th>
                <th className="py-2.5 px-4 text-[11px] font-semibold uppercase tracking-wider text-foreground/30">
                  Params
                </th>
                <th className="py-2.5 px-4 text-right text-[11px] font-semibold uppercase tracking-wider text-foreground/30">
                  Downloads
                </th>
                <th className="py-2.5 px-4 text-right text-[11px] font-semibold uppercase tracking-wider text-foreground/30">
                  Likes
                </th>
                <th className="py-2.5 pl-4 text-right text-[11px] font-semibold uppercase tracking-wider text-foreground/30">
                  Source
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Meridian self-reported row */}
              <tr className="border-b border-foreground/[0.04] bg-foreground/[0.015]">
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-foreground/50" />
                    <span className="font-medium text-foreground/90">
                      {MERIDIAN_ROW.label}
                    </span>
                  </div>
                  <p className="mt-0.5 pl-3.5 text-[11px] text-foreground/25">
                    {MERIDIAN_ROW.note}
                  </p>
                </td>
                <td className="px-4 font-mono text-foreground/70">{MERIDIAN_ROW.params}</td>
                <td className="px-4 text-right font-mono text-foreground/30">—</td>
                <td className="px-4 text-right font-mono text-foreground/30">—</td>
                <td className="pl-4 text-right font-mono text-[11px] text-foreground/30">
                  internal
                </td>
              </tr>

              {/* Peer rows */}
              {rows.map((row) => {
                if (row.status === "error") {
                  return (
                    <tr key={row.id} className="border-b border-foreground/[0.04]">
                      <td className="py-3 pr-4">
                        <span className="font-medium text-foreground/40">{row.id}</span>
                      </td>
                      <td className="px-4 font-mono text-foreground/25">—</td>
                      <td className="px-4 text-right font-mono text-foreground/25">—</td>
                      <td className="px-4 text-right font-mono text-foreground/25">—</td>
                      <td className="pl-4 text-right">
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/15 bg-rose-400/[0.03] px-2 py-0.5 font-mono text-[10px] text-rose-400/70">
                          <AlertCircle className="h-2.5 w-2.5" />
                          unavailable
                        </span>
                      </td>
                    </tr>
                  );
                }

                const s = row.stats;
                const paramLabel = formatParams(s.paramsTotal);

                return (
                  <tr
                    key={row.id}
                    className="border-b border-foreground/[0.04] transition-colors hover:bg-foreground/[0.015]"
                  >
                    <td className="py-3 pr-4">
                      <a
                        href={`https://huggingface.co/${s.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-foreground/80 transition-colors hover:text-foreground"
                      >
                        {s.id}
                        <ExternalLink className="h-3 w-3 text-foreground/30" />
                      </a>
                      {s.pipelineTag && (
                        <p className="mt-0.5 font-mono text-[11px] text-foreground/25">
                          {s.pipelineTag}
                        </p>
                      )}
                    </td>
                    <td className="px-4 font-mono text-foreground/70">{paramLabel}</td>
                    <td className="px-4 text-right">
                      <span className="inline-flex items-center gap-1 font-mono text-foreground/70">
                        <Download className="h-3 w-3 text-foreground/30" />
                        {formatCompactNumber(s.downloads)}
                      </span>
                    </td>
                    <td className="px-4 text-right">
                      <span className="inline-flex items-center gap-1 font-mono text-foreground/70">
                        <Heart className="h-3 w-3 text-foreground/30" />
                        {formatCompactNumber(s.likes)}
                      </span>
                    </td>
                    <td className="pl-4 text-right font-mono text-[11px] text-foreground/30">
                      HuggingFace
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-xs text-foreground/25">
          Downloads and likes are the HuggingFace Hub's adoption signals.
          Bonsai represents the 1-bit quantized route. SmolLM-135M is the closest
          peer to Meridian's parameter count. TinyLlama and Pythia are the widely
          cited 1B-class baselines.
        </p>
      </div>
    </GlowCard>
  );
}
