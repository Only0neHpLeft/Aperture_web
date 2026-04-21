import { useEffect, useState } from "react";
import {
  Paperclip,
  Brain,
  Blocks,
  Activity,
  ImagePlus,
  ArrowUp,
  Square,
  Share2,
  Check,
} from "lucide-react";
import { usePlayground } from "@/features/playground/lib/store";
import { useTextareaHeight } from "@/features/playground/hooks/use-textarea-height";
import { ModelSelector } from "./model-selector";

interface ChatInputProps {
  readonly onSend: (text: string) => void;
  readonly onStop: () => void;
  readonly onShare?: () => void;
  readonly canShare?: boolean;
  readonly shareStatus?: "idle" | "copied" | "too-large";
}

const MAX_TEXTAREA_HEIGHT = 200;
const MIN_DIFFUSION = 10;
const MAX_DIFFUSION = 200;
const DIFFUSION_STEP = 10;

function nextDiffusionSteps(current: number): number {
  const next = current + DIFFUSION_STEP;
  return next > MAX_DIFFUSION ? MIN_DIFFUSION : next;
}

function nextReasoningDepth(current: number): number {
  return current >= 10 ? 1 : current + 1;
}

function buildFooterSummary(
  model: string,
  reasoningDepth: number,
  toolsEnabled: boolean,
  diffusionSteps: number,
): string {
  const parts: string[] = [model];
  if (model === "aperture") {
    parts.push(`depth ${reasoningDepth}`);
    parts.push(toolsEnabled ? "tools on" : "tools off");
    parts.push(`${diffusionSteps} steps`);
  }
  if (model === "dantian") {
    parts.push("512x512");
  }
  return parts.join(" · ");
}

export function ChatInput({ onSend, onStop, onShare, canShare, shareStatus }: ChatInputProps) {
  const {
    settings,
    generating,
    setModel,
    setReasoningDepth,
    setToolsEnabled,
    setDiffusionSteps,
  } = usePlayground();

  const [text, setText] = useState("");

  // Pretext-based textarea height: zero DOM reads per keystroke.
  // Only reads container width via ResizeObserver (on mount + resize).
  // All height calculation is pure arithmetic over cached font metrics.
  const { ref: textareaRef, height: textareaHeight } = useTextareaHeight(text, {
    minRows: 1,
    maxRows: 9, // ~189px, under MAX_TEXTAREA_HEIGHT (200)
    paddingY: 0,
  });

  // ESC to cancel generation
  useEffect(() => {
    if (!generating) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onStop();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [generating, onStop]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed || generating) return;
    onSend(trimmed);
    setText("");
  }

  const canSend = text.trim().length > 0 && !generating;
  const isAperture = settings.model === "aperture";
  const isDantian = settings.model === "dantian";

  const footerSummary = buildFooterSummary(
    settings.model,
    settings.reasoningDepth,
    settings.toolsEnabled,
    settings.diffusionSteps,
  );

  return (
    <div className="rounded-xl border border-foreground/10 bg-foreground/4 px-3 pt-3 pb-2">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={generating}
        placeholder="Send a message..."
        rows={1}
        className="w-full resize-none overflow-hidden bg-transparent text-sm text-foreground placeholder:text-foreground/30 focus:outline-none disabled:opacity-50"
        style={{ height: textareaHeight, maxHeight: MAX_TEXTAREA_HEIGHT }}
      />

      <div className="mt-2 flex items-center gap-1 sm:gap-1.5">
        <ModelSelector
          value={settings.model}
          onChange={setModel}
          disabled={generating}
        />

        <button
          type="button"
          disabled={generating}
          className="rounded-md p-1.5 text-foreground/40 transition-colors hover:bg-foreground/6 hover:text-foreground/60 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Attach file"
        >
          <Paperclip className="size-3.5" />
        </button>

        {isAperture && (
          <button
            type="button"
            disabled={generating}
            onClick={() => setReasoningDepth(nextReasoningDepth(settings.reasoningDepth))}
            className="relative flex items-center gap-1 rounded-md p-1.5 text-cyan-400/60 transition-colors hover:bg-foreground/6 hover:text-cyan-400/80 disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Reasoning depth"
          >
            <Brain className="size-3.5" />
            <span className="font-mono text-xs">{settings.reasoningDepth}</span>
          </button>
        )}

        {isAperture && (
          <button
            type="button"
            disabled={generating}
            onClick={() => setToolsEnabled(!settings.toolsEnabled)}
            className="relative flex items-center gap-1 rounded-md p-1.5 text-green-400/60 transition-colors hover:bg-foreground/6 hover:text-green-400/80 disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Toggle tools"
          >
            <Blocks className="size-3.5" />
            <span className="font-mono text-xs">
              {settings.toolsEnabled ? "on" : "off"}
            </span>
          </button>
        )}

        {isAperture && (
          <button
            type="button"
            disabled={generating}
            onClick={() => setDiffusionSteps(nextDiffusionSteps(settings.diffusionSteps))}
            className="flex items-center gap-1 rounded-md p-1.5 text-amber-400/60 transition-colors hover:bg-foreground/6 hover:text-amber-400/80 disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Diffusion steps"
          >
            <Activity className="size-3.5" />
            <span className="font-mono text-xs">{settings.diffusionSteps}</span>
          </button>
        )}

        {isDantian && (
          <button
            type="button"
            disabled={generating}
            className="flex items-center gap-1 rounded-md p-1.5 text-purple-400/60 transition-colors hover:bg-foreground/6 hover:text-purple-400/80 disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Image size options"
          >
            <ImagePlus className="size-3.5" />
            <span className="font-mono text-xs">512x512</span>
          </button>
        )}

        <div className="flex-1" />

        {canShare && onShare && (
          <button
            type="button"
            onClick={onShare}
            disabled={generating}
            title={
              shareStatus === "too-large"
                ? "Conversation too long to share via URL"
                : shareStatus === "copied"
                  ? "Link copied"
                  : "Copy a read-only link to this conversation"
            }
            className={`flex items-center gap-1 rounded-md px-1.5 py-1.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
              shareStatus === "copied"
                ? "text-emerald-400/80"
                : shareStatus === "too-large"
                  ? "text-rose-400/60"
                  : "text-foreground/40 hover:bg-foreground/6 hover:text-foreground/60"
            }`}
            aria-label="Share conversation"
          >
            {shareStatus === "copied" ? <Check className="size-3.5" /> : <Share2 className="size-3.5" />}
            <span className="font-mono">{shareStatus === "copied" ? "copied" : "share"}</span>
          </button>
        )}

        {generating ? (
          <button
            type="button"
            onClick={onStop}
            className="flex size-7 items-center justify-center rounded-lg bg-foreground/60 text-background transition-all hover:bg-foreground/80"
            aria-label="Stop generation (Esc)"
          >
            <Square className="size-3" fill="currentColor" />
          </button>
        ) : (
          <button
            type="button"
            disabled={!canSend}
            onClick={handleSend}
            className="flex size-7 items-center justify-center rounded-lg bg-foreground/80 text-background transition-all hover:bg-foreground disabled:cursor-not-allowed disabled:opacity-25"
            aria-label="Send message"
          >
            <ArrowUp className="size-3.5" />
          </button>
        )}
      </div>

      <p className="mt-1.5 font-mono text-xs text-foreground/25">
        {generating ? "Press Esc to cancel" : footerSummary}
      </p>
    </div>
  );
}
