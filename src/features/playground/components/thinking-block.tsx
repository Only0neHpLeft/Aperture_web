import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Brain, ChevronDown } from "lucide-react";

interface ThinkingBlockProps {
  readonly content: string;
  readonly duration?: number;
}

export function ThinkingBlock({ content, duration }: ThinkingBlockProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="my-2 rounded-lg border border-foreground/[0.06] bg-foreground/[0.015]">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-foreground/[0.02]"
      >
        <Brain className="h-3.5 w-3.5 text-cyan-400/60" />
        <span className="text-xs font-medium text-cyan-400/60">
          Thinking
        </span>
        <span className="flex-1" />
        {duration != null && (
          <span className="font-mono text-[10px] text-foreground/20">{duration}ms</span>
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
            <div className="border-t border-foreground/[0.04] px-3 py-2.5">
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground/40">
                {content}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
