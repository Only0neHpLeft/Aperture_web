import { SectionHeader } from "./loss-chart";
import type { TrainingMetrics } from "./use-training-store";

interface ExperimentCardProps {
  metrics: TrainingMetrics;
}

export function ExperimentCard({ metrics }: ExperimentCardProps) {
  const improvement =
    metrics.best_val != null && metrics.loss_history.length > 0
      ? (
          ((metrics.best_val - metrics.loss_history[0]) /
            metrics.loss_history[0]) *
          100
        ).toFixed(1)
      : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Experiment info */}
      <div>
        <SectionHeader label="EXPERIMENT" />
        <div className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2 font-mono text-xs">
          <KV label="CONFIG" value={metrics.config} />
          <KV label="EXP ID" value={String(metrics.exp_id)} />
          <KV label="DATASET" value={metrics.dataset?.toUpperCase() ?? "—"} />
          <KV label="DEVICE" value={metrics.device?.toUpperCase() ?? "—"} />
          <KV
            label="LAMBDA"
            value={metrics.sgr_recon.length > 0 ? "SGR" : "—"}
          />
          <KV label="BACKEND" value={metrics.backend?.toUpperCase() ?? "—"} />
          <KV label="LR" value={metrics.lr?.toExponential(1) ?? "—"} />
          <KV
            label="STEPS"
            value={`${metrics.step}/${metrics.max_steps}`}
          />
        </div>
      </div>

      {/* Spiking */}
      {metrics.spiking && (
        <div>
          <SectionHeader label="SPIKING" />
          <div className="mt-3 grid grid-cols-3 gap-x-6 gap-y-2 font-mono text-xs">
            <KV label="SPARSITY" value={`${(metrics.spiking.sparsity * 100).toFixed(0)}%`} />
            <KV label="THRESHOLD" value={metrics.spiking.threshold.toFixed(3)} />
            <KV label="BETA" value={metrics.spiking.beta.toFixed(2)} />
          </div>
          {/* Sparsity bar */}
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 bg-white/5">
              <div
                className="h-full bg-cyan-500/60 transition-[width] duration-500"
                style={{ width: `${metrics.spiking.sparsity * 100}%` }}
              />
            </div>
            <span className="font-mono text-[10px] tabular-nums text-cyan-400/60">
              {(metrics.spiking.sparsity * 100).toFixed(0)}%
            </span>
          </div>
          <div className="mt-1.5 font-mono text-xs">
            <span className="text-white/40">CONFIDENCE: </span>
            <span className="tabular-nums text-white/70">
              {metrics.spiking.confidence.toFixed(3)}
            </span>
          </div>
        </div>
      )}

      {/* Best result */}
      {metrics.best_val != null && (
        <div>
          <SectionHeader label="BEST RESULT" />
          <div className="mt-2 font-mono">
            <span className="text-xl font-bold tabular-nums text-white">
              {metrics.best_val.toFixed(3)}
            </span>
            {metrics.best_val_step != null && (
              <span className="ml-2 text-xs text-white/30">
                @ step {metrics.best_val_step.toLocaleString()}
              </span>
            )}
            {improvement != null && (
              <div className="mt-1 text-xs">
                <span className="text-green-400">
                  {Number(improvement) <= 0 ? "▼" : "▲"}{" "}
                  {Math.abs(Number(improvement))}% from start
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Key-value pair ─────────────────────────────────────────────────

function KV({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-[0.1em] text-white/30">
        {label}
      </span>
      <span className="tabular-nums text-white/80">{value}</span>
    </div>
  );
}
