import type { TrainingMetrics } from "./use-training-store";

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h${String(m).padStart(2, "0")}m`;
  return `${m}m${String(s).padStart(2, "0")}s`;
}

function estimateEta(metrics: TrainingMetrics): string {
  if (metrics.step === 0 || metrics.elapsed_s === 0) return "--";
  const remaining = metrics.max_steps - metrics.step;
  const secPerStep = metrics.elapsed_s / metrics.step;
  return formatTime(remaining * secPerStep);
}

interface StatusBarProps {
  metrics: TrainingMetrics | null;
  connected: boolean;
}

export function StatusBar({ metrics, connected }: StatusBarProps) {
  const active = metrics?.active ?? false;

  return (
    <div>
      <div className="flex items-center justify-between">
        {/* Left — status + config */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                active
                  ? "bg-red-500 animate-[live-pulse_2s_ease-in-out_infinite]"
                  : connected
                    ? "bg-white/20"
                    : "bg-white/10"
              }`}
            />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-white/90">
              {active
                ? `LIVE: ${(metrics?.backend ?? "MERIDIAN").toUpperCase()}//TRAINING`
                : connected
                  ? "STANDBY"
                  : "DISCONNECTED"}
            </span>
          </div>
          {active && metrics && (
            <>
              <span className="font-mono text-xs text-white/40">
                CONFIG #{metrics.config_num}
              </span>
              <span className="font-mono text-xs text-orange-500 uppercase">
                STATUS: ACTIVE
              </span>
            </>
          )}
        </div>

        {/* Right — progress */}
        {active && metrics && (
          <div className="flex items-center gap-6 font-mono text-xs text-white/40">
            <span>
              step{" "}
              <span className="text-white/80">
                {metrics.step.toLocaleString()}
              </span>
              /{metrics.max_steps.toLocaleString()}
            </span>
            <span>
              elapsed{" "}
              <span className="text-white/80">
                {formatTime(metrics.elapsed_s)}
              </span>
            </span>
            <span>
              ETA{" "}
              <span className="text-white/80">{estimateEta(metrics)}</span>
            </span>
            <span>
              tok/s{" "}
              <span className="text-white/80">
                {metrics.tok_s.toLocaleString()}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {active && metrics && (
        <div className="mt-2 h-px w-full bg-white/5">
          <div
            className="h-full bg-orange-500/60 transition-[width] duration-1000"
            style={{
              width: `${(metrics.step / metrics.max_steps) * 100}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}
