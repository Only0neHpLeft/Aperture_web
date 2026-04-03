import { SectionHeader } from "./loss-chart";
import type { GenerationSample } from "./use-training-store";

interface GenerationPanelProps {
  sample: GenerationSample | null;
}

export function GenerationPanel({ sample }: GenerationPanelProps) {
  return (
    <div>
      <SectionHeader label="GENERATION SAMPLE" />
      {sample ? (
        <div className="mt-3">
          <p className="font-mono text-xs leading-relaxed text-white/60 italic">
            &ldquo;{sample.text}&rdquo;
          </p>
          <div className="mt-2 flex items-center gap-3 font-mono text-[10px] text-white/25">
            <span>step {sample.step.toLocaleString()}</span>
          </div>
        </div>
      ) : (
        <p className="mt-3 font-mono text-xs text-white/20">
          No samples generated yet.
        </p>
      )}
    </div>
  );
}
