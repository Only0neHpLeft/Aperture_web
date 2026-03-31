import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Brain, ChevronDown, ChevronRight } from "lucide-react";

interface ThinkingBlockProps {
  readonly content: string;
  readonly duration?: number;
}

export function ThinkingBlock({ content, duration }: ThinkingBlockProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-md border border-foreground/8 bg-foreground/3 text-sm">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
      >
        <Brain className="size-3.5 shrink-0 text-cyan-400/70" />
        <span className="font-mono text-xs font-medium text-cyan-400/70">
          Thinking
        </span>
        <span className="flex-1" />
        {duration !== undefined && (
          <span className="font-mono text-xs text-foreground/30">
            {duration}ms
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
            <div className="border-t border-foreground/8 px-3 py-2">
              <p className="text-xs leading-relaxed text-foreground/60 whitespace-pre-wrap">
                {content}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
