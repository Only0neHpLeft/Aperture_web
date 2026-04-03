import { useEffect, useRef } from "react";
import { useTrainingStore, type TrainingMetrics } from "./use-training-store";
import { StatusBar } from "./status-bar";
import { MetricCard } from "./metric-card";
import { LossChart, ModuleLosses } from "./loss-chart";
import { ExperimentCard } from "./experiment-card";
import { GenerationPanel } from "./generation-panel";
import { MemoryBar } from "./memory-bar";

export function LivePage() {
  const { metrics, connected, connect, disconnect } = useTrainingStore();
  const lastActiveMetrics = useRef<TrainingMetrics | null>(null);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  const active = metrics?.active ?? false;

  // Stash last active metrics for completion summary
  if (active && metrics) {
    lastActiveMetrics.current = metrics;
  }

  // ── Browser tab title ────────────────────────────────────────────
  useEffect(() => {
    if (active && metrics) {
      document.title = `step ${metrics.step}/${metrics.max_steps} · ${metrics.loss.toFixed(3)} — Meridian Live`;
    } else if (lastActiveMetrics.current && !active) {
      document.title = "Training Complete — Meridian Live";
    } else {
      document.title = "Live — Aperture";
    }
    return () => {
      document.title = "Aperture";
    };
  }, [active, metrics]);

  // ── Inactive: standby or completion summary ──────────────────────
  if (!active) {
    const last = lastActiveMetrics.current;
    const showSummary = last !== null;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6">
        <div className="animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]">
          <div className="dashed-corners bg-white/[0.02] px-16 py-12 text-center">
            {showSummary ? (
              <>
                <div className="mx-auto mb-4 h-2.5 w-2.5 rounded-full bg-green-500/60" />
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-foreground/50">
                  TRAINING COMPLETE
                </p>
                <div className="mt-6 grid grid-cols-2 gap-x-10 gap-y-3 text-left font-mono text-xs">
                  <SummaryKV label="BEST VAL" value={last.best_val?.toFixed(3) ?? "—"} accent />
                  <SummaryKV label="FINAL LOSS" value={last.loss.toFixed(3)} />
                  <SummaryKV label="STEPS" value={`${last.step.toLocaleString()} / ${last.max_steps.toLocaleString()}`} />
                  <SummaryKV label="ELAPSED" value={formatTime(last.elapsed_s)} />
                  <SummaryKV label="TOK/S" value={last.tok_s.toLocaleString()} />
                  <SummaryKV label="CONFIG" value={last.config} />
                </div>
                {last.best_val != null && last.loss_history.length > 1 && (
                  <p className="mt-5 font-mono text-[10px] text-green-400/60">
                    {((1 - last.best_val / last.loss_history[0]) * 100).toFixed(1)}% improvement from start
                  </p>
                )}
              </>
            ) : (
              <>
                <div
                  className={`mx-auto mb-4 h-2.5 w-2.5 rounded-full ${
                    connected
                      ? "bg-white/20"
                      : "bg-white/5 animate-[live-pulse_2s_ease-in-out_infinite]"
                  }`}
                />
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-foreground/40">
                  {connected ? "NO ACTIVE TRAINING" : "CONNECTING..."}
                </p>
                <p className="mt-3 font-mono text-[10px] text-foreground/20">
                  Start a training run to see live metrics here
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Active: full dashboard ───────────────────────────────────────
  if (!metrics) return null;

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 pt-20">
      {/* Status bar */}
      <Panel>
        <StatusBar metrics={metrics} connected={connected} />
      </Panel>

      {/* Metric cards row */}
      <div className="mt-5 flex items-stretch justify-center gap-4">
        <MetricCard
          label="VAL LOSS"
          value={metrics.val_loss?.toFixed(3) ?? "—"}
          accent
        />
        <MetricCard
          label="TRAIN LOSS"
          value={metrics.loss.toFixed(3)}
        />
        <MetricCard
          label="STEPS"
          value={metrics.step.toLocaleString()}
          sub={`/ ${metrics.max_steps.toLocaleString()}`}
        />
        <MetricCard
          label="TOK/S"
          value={metrics.tok_s.toLocaleString()}
        />
        {metrics.spiking && (
          <MetricCard
            label="SPIKING"
            value={`${(metrics.spiking.sparsity * 100).toFixed(0)}%`}
          />
        )}
        <MetricCard
          label="LR"
          value={metrics.lr.toExponential(1)}
        />
      </div>

      {/* Main content — two columns */}
      <div className="mt-5 flex flex-1 gap-5">
        {/* Left column — charts + generation */}
        <div className="flex flex-1 flex-col gap-5">
          <Panel>
            <LossChart metrics={metrics} />
          </Panel>
          <Panel>
            <ModuleLosses
              module_losses={metrics.module_losses}
              sgr_recon={metrics.sgr_recon}
            />
          </Panel>
          <Panel>
            <GenerationPanel sample={metrics.generation_sample} />
          </Panel>
        </div>

        {/* Right column — experiment info */}
        <div className="flex w-80 shrink-0 flex-col gap-5">
          <Panel>
            <ExperimentCard metrics={metrics} />
          </Panel>
        </div>
      </div>

      {/* Bottom memory bar */}
      <div className="mt-5 mb-6">
        <Panel>
          <MemoryBar metrics={metrics} />
        </Panel>
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="dashed-corners bg-white/[0.02] p-4">{children}</div>
  );
}

function SummaryKV({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <span className="text-[10px] uppercase tracking-[0.1em] text-white/30">{label}</span>
      <p className={`tabular-nums ${accent ? "text-orange-400" : "text-white/80"}`}>{value}</p>
    </div>
  );
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h${String(m).padStart(2, "0")}m`;
  return `${m}m${String(s).padStart(2, "0")}s`;
}
