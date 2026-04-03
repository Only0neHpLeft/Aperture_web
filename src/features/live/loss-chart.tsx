import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { TrainingMetrics } from "./use-training-store";

interface LossChartProps {
  metrics: TrainingMetrics;
}

export function LossChart({ metrics }: LossChartProps) {
  // Build chart data — loss_history logged every 10 steps, val_history on eval intervals
  // Map both onto step numbers and merge
  const stepMap = new Map<number, { step: number; loss?: number; val?: number }>();

  metrics.loss_history.forEach((loss, i) => {
    const step = i * 10;
    stepMap.set(step, { step, loss });
  });

  // Spread val points across the timeline (eval_interval is typically 50 or 500 steps)
  const evalInterval = metrics.step > 0 && metrics.val_history.length > 0
    ? Math.round(metrics.step / metrics.val_history.length)
    : 500;
  metrics.val_history.forEach((val, i) => {
    const step = (i + 1) * evalInterval;
    const existing = stepMap.get(step);
    if (existing) {
      existing.val = val;
    } else {
      stepMap.set(step, { step, val });
    }
  });

  const data = Array.from(stepMap.values()).sort((a, b) => a.step - b.step);

  return (
    <div className="flex flex-col gap-3">
      <SectionHeader label="LOSS HISTORY" />
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 4, right: 8, bottom: 4, left: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.05)"
            />
            <XAxis
              dataKey="step"
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              tickLine={false}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={{
                background: "#1a1a1a",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 0,
                fontSize: 11,
                fontFamily: "monospace",
              }}
              labelStyle={{ color: "rgba(255,255,255,0.5)" }}
            />
            <Line
              type="monotone"
              dataKey="loss"
              stroke="#f97316"
              strokeWidth={1.5}
              dot={false}
              name="train"
            />
            <Line
              type="monotone"
              dataKey="val"
              stroke="#06b6d4"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              name="val"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ── Module losses + SGR reconciliation ─────────────────────────────

interface ModuleLossesProps {
  module_losses: number[];
  sgr_recon: number[];
}

export function ModuleLosses({ module_losses, sgr_recon }: ModuleLossesProps) {
  const avg =
    module_losses.length > 0
      ? module_losses.reduce((a, b) => a + b, 0) / module_losses.length
      : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Module losses */}
      <div>
        <SectionHeader label="MODULE LOSSES" />
        <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-xs">
          {module_losses.map((loss, i) => (
            <div key={i} className="flex justify-between">
              <span className="text-white/40">mod_{i}</span>
              <span className="tabular-nums text-white/80">
                {loss.toFixed(3)}
              </span>
            </div>
          ))}
          <div className="flex justify-between">
            <span className="text-white/40">avg</span>
            <span className="tabular-nums text-orange-400/80">
              {avg.toFixed(3)}
            </span>
          </div>
        </div>
      </div>

      {/* SGR reconciliation */}
      {sgr_recon.length > 0 && (
        <div>
          <SectionHeader label="SGR RECONCILIATION" />
          <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-xs">
            {sgr_recon.map((val, i) => (
              <div key={i} className="flex justify-between">
                <span className="text-white/40">sgr_{i + 1}</span>
                <span className="tabular-nums text-white/80">
                  {val.toFixed(4)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Section header with orange accent bar ──────────────────────────

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-3 w-0.5 bg-orange-500" />
      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-white/50">
        {label}
      </span>
    </div>
  );
}

export { SectionHeader };
