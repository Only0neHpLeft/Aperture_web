import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Search,
  Code,
  Database,
  BookOpen,
  Brain,
  ChevronDown,
  ChevronRight,
  Loader2,
  CheckCircle2,
  XCircle,
  Wrench,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { ToolCall } from "@/features/playground/lib/types";

// ─── Tool config ───────────────────────────────────────────────────────────────

const TOOL_CONFIG: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; label: string }
> = {
  search: { icon: Search, label: "Search" },
  code: { icon: Code, label: "Code" },
  query: { icon: Database, label: "Query" },
  wiki: { icon: BookOpen, label: "Wiki" },
  recurse: { icon: Brain, label: "Recurse" },
};

function getToolConfig(tool: string) {
  return TOOL_CONFIG[tool] ?? { icon: Wrench, label: tool };
}

// ─── Elapsed timer ─────────────────────────────────────────────────────────────

function ElapsedTimer({ startMs }: { startMs: number }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Date.now() - startMs);
    }, 100);
    return () => clearInterval(interval);
  }, [startMs]);

  if (elapsed < 1000) return <span>{elapsed}ms</span>;
  return <span>{(elapsed / 1000).toFixed(1)}s</span>;
}

// ─── Status badge ──────────────────────────────────────────────────────────────

function StatusBadge({
  status,
  startedAt,
  duration,
}: {
  status: ToolCall["status"];
  startedAt: number;
  duration?: number;
}) {
  if (status === "running") {
    return (
      <span className="flex items-center gap-1.5 text-[10px] text-foreground/30">
        <Loader2 className="h-3 w-3 animate-spin" />
        <ElapsedTimer startMs={startedAt} />
      </span>
    );
  }

  const durationStr = duration != null
    ? duration < 1
      ? `${Math.round(duration * 1000)}ms`
      : `${duration.toFixed(1)}s`
    : null;

  if (status === "error") {
    return (
      <span className="flex items-center gap-1.5 text-[10px] text-red-400/60">
        <XCircle className="h-3 w-3" />
        {durationStr && <span>{durationStr}</span>}
        <span>Error</span>
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1.5 text-[10px] text-green-400/60">
      <CheckCircle2 className="h-3 w-3" />
      {durationStr && <span>{durationStr}</span>}
    </span>
  );
}

// ─── Single tool call item ─────────────────────────────────────────────────────

function ToolCallItem({ toolCall }: { toolCall: ToolCall }) {
  const [expanded, setExpanded] = useState(toolCall.status === "running");
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (toolCall.status === "running") setExpanded(true);
  }, [toolCall.status]);

  const config = getToolConfig(toolCall.tool);
  const Icon = config.icon;

  const borderColor =
    toolCall.status === "running"
      ? "border-foreground/[0.08]"
      : toolCall.status === "error"
        ? "border-red-400/10"
        : "border-foreground/[0.04]";

  const headerBg =
    toolCall.status === "running"
      ? "bg-foreground/[0.03]"
      : toolCall.status === "error"
        ? "bg-red-400/[0.02]"
        : "bg-foreground/[0.015]";

  return (
    <div className={cn("rounded-lg border overflow-hidden text-sm", borderColor)}>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 text-left transition-colors",
          headerBg,
          "hover:bg-foreground/[0.04]",
        )}
      >
        <span className="text-foreground/20 flex-shrink-0">
          {expanded ? (
            <ChevronDown className="h-3 w-3" />
          ) : (
            <ChevronRight className="h-3 w-3" />
          )}
        </span>

        <span
          className={cn(
            "flex-shrink-0",
            toolCall.status === "running"
              ? "text-foreground/40"
              : toolCall.status === "error"
                ? "text-red-400/60"
                : "text-foreground/25",
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </span>

        <span className="text-xs font-medium text-foreground/50 flex-shrink-0">
          {config.label}
        </span>

        <span className="flex-1 truncate font-mono text-xs text-foreground/25">
          {toolCall.input}
        </span>

        <StatusBadge
          status={toolCall.status}
          startedAt={startRef.current}
          duration={toolCall.duration}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <div className="border-t border-foreground/[0.04] bg-foreground/[0.01]">
              <div className="space-y-1.5 px-3 py-2.5">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-foreground/15 mb-1">
                    Input
                  </p>
                  <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded bg-foreground/[0.03] px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground/35">
                    {toolCall.input}
                  </pre>
                </div>
                {toolCall.output != null && (
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-foreground/15 mb-1">
                      Output
                    </p>
                    <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded bg-foreground/[0.03] px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground/35">
                      {toolCall.output}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Group wrapper ─────────────────────────────────────────────────────────────

interface ToolCallGroupProps {
  readonly toolCalls: readonly ToolCall[];
}

export function ToolCallGroup({ toolCalls }: ToolCallGroupProps) {
  if (toolCalls.length === 0) return null;

  return (
    <div className="my-2 space-y-1.5">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground/20">
        Tool calls ({toolCalls.length})
      </p>
      {toolCalls.map((tc) => (
        <ToolCallItem key={tc.id} toolCall={tc} />
      ))}
    </div>
  );
}

export function ToolCallBlock({ toolCall }: { toolCall: ToolCall }) {
  return <ToolCallItem toolCall={toolCall} />;
}
