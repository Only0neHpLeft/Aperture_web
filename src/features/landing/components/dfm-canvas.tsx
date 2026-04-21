import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { DfmVisualizer } from "@/features/playground/components/dfm-visualizer";
import { GlowCard } from "@/shared/components/glow-card";

const TOTAL_STEPS = 32;
const STEP_DURATION_MS = 180;
const IDLE_PAUSE_MS = 1800;

const TARGETS: readonly string[] = [
  "Diffusion Foundation Models refine every token in parallel. The sequence starts as noise and converges to coherent output.",
  "Velocity field parameterization outperforms score matching on discrete token spaces. Aperture uses it across all four models.",
  "Same architecture. Text, vision, speech. The only thing that changes between Aperture, Dantian, and Qi is the input tokenizer.",
  "Aperture trained to 1B+ parameters on a single B300 GPU for under $250. TinyLlama 1.1B cost 6× more. The rest never told us.",
];

type Phase = "playing" | "paused" | "holding" | "resetting";

export function DfmCanvas() {
  const [targetIndex, setTargetIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("playing");
  const timerRef = useRef<number | null>(null);

  const target = TARGETS[targetIndex];

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearTimer();
    if (phase === "paused") return;

    if (phase === "resetting") {
      timerRef.current = window.setTimeout(() => {
        setStep(0);
        setTargetIndex((i) => (i + 1) % TARGETS.length);
        setPhase("playing");
      }, 200);
      return () => clearTimer();
    }

    if (phase === "holding") {
      timerRef.current = window.setTimeout(() => setPhase("resetting"), IDLE_PAUSE_MS);
      return () => clearTimer();
    }

    // Phase: playing
    if (step >= TOTAL_STEPS) {
      setPhase("holding");
      return;
    }

    timerRef.current = window.setTimeout(() => {
      setStep((s) => s + 1);
    }, STEP_DURATION_MS);
    return () => clearTimer();
  }, [phase, step, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handlePlayToggle = useCallback(() => {
    setPhase((p) => (p === "paused" ? "playing" : "paused"));
  }, []);

  const handleReset = useCallback(() => {
    setStep(0);
    setPhase("playing");
  }, []);

  const progress = Math.min(step / TOTAL_STEPS, 1);
  const isComplete = step >= TOTAL_STEPS;

  return (
    <GlowCard>
      <div className="flex flex-col gap-5 p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-foreground/[0.08] bg-foreground/[0.04] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-foreground/50">
              Denoising
            </span>
            <span className="font-mono text-xs text-foreground/40">
              step {step}/{TOTAL_STEPS}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePlayToggle}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-foreground/[0.06] bg-foreground/[0.02] text-foreground/50 transition-colors hover:border-foreground/15 hover:text-foreground"
              aria-label={phase === "paused" ? "Play" : "Pause"}
            >
              {phase === "paused" ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-foreground/[0.06] bg-foreground/[0.02] text-foreground/50 transition-colors hover:border-foreground/15 hover:text-foreground"
              aria-label="Restart"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="h-1 overflow-hidden rounded-full bg-foreground/[0.04]">
          <div
            className="h-full bg-foreground/50 transition-all duration-200 ease-out"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        <div className="min-h-[180px]">
          <DfmVisualizer targetText={target} step={step} total={TOTAL_STEPS} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center gap-4 font-mono text-foreground/30">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground/20" />
              noise
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground/60" />
              resolved
            </span>
          </div>
          <div className="flex items-center gap-2 text-foreground/30">
            {TARGETS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setTargetIndex(i);
                  setStep(0);
                  setPhase("playing");
                }}
                className={`h-1.5 w-6 rounded-full transition-colors ${
                  i === targetIndex ? "bg-foreground/60" : "bg-foreground/10 hover:bg-foreground/25"
                }`}
                aria-label={`Play sample ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {isComplete && (
          <p className="text-center font-mono text-[10px] text-foreground/25">
            Converged. Next sample in a moment…
          </p>
        )}
      </div>
    </GlowCard>
  );
}
