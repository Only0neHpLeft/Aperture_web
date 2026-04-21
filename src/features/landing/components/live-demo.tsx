import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Loader2, Lock, RefreshCcw, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { generateMockResponse } from "@/features/playground/lib/mock-engine";
import { GlowCard } from "@/shared/components/glow-card";
import { BorderBeam } from "@/shared/ui/border-beam";

const STORAGE_KEY = "aperture-demo-last-run";
const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_PROMPT = 240;

const SUGGESTED_PROMPTS: readonly string[] = [
  "Explain diffusion foundation models in one paragraph.",
  "Why do DFMs converge faster than autoregressive models?",
  "Compare velocity field parameterization to score matching.",
];

type Phase = "idle" | "denoising" | "streaming" | "done" | "cooldown";

function formatRemaining(ms: number): string {
  const hours = Math.floor(ms / (60 * 60 * 1000));
  const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function readCooldownRemaining(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return 0;
    const elapsed = Date.now() - ts;
    return elapsed >= COOLDOWN_MS ? 0 : COOLDOWN_MS - elapsed;
  } catch {
    return 0;
  }
}

export function LiveDemo() {
  const [prompt, setPrompt] = useState("");
  const [phase, setPhase] = useState<Phase>(() =>
    readCooldownRemaining() > 0 ? "cooldown" : "idle",
  );
  const [content, setContent] = useState("");
  const [denoiseStep, setDenoiseStep] = useState(0);
  const [denoiseTotal, setDenoiseTotal] = useState(0);
  const [remainingMs, setRemainingMs] = useState(() => readCooldownRemaining());
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (phase !== "cooldown") return;
    const id = window.setInterval(() => {
      const remaining = readCooldownRemaining();
      setRemainingMs(remaining);
      if (remaining <= 0) setPhase("idle");
    }, 30_000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const disabled = useMemo(
    () => phase === "cooldown" || phase === "denoising" || phase === "streaming",
    [phase],
  );

  const handleGenerate = useCallback(
    async (overridePrompt?: string) => {
      const text = (overridePrompt ?? prompt).trim();
      if (!text || disabled) return;

      const remaining = readCooldownRemaining();
      if (remaining > 0) {
        setPhase("cooldown");
        setRemainingMs(remaining);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setContent("");
      setDenoiseStep(0);
      setDenoiseTotal(20);
      setPhase("denoising");

      try {
        await generateMockResponse(
          text,
          "meridian", // lightest, no tool calls — keeps demo tight
          { reasoningDepth: 1, toolsEnabled: false, diffusionSteps: 20 },
          {
            signal: controller.signal,
            onGenerationProgress: (step, total) => {
              setDenoiseStep(step);
              setDenoiseTotal(total);
            },
            onToolCallStart: () => { /* unused */ },
            onToolCallDone: () => { /* unused */ },
            onThinking: () => { /* unused */ },
            onTokens: () => { /* unused */ },
            onContent: (streamed) => {
              setPhase("streaming");
              setContent(streamed);
            },
            onImages: () => { /* unused */ },
            onDone: () => {
              setPhase("done");
              try {
                window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
              } catch {
                // Ignore storage failures.
              }
            },
          },
        );
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setPhase("idle");
      }
    },
    [prompt, disabled],
  );

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    setContent("");
    setPhase(readCooldownRemaining() > 0 ? "cooldown" : "idle");
  }, []);

  return (
    <GlowCard>
      <div className="relative flex flex-col p-6 lg:p-10">
        <BorderBeam
          size={250}
          duration={15}
          colorFrom="rgba(var(--canvas-r),var(--canvas-g),var(--canvas-b),0.12)"
          colorTo="rgba(var(--canvas-r),var(--canvas-g),var(--canvas-b),0)"
        />

        <div className="mb-4 flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-foreground/40" />
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400/70">
            Live — no sign-up
          </span>
        </div>

        <h3 className="text-2xl font-semibold text-foreground sm:text-3xl">
          Run one generation right here
        </h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground/40">
          A real DFM sampling trajectory runs in your browser. One free generation every 24 hours.
          Sign in to the{" "}
          <Link to="/playground" className="text-foreground/60 underline-offset-4 hover:underline">
            playground
          </Link>{" "}
          for unlimited access.
        </p>

        {/* Input */}
        <div className="mt-6 flex flex-col gap-3">
          <div className="flex items-start gap-2 rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-1 focus-within:border-foreground/20">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value.slice(0, MAX_PROMPT))}
              placeholder="Ask the model anything about DFMs, training, or architecture…"
              rows={2}
              disabled={disabled}
              aria-label="Demo prompt"
              className="flex-1 resize-none bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-foreground/25 focus:outline-none disabled:opacity-40"
            />
            <button
              type="button"
              onClick={() => handleGenerate()}
              disabled={!prompt.trim() || disabled}
              className="m-1 flex h-11 shrink-0 items-center gap-2 rounded-xl bg-foreground px-5 text-sm font-medium text-background transition-all hover:bg-foreground/90 hover:shadow-lg hover:shadow-foreground/10 disabled:pointer-events-none disabled:opacity-40"
            >
              {phase === "denoising" || phase === "streaming" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Generating
                </>
              ) : (
                <>
                  Generate
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          {/* Suggestions */}
          {(phase === "idle" || phase === "cooldown") && !content && (
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setPrompt(s);
                    void handleGenerate(s);
                  }}
                  disabled={disabled}
                  className="rounded-full border border-foreground/[0.06] bg-foreground/[0.02] px-3 py-1.5 text-[11px] text-foreground/40 transition-colors hover:border-foreground/15 hover:bg-foreground/[0.05] hover:text-foreground/70 disabled:pointer-events-none disabled:opacity-40"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-foreground/25">
            <span>{prompt.length}/{MAX_PROMPT}</span>
            <span className="font-mono">Meridian 50M — {denoiseTotal} diffusion steps</span>
          </div>
        </div>

        {/* Cooldown state */}
        {phase === "cooldown" && (
          <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-foreground/[0.06] bg-foreground/[0.02] px-4 py-3">
            <div className="flex items-center gap-3">
              <Lock className="h-4 w-4 text-foreground/40" />
              <p className="text-sm text-foreground/50">
                Your free run is used. New one in {formatRemaining(remainingMs)}.
              </p>
            </div>
            <Link
              to="/playground"
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-1.5 text-xs font-medium text-background transition-all hover:bg-foreground/90"
            >
              Unlimited
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}

        {/* Denoise bar */}
        {phase === "denoising" && denoiseTotal > 0 && (
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-foreground/30">
              <span>Denoising</span>
              <span>
                step {denoiseStep} / {denoiseTotal}
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-foreground/[0.04]">
              <div
                className="h-full bg-foreground/60 transition-all duration-300 ease-out"
                style={{ width: `${(denoiseStep / Math.max(denoiseTotal, 1)) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Output */}
        {(phase === "streaming" || phase === "done") && content && (
          <div className="mt-6 rounded-xl border border-foreground/[0.06] bg-foreground/[0.02] p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-foreground/30">
                Output
              </span>
              {phase === "done" && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1 text-[11px] text-foreground/30 hover:text-foreground/60"
                >
                  <RefreshCcw className="h-3 w-3" />
                  New prompt
                </button>
              )}
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/70">
              {content}
              {phase === "streaming" && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-foreground/60" />
              )}
            </p>
          </div>
        )}
      </div>
    </GlowCard>
  );
}
