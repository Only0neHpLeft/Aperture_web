import { useState } from "react";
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
  Check,
  AlertCircle,
} from "lucide-react";
import type { ToolCall } from "@/lib/playground-types";

interface ToolCallBlockProps {
  readonly toolCall: ToolCall;
}

const TOOL_CONFIG = {
  search: { icon: Search, color: "text-green-400/70", label: "Search" },
  code: { icon: Code, color: "text-amber-400/70", label: "Code" },
  query: { icon: Database, color: "text-blue-400/70", label: "Query" },
  wiki: { icon: BookOpen, color: "text-purple-400/70", label: "Wiki" },
  recurse: { icon: Brain, color: "text-cyan-400/70", label: "Recurse" },
} as const;

function StatusIcon({ status }: { readonly status: ToolCall["status"] }) {
  if (status === "running") {
    return <Loader2 className="size-3.5 animate-spin text-foreground/40" />;
  }
  if (status === "done") {
    return <Check className="size-3.5 text-green-400/70" />;
  }
  return <AlertCircle className="size-3.5 text-red-400/70" />;
}

export function ToolCallBlock({ toolCall }: ToolCallBlockProps) {
  const [expanded, setExpanded] = useState(false);
  const config = TOOL_CONFIG[toolCall.tool];
  const ToolIcon = config.icon;
  const truncatedInput =
    toolCall.input.length > 60
      ? `${toolCall.input.slice(0, 60)}…`
      : toolCall.input;

  return (
    <div className="rounded-md border border-foreground/8 bg-foreground/3 text-sm">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
      >
        <ToolIcon className={`size-3.5 shrink-0 ${config.color}`} />
        <span className={`font-mono text-xs font-medium ${config.color}`}>
          {config.label}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs text-foreground/50">
          {truncatedInput}
        </span>
        <StatusIcon status={toolCall.status} />
        {toolCall.duration !== undefined && (
          <span className="font-mono text-xs text-foreground/30">
            {toolCall.duration}ms
          </span>
        )}
        {expanded ? (
          <ChevronDown className="size-3.5 shrink-0 text-foreground/40" />
        ) : (
          <ChevronRight className="size-3.5 shrink-0 text-foreground/40" />
        )}
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-2 border-t border-foreground/8 px-3 py-2">
              <div>
                <p className="mb-1 text-xs font-medium text-foreground/40 uppercase tracking-wide">
                  Input
                </p>
                <pre className="overflow-x-auto rounded bg-foreground/5 px-2 py-1.5 text-xs text-foreground/70 whitespace-pre-wrap break-words">
                  {toolCall.input}
                </pre>
              </div>
              {toolCall.output !== undefined && (
                <div>
                  <p className="mb-1 text-xs font-medium text-foreground/40 uppercase tracking-wide">
                    Result
                  </p>
                  <pre className="overflow-x-auto rounded bg-foreground/5 px-2 py-1.5 text-xs text-foreground/70 whitespace-pre-wrap break-words">
                    {toolCall.output}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
