import { type ComponentType, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Aperture, Cpu, Eye, ChevronUp, Check } from "lucide-react";
import type { ModelId } from "@/features/playground/lib/types";

interface ModelOption {
  readonly id: ModelId;
  readonly name: string;
  readonly badge: string;
  readonly description: string;
  readonly icon: ComponentType<{ className?: string }>;
}

const MODEL_OPTIONS: readonly ModelOption[] = [
  {
    id: "aperture",
    name: "Aperture",
    badge: "Text DFM",
    description: "Reasoning + tool calls",
    icon: Aperture,
  },
  {
    id: "meridian",
    name: "Meridian",
    badge: "Text DFM",
    description: "Apple Silicon optimized",
    icon: Cpu,
  },
  {
    id: "dantian",
    name: "Dantian",
    badge: "Image",
    description: "Image & video generation",
    icon: Eye,
  },
];

interface ModelSelectorProps {
  readonly value: ModelId;
  readonly onChange: (model: ModelId) => void;
  readonly disabled?: boolean;
}

export { MODEL_OPTIONS };

export function ModelSelector({ value, onChange, disabled = false }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = MODEL_OPTIONS.find((m) => m.id === value) ?? MODEL_OPTIONS[0];
  const SelectedIcon = selected.icon;

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleSelect(id: ModelId) {
    onChange(id);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 rounded-md border border-foreground/10 bg-foreground/5 px-2.5 py-1.5 text-xs text-foreground/70 transition-colors hover:bg-foreground/8 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <SelectedIcon className="size-3.5 text-foreground/50" />
        <span className="font-medium">{selected.name}</span>
        <ChevronUp
          className={`size-3 text-foreground/40 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="dropdown"
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.1, ease: "easeOut" }}
            className="absolute bottom-full left-0 z-40 mb-1.5 w-64 rounded-xl border border-foreground/10 bg-background/95 p-1.5 shadow-xl backdrop-blur-sm"
          >
            <div className="space-y-0.5">
              {MODEL_OPTIONS.map((option) => {
                const OptionIcon = option.icon;
                const isActive = option.id === value;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelect(option.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-foreground/6 ${
                      isActive ? "bg-foreground/[0.05]" : ""
                    }`}
                  >
                    <div
                      className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                        isActive
                          ? "bg-foreground/10 text-foreground/70"
                          : "bg-foreground/[0.04] text-foreground/30"
                      }`}
                    >
                      <OptionIcon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-medium ${
                            isActive ? "text-foreground/80" : "text-foreground/60"
                          }`}
                        >
                          {option.name}
                        </span>
                        <span className="rounded bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-foreground/30">
                          {option.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-foreground/30">
                        {option.description}
                      </p>
                    </div>
                    {isActive && (
                      <Check className="size-3.5 shrink-0 text-foreground/40" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
