import type { TrainingMetrics } from "./use-training-store";

interface MemoryBarProps {
  metrics: TrainingMetrics;
}

export function MemoryBar({ metrics }: MemoryBarProps) {
  const mem = metrics.memory;
  // Assume 24GB GPU, 36GB RAM as reference maximums (M4 Pro)
  const gpuMax = 24_000;
  const ramMax = 36_000;

  return (
    <div>
      <div className="flex items-center justify-between font-mono text-xs">
        {/* GPU */}
        <div className="flex items-center gap-3">
          <span className="text-white/30">GPU:</span>
          <span className="tabular-nums text-white/70">
            {(mem.gpu_mb / 1000).toFixed(1)}GB
          </span>
          <MiniBar value={mem.gpu_mb} max={gpuMax} />
          <span className="tabular-nums text-white/30">
            {Math.round((mem.gpu_mb / gpuMax) * 100)}%
          </span>
        </div>

        {/* RAM */}
        <div className="flex items-center gap-3">
          <span className="text-white/30">RAM:</span>
          <span className="tabular-nums text-white/70">
            {(mem.ram_mb / 1000).toFixed(1)}GB
          </span>
          <MiniBar value={mem.ram_mb} max={ramMax} />
          <span className="tabular-nums text-white/30">
            {Math.round((mem.ram_mb / ramMax) * 100)}%
          </span>
        </div>

        {/* Swap */}
        <div className="flex items-center gap-3">
          <span className="text-white/30">Swap:</span>
          <span
            className={`tabular-nums ${mem.swap_mb > 0 ? "text-red-400" : "text-white/70"}`}
          >
            {(mem.swap_mb / 1000).toFixed(1)}GB
          </span>
        </div>

        {/* Model size */}
        {metrics.model_size_mb != null && (
          <div className="flex items-center gap-3">
            <span className="text-white/30">Model:</span>
            <span className="tabular-nums text-white/70">
              {metrics.model_size_mb}MB
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniBar({ value, max }: { value: number; max: number }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="h-1.5 w-16 bg-white/5">
      <div
        className={`h-full transition-[width] duration-500 ${
          pct > 80 ? "bg-red-500/60" : pct > 50 ? "bg-orange-500/40" : "bg-white/20"
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
