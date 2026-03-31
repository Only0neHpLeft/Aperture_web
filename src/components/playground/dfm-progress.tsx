import { useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";

interface DfmProgressProps {
  readonly step: number;
  readonly total: number;
}

const PHASES = [
  { at: 0.0, label: "Initializing noise field..." },
  { at: 0.05, label: "Sampling velocity vectors..." },
  { at: 0.15, label: "Denoising token space..." },
  { at: 0.3, label: "Resolving structure..." },
  { at: 0.45, label: "Refining attention patterns..." },
  { at: 0.6, label: "Crystallizing output..." },
  { at: 0.75, label: "Polishing coherence..." },
  { at: 0.9, label: "Finalizing..." },
] as const;

function getPhaseLabel(pct: number): string {
  let label: string = PHASES[0].label;
  for (const phase of PHASES) {
    if (pct >= phase.at) label = phase.label;
  }
  return label;
}

export function DfmProgress({ step, total }: DfmProgressProps) {
  const pct = total > 0 ? Math.min(1, step / total) : 0;
  const label = useMemo(() => getPhaseLabel(pct), [pct]);

  return (
    <div className="space-y-1.5">
      <AnimatePresence mode="wait">
        <motion.p
          key={label}
          className="text-xs text-foreground/30"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.4 }}
        >
          {label}
        </motion.p>
      </AnimatePresence>
      <div className="flex items-center gap-2">
        <div className="h-1 w-32 overflow-hidden rounded-full bg-foreground/10">
          <motion.div
            className="h-full rounded-full bg-foreground/40"
            initial={{ width: 0 }}
            animate={{ width: `${pct * 100}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
        <span className="font-mono text-[10px] text-foreground/25">
          {step}/{total}
        </span>
      </div>
    </div>
  );
}
