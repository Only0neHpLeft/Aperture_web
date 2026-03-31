import { motion } from "motion/react";

interface DfmProgressProps {
  readonly step: number;
  readonly total: number;
}

export function DfmProgress({ step, total }: DfmProgressProps) {
  const pct = total > 0 ? Math.min(1, step / total) : 0;

  return (
    <div className="flex items-center gap-2">
      <div className="h-1 w-32 overflow-hidden rounded-full bg-foreground/10">
        <motion.div
          className="h-full rounded-full bg-foreground/40"
          initial={{ width: 0 }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        />
      </div>
      <span className="font-mono text-xs text-foreground/40">
        Step {step}/{total}
      </span>
    </div>
  );
}
