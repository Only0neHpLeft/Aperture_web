import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  Brain,
  Crown,
  Cpu,
  Eye,
  Gamepad2,
  Info,
  Map,
  Mic,
  Moon,
  Image,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { useTheme } from "@/shared/lib/theme";

// ── Fuzzy search — inspired by homigerace cascading pipeline ──────
// Stage 1: exact prefix match (highest rank)
// Stage 2: substring contains
// Stage 3: fuzzy character-by-character (fzf-style forward scan)
// Stage 4: bounded Levenshtein (typo tolerance, max distance 2)

function levenshtein(a: string, b: string, bound: number = 2): number {
  if (a.length > b.length) [a, b] = [b, a];
  if (!a.length) return b.length;
  if (b.length - a.length > bound) return bound + 1;

  let prev = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j++) {
    const curr = [j, ...Array(a.length).fill(0)];
    let rowMin = j;
    for (let i = 1; i <= a.length; i++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[i] = Math.min(curr[i - 1] + 1, prev[i] + 1, prev[i - 1] + cost);
      if (curr[i] < rowMin) rowMin = curr[i];
    }
    if (rowMin > bound) return bound + 1;
    prev = curr;
  }
  return prev[a.length];
}

function fuzzyForwardMatch(query: string, target: string): boolean {
  let qi = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (query[qi] === target[ti]) qi++;
  }
  return qi === query.length;
}

interface ScoredItem<T> {
  readonly item: T;
  readonly score: number;
}

function cascadeSearch<T extends { label: string; desc: string; group: string }>(
  items: readonly T[],
  rawQuery: string,
): readonly T[] {
  const q = rawQuery.toLowerCase().trim();
  if (!q) return items;

  const scored: ScoredItem<T>[] = [];

  for (const item of items) {
    const label = item.label.toLowerCase();
    const desc = item.desc.toLowerCase();
    const group = item.group.toLowerCase();
    const haystack = `${label} ${desc} ${group}`;

    // Stage 1: exact prefix on label (best)
    if (label.startsWith(q)) {
      scored.push({ item, score: 100 });
      continue;
    }

    // Stage 2: substring contains in label
    if (label.includes(q)) {
      scored.push({ item, score: 80 });
      continue;
    }

    // Stage 2b: substring in desc or group
    if (haystack.includes(q)) {
      scored.push({ item, score: 60 });
      continue;
    }

    // Stage 3: fuzzy forward character match
    if (fuzzyForwardMatch(q, label) || fuzzyForwardMatch(q, haystack)) {
      scored.push({ item, score: 40 });
      continue;
    }

    // Stage 4: Levenshtein on label (typo tolerance, max 2)
    if (q.length >= 3) {
      const dist = levenshtein(q, label);
      if (dist <= 2) {
        scored.push({ item, score: 20 - dist });
        continue;
      }
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .map((s) => s.item);
}

// ── Command definitions ───────────────────────────────────────────

interface CommandItem {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly group: string;
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly href?: string;
  readonly action?: () => void;
  readonly badge?: string;
  readonly badgeColor?: string;
}

function useCommands(): readonly CommandItem[] {
  const { theme, setTheme } = useTheme();

  return useMemo(
    () => [
      { id: "playground", label: "Playground", desc: "Interactive chat with all Aperture models", group: "Navigate", icon: Gamepad2, href: "/playground", badge: "Try it", badgeColor: "text-emerald-400 bg-emerald-400/10" },
      { id: "docs", label: "Docs", desc: "API reference, model cards, and guides", group: "Navigate", icon: BookOpen, href: "/docs", badge: "Soon", badgeColor: "text-foreground/40 bg-foreground/[0.06]" },
      { id: "status", label: "Status", desc: "Model availability and API health", group: "Navigate", icon: BarChart3, href: "/status" },
      { id: "tiers", label: "Pricing & Tiers", desc: "Compare Free, Pro, and Max plans", group: "Navigate", icon: Crown, href: "/tiers" },
      { id: "benchmarks", label: "Benchmarks", desc: "Performance comparisons", group: "Navigate", icon: BarChart3, href: "/benchmarks" },
      { id: "changelog", label: "Changelog", desc: "Version history and release notes", group: "Navigate", icon: BookOpen, href: "/changelog" },
      { id: "blog", label: "Blog", desc: "Technical writeups and deep-dives", group: "Navigate", icon: BookOpen, href: "/blog" },
      { id: "about", label: "About", desc: "The team and mission behind Aperture", group: "Navigate", icon: Info, href: "/about" },
      { id: "faq", label: "FAQ", desc: "Common questions answered", group: "Navigate", icon: Info, href: "/faq" },
      { id: "privacy", label: "Privacy Policy", desc: "How we handle your data", group: "Legal", icon: Info, href: "/privacy" },
      { id: "terms", label: "Terms of Service", desc: "Usage terms and conditions", group: "Legal", icon: Info, href: "/terms" },
      { id: "home", label: "Home", desc: "Go to landing page", group: "Navigate", icon: Brain, href: "/" },
      { id: "models", label: "Models", desc: "View all Aperture models", group: "Scroll to", icon: Brain, href: "/#models" },
      { id: "roadmap", label: "Roadmap", desc: "Upcoming features and milestones", group: "Scroll to", icon: Map, href: "/#roadmap" },
      { id: "aperture", label: "Aperture", desc: "Diffusion foundation model for text generation", group: "Models", icon: Brain, href: "/#models" },
      { id: "meridian", label: "Meridian", desc: "Aperture optimized for CPU inference", group: "Models", icon: Cpu, href: "/#models", badge: "Beta", badgeColor: "text-amber-400 bg-amber-400/10" },
      { id: "dantian", label: "Dantian", desc: "Face and vision synthesis pipeline", group: "Models", icon: Image, href: "/#models" },
      { id: "qi", label: "Qi", desc: "Voice — TTS + ASR pipeline", group: "Models", icon: Mic, href: "/#models", badge: "Training", badgeColor: "text-amber-400 bg-amber-400/10" },
      { id: "free", label: "Tier I — Free", desc: "Dantian + Qi, limited daily usage", group: "Tiers", icon: Sparkles, href: "/tiers" },
      { id: "pro", label: "Tier II — Pro", desc: "All models, higher rate limits", group: "Tiers", icon: Crown, href: "/tiers", badge: "Popular", badgeColor: "text-violet-400 bg-violet-400/10" },
      { id: "max", label: "Tier III — Max", desc: "Unlimited access, dedicated capacity", group: "Tiers", icon: Eye, href: "/tiers" },
      { id: "theme-dark", label: "Dark theme", desc: "Pure black", group: "Theme", icon: Moon, action: () => setTheme("dark") },
      { id: "theme-light", label: "Light theme", desc: "Clean white", group: "Theme", icon: Sun, action: () => setTheme("light") },
      { id: "theme-cinnabar", label: "Cinnabar", desc: "Alchemical crimson", group: "Theme", icon: Sparkles, action: () => setTheme("cinnabar") },
      { id: "theme-jade", label: "Jade", desc: "Cultivation emerald", group: "Theme", icon: Sparkles, action: () => setTheme("jade") },
      { id: "theme-obsidian", label: "Obsidian", desc: "Deep indigo void", group: "Theme", icon: Sparkles, action: () => setTheme("obsidian") },
      { id: "theme-amber", label: "Amber", desc: "Warm golden furnace", group: "Theme", icon: Sparkles, action: () => setTheme("amber") },
      { id: "theme-lotus", label: "Lotus", desc: "Spiritual violet", group: "Theme", icon: Sparkles, action: () => setTheme("lotus") },
    ],
    [theme, setTheme],
  );
}

// ── Command Palette ───────────────────────────────────────────────

interface CommandPaletteProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const commands = useCommands();

  const filtered = useMemo(() => cascadeSearch(commands, query), [query, commands]);

  // Group filtered results preserving cascade rank order
  const grouped = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    for (const item of filtered) {
      const g = groups[item.group] ?? [];
      g.push(item);
      groups[item.group] = g;
    }
    return groups;
  }, [filtered]);

  // Reset on open
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  // Scroll active item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${activeIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const execute = useCallback(
    (item: CommandItem) => {
      onClose();
      if (item.action) {
        item.action();
        return;
      }
      if (!item.href) return;

      if (item.href.startsWith("/#")) {
        const id = item.href.slice(2);
        if (window.location.pathname === "/") {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        } else {
          router.navigate({ to: "/" }).then(() => {
            setTimeout(() => {
              document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
            }, 100);
          });
        }
      } else {
        router.navigate({ to: item.href as "/" });
      }
    },
    [router, onClose],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % filtered.length || 0);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length || 0);
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        execute(filtered[activeIndex]);
      } else if (e.key === "Escape") {
        onClose();
      }
    },
    [filtered, activeIndex, execute, onClose],
  );

  // Reset active index when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  let itemIndex = -1;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm animate-[fade-in_150ms_ease]"
        onClick={onClose}
      />

      {/* Palette */}
      <div className="fixed inset-x-0 top-[15vh] z-[61] mx-auto w-full max-w-lg px-4 animate-[fade-up_200ms_cubic-bezier(0.16,1,0.3,1)]">
        <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-background/95 shadow-2xl backdrop-blur-xl">
          {/* Search input */}
          <div className="flex items-center gap-3 border-b border-foreground/[0.06] px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-foreground/30" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/25"
            />
            <kbd className="flex items-center rounded border border-foreground/10 bg-foreground/5 px-1.5 py-0.5 text-[10px] font-medium text-foreground/25">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[50vh] overflow-y-auto overscroll-contain p-2">
            {filtered.length === 0 && (
              <p className="px-3 py-8 text-center text-sm text-foreground/25">
                No results for &ldquo;{query}&rdquo;
              </p>
            )}

            {Object.entries(grouped).map(([group, items]) => (
              <div key={group}>
                <p className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-foreground/20">
                  {group}
                </p>
                {items.map((item) => {
                  itemIndex++;
                  const idx = itemIndex;
                  const Icon = item.icon;
                  const isActive = idx === activeIndex;

                  return (
                    <button
                      key={item.id}
                      data-index={idx}
                      onClick={() => execute(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        isActive ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.03]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-foreground/30" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground/70">{item.label}</span>
                          {item.badge && (
                            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${item.badgeColor}`}>
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-foreground/25 truncate">{item.desc}</p>
                      </div>
                      {isActive && (
                        <span className="text-[10px] text-foreground/20">Enter</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ── Hook: global CMD+K / CTRL+K listener ──────────────────────────

export function useCommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return { open, setOpen, onClose: () => setOpen(false) } as const;
}
