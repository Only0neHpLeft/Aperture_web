import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Search, Code, Database, BookOpen, Brain,
  ChevronDown, Loader2, Check, AlertCircle,
} from "lucide-react";
import type { ToolCall } from "@/lib/playground-types";

const TOOL_CONFIG = {
  search: { icon: Search, color: "text-green-400/70", label: "Search" },
  code: { icon: Code, color: "text-amber-400/70", label: "Code" },
  query: { icon: Database, color: "text-blue-400/70", label: "Query" },
  wiki: { icon: BookOpen, color: "text-purple-400/70", label: "Wiki" },
  recurse: { icon: Brain, color: "text-cyan-400/70", label: "Recurse" },
} as const;

function StatusDot({ status }: { status: ToolCall["status"] }) {
  if (status === "running") return <Loader2 className="h-3 w-3 animate-spin text-foreground/30" />;
  if (status === "done") return <Check className="h-3 w-3 text-green-400/60" />;
  return <AlertCircle className="h-3 w-3 text-red-400/60" />;
}

function ToolCallItem({ toolCall }: { toolCall: ToolCall }) {
  const [expanded, setExpanded] = useState(false);
  const config = TOOL_CONFIG[toolCall.tool];

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-foreground/[0.03]"
      >
        <StatusDot status={toolCall.status} />
        <span className={`text-xs font-medium ${config.color}`}>
          {config.label}
        </span>
        <span className="flex-1 truncate font-mono text-xs text-foreground/35">
          {toolCall.input}
        </span>
        {toolCall.duration != null && (
          <span className="font-mono text-[10px] text-foreground/20">
            {toolCall.duration < 1 ? `${Math.round(toolCall.duration * 1000)}ms` : `${toolCall.duration.toFixed(1)}s`}
          </span>
        )}
        <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.1 }}>
          <ChevronDown className="h-3 w-3 text-foreground/20" />
        </motion.div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden"
          >
            <div className="space-y-1.5 px-2.5 pb-2 pt-1">
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded bg-foreground/[0.03] px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground/40">
                {toolCall.input}
              </pre>
              {toolCall.output != null && (
                <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded bg-foreground/[0.03] px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground/40">
                  {toolCall.output}
                </pre>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ToolCallGroupProps {
  readonly toolCalls: readonly ToolCall[];
}

export function ToolCallGroup({ toolCalls }: ToolCallGroupProps) {
  if (toolCalls.length === 0) return null;

  return (
    <div className="my-2 rounded-lg border border-foreground/[0.06] bg-foreground/[0.015]">
      <div className="px-3 py-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground/25">
          Tool calls ({toolCalls.length})
        </p>
      </div>
      <div className="border-t border-foreground/[0.04]">
        {toolCalls.map((tc) => (
          <ToolCallItem key={tc.id} toolCall={tc} />
        ))}
      </div>
    </div>
  );
}

// Keep individual export for backwards compat
export function ToolCallBlock({ toolCall }: { toolCall: ToolCall }) {
  return <ToolCallItem toolCall={toolCall} />;
}
