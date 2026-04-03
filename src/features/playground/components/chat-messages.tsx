import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "motion/react";
import { Aperture, Cpu, Eye, Copy, Check, Loader2 } from "lucide-react";
import type { Message, ModelId } from "@/features/playground/lib/types";
import { MarkdownContent } from "./markdown-content";
import { ThinkingBlock } from "./thinking-block";
import { ToolCallGroup } from "./tool-call-block";
import { ImageOutput } from "./image-output";
import { DfmProgress } from "./dfm-progress";
import { DfmVisualizer } from "./dfm-visualizer";

interface ChatMessagesProps {
  readonly messages: readonly Message[];
  readonly generating: boolean;
  readonly generationStep: number;
  readonly generationTotal: number;
}

const MODEL_ICONS: Record<ModelId, React.ComponentType<{ className?: string }>> = {
  aperture: Aperture,
  meridian: Cpu,
  dantian: Eye,
};

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [text]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-md p-1 text-foreground/15 opacity-0 transition-all hover:bg-foreground/[0.04] hover:text-foreground/40 group-hover/msg:opacity-100"
      aria-label="Copy message"
    >
      {copied
        ? <Check className="h-3 w-3 text-green-400/60" />
        : <Copy className="h-3 w-3" />
      }
    </button>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
      <Aperture className="h-10 w-10 text-foreground/10" />
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground/20">
          Start a conversation
        </p>
        <p className="text-xs text-foreground/25">
          Choose a model and ask anything.
        </p>
      </div>
    </div>
  );
}

function UserMessage({ message }: { message: Message }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="flex justify-end"
    >
      <div className="max-w-[85%] sm:max-w-md">
        <p className="break-words whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">
          {message.content}
        </p>
      </div>
    </motion.div>
  );
}

function ModelMessage({ message, durationMs }: { message: Message; durationMs?: number }) {
  const model = message.model ?? "aperture";
  const Icon = MODEL_ICONS[model];
  const hasToolCalls = message.toolCalls != null && message.toolCalls.length > 0;
  const hasThinking = message.thinking != null && message.thinking.length > 0;
  const hasImages = message.images != null && message.images.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="group/msg"
    >
      <div className="max-w-2xl">
        {hasThinking && <ThinkingBlock content={message.thinking!} />}

        {hasToolCalls && <ToolCallGroup toolCalls={message.toolCalls!} />}

        {hasImages && <ImageOutput urls={message.images!} />}

        {message.content.length > 0 && (
          <MarkdownContent
            content={message.content}
            className="text-foreground/70"
          />
        )}
      </div>

      {/* Timestamp + tokens + copy */}
      <div className="mt-1.5 flex items-center gap-1">
        <Icon className="h-3 w-3 text-foreground/15" />
        <span className="font-mono text-[10px] text-foreground/20">
          {formatTime(message.timestamp)}
          {durationMs != null && durationMs > 0 && (
            <> &middot; {formatDuration(durationMs)}</>
          )}
          {message.tokens != null && message.tokens > 0 && (
            <> &middot; {message.tokens} tokens</>
          )}
        </span>
        {message.content.length > 0 && <CopyButton text={message.content} />}
      </div>
    </motion.div>
  );
}

export function ChatMessages({
  messages, generating, generationStep, generationTotal,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

  // Track if user scrolled away from bottom
  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isAtBottomRef.current = distanceFromBottom < 80;
  }, []);

  // Auto-scroll: instant during generation, smooth otherwise
  useEffect(() => {
    if (!isAtBottomRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    if (generating) {
      el.scrollTop = el.scrollHeight;
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages.length, generating, generationStep]);

  if (messages.length === 0 && !generating) {
    return <EmptyState />;
  }

  return (
    <div
      ref={scrollContainerRef}
      className="flex flex-1 flex-col overflow-y-auto px-4 py-6"
      onScroll={handleScroll}
    >
      <div className="mx-auto w-full max-w-2xl space-y-8">
        {messages.map((message, i) => {
          if (message.role === "user") {
            return <UserMessage key={message.id} message={message} />;
          }
          const prevUser = messages.slice(0, i).findLast((m) => m.role === "user");
          const dur = prevUser ? message.timestamp - prevUser.timestamp : undefined;
          return <ModelMessage key={message.id} message={message} durationMs={dur} />;
        })}

        {generating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {generationTotal > 0 ? (
              <>
                <DfmProgress step={generationStep} total={generationTotal} />
                <DfmVisualizer
                  targetText="The diffusion process refines all token positions simultaneously. Each step reduces noise across the full sequence, allowing the model to revise earlier decisions in light of later context."
                  step={generationStep}
                  total={generationTotal}
                />
              </>
            ) : (
              <div className="flex items-center gap-2 py-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-foreground/25" />
                <span className="text-xs text-foreground/25">Generating...</span>
              </div>
            )}
          </motion.div>
        )}
      </div>
      <div ref={bottomRef} />
    </div>
  );
}
