interface MetricCardProps {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}

export function MetricCard({ label, value, sub, accent }: MetricCardProps) {
  return (
    <div className="dashed-corners relative flex flex-col items-center justify-center px-5 py-4">
      <span
        className={`font-mono text-2xl font-bold tabular-nums ${
          accent ? "text-orange-400" : "text-white"
        }`}
      >
        {value}
      </span>
      <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-white/40">
        {label}
      </span>
      {sub && (
        <span className="mt-0.5 font-mono text-[10px] text-white/25">
          {sub}
        </span>
      )}
    </div>
  );
}
