import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, ScatterChart,
  Scatter, ZAxis,
} from "recharts";
import { BlurFade } from "@/components/ui/blur-fade";
import { GlowCard } from "@/components/glow-card";
import {
  aperture1BLossCurve, meridianLossCurve,
  costComparison, scalingData,
} from "@/data/benchmarks";

export const Route = createFileRoute("/benchmarks")({
  component: Benchmarks,
});

const CHART_COLORS = {
  stroke: "rgba(255, 255, 255, 0.15)",
  text: "rgba(255, 255, 255, 0.3)",
  line: "rgba(255, 255, 255, 0.8)",
  lineSecondary: "rgba(255, 255, 255, 0.4)",
  grid: "rgba(255, 255, 255, 0.04)",
  dot: "rgba(255, 255, 255, 0.9)",
  tooltipBg: "rgba(0, 0, 0, 0.9)",
  tooltipBorder: "rgba(255, 255, 255, 0.1)",
  bar: ["rgba(255, 255, 255, 0.8)", "rgba(255, 255, 255, 0.2)", "rgba(255, 255, 255, 0.1)"],
};

type LossTab = "aperture" | "meridian";

interface TooltipPayloadEntry {
  value: number;
  name: string;
}

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg border px-3 py-2"
      style={{
        background: CHART_COLORS.tooltipBg,
        borderColor: CHART_COLORS.tooltipBorder,
      }}
    >
      <p className="font-mono text-xs text-white/50">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="font-mono text-sm font-semibold text-white">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

function Benchmarks() {
  const [lossTab, setLossTab] = useState<LossTab>("aperture");

  const activeLossData = lossTab === "aperture"
    ? aperture1BLossCurve
    : meridianLossCurve;

  return (
    <div className="px-6 pt-32 pb-20">
      <div className="mx-auto max-w-6xl">
        <BlurFade delay={0.1}>
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-white/30">
            Numbers, not narratives
          </p>
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-white">
            Benchmarks
          </h1>
          <p className="mb-16 max-w-2xl text-lg text-white/30">
            Every metric from real training runs. Interactive charts built from
            the same data logged in the research changelog.
          </p>
        </BlurFade>

        {/* Training Loss Curves */}
        <BlurFade delay={0.15} inView>
          <GlowCard>
            <div className="p-6 lg:p-8">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Training loss
                  </h2>
                  <p className="mt-1 text-sm text-white/30">
                    Validation loss over training steps
                  </p>
                </div>
                <div className="flex gap-1 rounded-full border border-white/[0.06] bg-white/[0.02] p-1">
                  {([
                    { key: "aperture" as const, label: "Aperture 1B" },
                    { key: "meridian" as const, label: "Meridian 50M" },
                  ]).map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setLossTab(tab.key)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                        lossTab === tab.key
                          ? "bg-white/10 text-white"
                          : "text-white/30 hover:text-white/50"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[300px] sm:h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[...activeLossData]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="step"
                      tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                      axisLine={{ stroke: CHART_COLORS.stroke }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                      axisLine={{ stroke: CHART_COLORS.stroke }}
                      tickLine={false}
                      domain={["auto", "auto"]}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="loss"
                      name="Val loss"
                      stroke={CHART_COLORS.line}
                      strokeWidth={2}
                      dot={{ fill: CHART_COLORS.dot, r: 3, strokeWidth: 0 }}
                      activeDot={{ fill: "white", r: 5, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </GlowCard>
        </BlurFade>

        {/* Cost Comparison + Scaling */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <BlurFade delay={0.2} inView>
            <GlowCard>
              <div className="p-6 lg:p-8">
                <h2 className="mb-1 text-xl font-semibold text-white">
                  Training cost
                </h2>
                <p className="mb-6 text-sm text-white/30">
                  USD spent to train to convergence
                </p>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[...costComparison]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                        axisLine={{ stroke: CHART_COLORS.stroke }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                        axisLine={{ stroke: CHART_COLORS.stroke }}
                        tickLine={false}
                        tickFormatter={(v: number) => `$${v >= 1000 ? `${v / 1000}K` : v}`}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="cost" name="Cost" radius={[4, 4, 0, 0]}>
                        {costComparison.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS.bar[i]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </GlowCard>
          </BlurFade>

          <BlurFade delay={0.25} inView>
            <GlowCard>
              <div className="p-6 lg:p-8">
                <h2 className="mb-1 text-xl font-semibold text-white">
                  Scaling behavior
                </h2>
                <p className="mb-6 text-sm text-white/30">
                  Validation loss vs parameter count
                </p>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                      <XAxis
                        type="number"
                        dataKey="params"
                        name="Params (M)"
                        tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                        axisLine={{ stroke: CHART_COLORS.stroke }}
                        tickLine={false}
                        tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(1)}B` : `${v}M`}
                      />
                      <YAxis
                        type="number"
                        dataKey="valLoss"
                        name="Val loss"
                        tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                        axisLine={{ stroke: CHART_COLORS.stroke }}
                        tickLine={false}
                      />
                      <ZAxis range={[60, 200]} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as typeof scalingData[number];
                          return (
                            <div
                              className="rounded-lg border px-3 py-2"
                              style={{ background: CHART_COLORS.tooltipBg, borderColor: CHART_COLORS.tooltipBorder }}
                            >
                              <p className="text-xs font-semibold text-white">{d.model}</p>
                              <p className="font-mono text-xs text-white/50">
                                {d.params >= 1000 ? `${(d.params / 1000).toFixed(2)}B` : `${d.params}M`} params
                              </p>
                              <p className="font-mono text-xs text-white/50">val {d.valLoss}</p>
                              <p className="font-mono text-xs text-white/30">{d.hardware}</p>
                            </div>
                          );
                        }}
                      />
                      <Scatter
                        data={[...scalingData]}
                        fill={CHART_COLORS.dot}
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </GlowCard>
          </BlurFade>
        </div>

        {/* Summary stats */}
        <BlurFade delay={0.3} inView>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {([
              { value: "$237", label: "Total training cost" },
              { value: "4.66", label: "Best val loss (1B)" },
              { value: "55K", label: "Tokens/sec throughput" },
              { value: "21", label: "Controlled experiments" },
            ]).map((stat) => (
              <GlowCard key={stat.label}>
                <div className="flex flex-col items-center justify-center p-6">
                  <p className="font-mono text-2xl font-bold text-white">{stat.value}</p>
                  <p className="mt-1.5 text-center text-[11px] text-white/30">{stat.label}</p>
                </div>
              </GlowCard>
            ))}
          </div>
        </BlurFade>
      </div>
    </div>
  );
}
