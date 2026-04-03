import { useMemo } from "react";

/**
 * DFM Denoising Visualizer — shows tokens converging from noise to text.
 *
 * Each token position starts as a random character and progressively reveals
 * the final text as the denoising step progresses. This is a visual simulation
 * of how Diffusion Foundation Models refine all positions simultaneously.
 */

interface DfmVisualizerProps {
  /** Final text that the tokens converge to */
  readonly targetText: string;
  /** Current denoising step (0 = pure noise) */
  readonly step: number;
  /** Total number of denoising steps */
  readonly total: number;
}

// Characters used for noise — weighted toward common-looking glyphs
const NOISE_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789.-+/=#@&%";

// Deterministic pseudo-random from seed
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 49979;
  return x - Math.floor(x);
}

function getNoiseChar(position: number, step: number): string {
  const seed = position * 137 + step * 7919;
  const idx = Math.floor(seededRandom(seed) * NOISE_CHARS.length);
  return NOISE_CHARS[idx];
}

/**
 * For each character position, determine if it should show the real character
 * or a noise character. Earlier positions converge first (slight bias) but
 * the overall pattern is progressive across all positions simultaneously.
 */
function getDisplayChar(
  realChar: string,
  position: number,
  totalPositions: number,
  step: number,
  total: number,
): { char: string; isResolved: boolean } {
  if (total === 0 || step === 0) {
    return { char: getNoiseChar(position, 0), isResolved: false };
  }

  const progress = step / total;

  // Each position has a "resolve threshold" — when progress exceeds it, the real char shows.
  // Slight position bias: earlier positions resolve slightly sooner.
  // But the spread is wide enough that mid-step, roughly half are resolved across all positions.
  const positionBias = (position / totalPositions) * 0.3;
  const noise = seededRandom(position * 31 + 17) * 0.2;
  const threshold = 0.1 + positionBias + noise;

  if (progress >= threshold) {
    return { char: realChar, isResolved: true };
  }

  // Not yet resolved — show noise that changes per step
  return { char: getNoiseChar(position, step), isResolved: false };
}

export function DfmVisualizer({ targetText, step, total }: DfmVisualizerProps) {
  const chars = useMemo(() => {
    const result: { char: string; isResolved: boolean }[] = [];
    for (let i = 0; i < targetText.length; i++) {
      const real = targetText[i];
      // Preserve whitespace/newlines as-is
      if (real === " " || real === "\n" || real === "\t") {
        result.push({ char: real, isResolved: true });
      } else {
        result.push(getDisplayChar(real, i, targetText.length, step, total));
      }
    }
    return result;
  }, [targetText, step, total]);

  const isComplete = step >= total && total > 0;

  return (
    <div className="space-y-2">
      <div className="rounded-lg border border-foreground/[0.06] bg-foreground/[0.02] px-4 py-3">
        <p className="font-mono text-xs leading-relaxed">
          {chars.map((c, i) => (
            <span
              key={i}
              className={
                c.isResolved
                  ? "text-foreground/70"
                  : "text-foreground/20"
              }
            >
              {c.char}
            </span>
          ))}
        </p>
      </div>
      {!isComplete && total > 0 && (
        <p className="text-center font-mono text-[10px] text-foreground/15">
          denoising step {step}/{total} — tokens refining simultaneously
        </p>
      )}
    </div>
  );
}
