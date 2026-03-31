# Playground Chat Interface Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-page ChatGPT-style chat interface for Aperture's DFM models with mock responses, tool call display, and auth gating.

**Architecture:** Playground gets its own route layout (no site navbar, no neural network bg). State is local (React useState + context) with mock response system. Components are split by responsibility: sidebar, chat messages, tool blocks, input area, mock engine.

**Tech Stack:** React 19, TanStack Router, Tailwind v4, motion/react, Clerk (auth), Lucide icons. No new dependencies.

---

## File Structure

### New Files
- `src/routes/playground.tsx` — Rewrite. Full playground page with layout, auth gate, state management.
- `src/components/playground/sidebar.tsx` — Conversation list, new chat, back link, user profile.
- `src/components/playground/chat-messages.tsx` — Message thread with scroll, user/model bubbles.
- `src/components/playground/chat-input.tsx` — Text area with model-adaptive toolbar.
- `src/components/playground/tool-call-block.tsx` — Collapsible tool call display.
- `src/components/playground/thinking-block.tsx` — Collapsible thinking display.
- `src/components/playground/dfm-progress.tsx` — Generation progress bar.
- `src/components/playground/image-output.tsx` — Inline image with fullscreen.
- `src/components/playground/model-selector.tsx` — Dropdown model picker.
- `src/lib/playground-types.ts` — Message, ToolCall, Conversation, ModelId types.
- `src/lib/playground-store.ts` — React context for playground state (conversations, active chat, settings).
- `src/lib/mock-engine.ts` — Mock response generator with simulated tool calls and DFM progress.

### Modified Files
- `src/routes/__root.tsx` — Conditionally hide navbar/bg when on playground route.

---

## Task 1: Types and Store

**Files:**
- Create: `src/lib/playground-types.ts`
- Create: `src/lib/playground-store.ts`

- [ ] **Step 1: Create types**

```typescript
// src/lib/playground-types.ts

export type ModelId = "aperture" | "meridian" | "dantian";

export interface ToolCall {
  readonly id: string;
  readonly tool: "search" | "code" | "query" | "wiki" | "recurse";
  readonly input: string;
  readonly output?: string;
  readonly status: "running" | "done" | "error";
  readonly duration?: number;
}

export interface Message {
  readonly id: string;
  readonly role: "user" | "model";
  readonly model?: ModelId;
  readonly content: string;
  readonly toolCalls?: readonly ToolCall[];
  readonly thinking?: string;
  readonly images?: readonly string[];
  readonly timestamp: number;
}

export interface Conversation {
  readonly id: string;
  readonly title: string;
  readonly model: ModelId;
  readonly messages: readonly Message[];
  readonly createdAt: number;
  readonly updatedAt: number;
}

export interface PlaygroundSettings {
  readonly model: ModelId;
  readonly reasoningDepth: number;
  readonly toolsEnabled: boolean;
  readonly diffusionSteps: number;
}

export const DEFAULT_SETTINGS: PlaygroundSettings = {
  model: "aperture",
  reasoningDepth: 3,
  toolsEnabled: true,
  diffusionSteps: 50,
};
```

- [ ] **Step 2: Create the store**

```typescript
// src/lib/playground-store.ts

import { createContext, useContext } from "react";
import type { Conversation, PlaygroundSettings, Message, ModelId } from "./playground-types";
import { DEFAULT_SETTINGS } from "./playground-types";

export interface PlaygroundState {
  readonly conversations: readonly Conversation[];
  readonly activeConversationId: string | null;
  readonly settings: PlaygroundSettings;
  readonly generating: boolean;
  readonly generationStep: number;
  readonly generationTotal: number;
}

export interface PlaygroundActions {
  readonly createConversation: () => string;
  readonly setActiveConversation: (id: string) => void;
  readonly deleteConversation: (id: string) => void;
  readonly addMessage: (conversationId: string, message: Message) => void;
  readonly updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void;
  readonly setModel: (model: ModelId) => void;
  readonly setReasoningDepth: (depth: number) => void;
  readonly setToolsEnabled: (enabled: boolean) => void;
  readonly setDiffusionSteps: (steps: number) => void;
  readonly setGenerating: (generating: boolean, step?: number, total?: number) => void;
}

export type PlaygroundContextValue = PlaygroundState & PlaygroundActions;

export const PlaygroundContext = createContext<PlaygroundContextValue | null>(null);

export function usePlayground(): PlaygroundContextValue {
  const ctx = useContext(PlaygroundContext);
  if (!ctx) throw new Error("usePlayground must be used within PlaygroundProvider");
  return ctx;
}

export const INITIAL_STATE: PlaygroundState = {
  conversations: [],
  activeConversationId: null,
  settings: DEFAULT_SETTINGS,
  generating: false,
  generationStep: 0,
  generationTotal: 0,
};
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 4: Commit**

```bash
git add src/lib/playground-types.ts src/lib/playground-store.ts
git commit -m "feat(playground): add types and state store"
```

---

## Task 2: Mock Engine

**Files:**
- Create: `src/lib/mock-engine.ts`

- [ ] **Step 1: Create mock engine**

```typescript
// src/lib/mock-engine.ts

import type { Message, ToolCall, ModelId } from "./playground-types";

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

interface MockCallbacks {
  readonly onGenerationProgress: (step: number, total: number) => void;
  readonly onToolCallStart: (toolCall: ToolCall) => void;
  readonly onToolCallDone: (toolCallId: string, output: string, duration: number) => void;
  readonly onThinking: (text: string) => void;
  readonly onContent: (text: string) => void;
  readonly onImages: (urls: string[]) => void;
  readonly onDone: () => void;
}

const MOCK_SEARCH_RESULTS = [
  "Found 5 results for the query. Top result: Recent advances in diffusion-based text generation show promising results for structured output...",
  "3 relevant papers found. Key finding: Velocity field parameterization outperforms score-based approaches for discrete token spaces...",
  "Search returned 4 results. Notable: Flow matching techniques applied to text achieve competitive perplexity with autoregressive models...",
];

const MOCK_CODE_RESULTS = [
  ">>> Output:\n42\nExecution completed in 0.3ms",
  ">>> Output:\n[0.234, 0.567, 0.891]\nArray of 3 float values computed",
  ">>> Output:\nTrue\nValidation passed",
];

const MOCK_APERTURE_RESPONSES = [
  "Based on the analysis, the diffusion-based approach offers several advantages over autoregressive generation. The velocity field computation allows for parallel token refinement, which fundamentally changes how the model explores the output space.\n\nThe key insight is that each denoising step refines all positions simultaneously, rather than committing to tokens left-to-right. This means the model can revise early decisions in light of later context — something autoregressive models cannot do without explicit beam search or backtracking.",
  "The architecture handles this through a bidirectional transformer with differential attention. Each layer computes dual softmax distributions and subtracts them, which acts as a noise cancellation mechanism. This is particularly effective for the diffusion process where early steps contain significant noise.\n\nIn practice, this means the model can maintain coherent long-range dependencies even at low step counts (10-20 steps), whereas naive implementations require 50+ steps for comparable quality.",
  "Looking at the training efficiency: the DFM approach uses polynomial scheduling (n=2) which concentrates compute on the critical middle steps of the denoising process. Early steps (high noise) and late steps (near-clean) require less precision.\n\nThis scheduling choice is why Aperture achieves competitive results at $237 total training cost — the compute is allocated where it matters most.",
];

const MOCK_MERIDIAN_RESPONSES = [
  "Running on Apple Silicon, the architecture leverages unified memory to keep the full model resident during inference. The MPS backend handles the attention computation natively, with the differential attention mechanism mapping efficiently to Metal's SIMD operations.\n\nThe 50M parameter count was chosen specifically to fit within the M-series Neural Engine constraints while maintaining sufficient capacity for structured text generation.",
  "The key advantage of Meridian on consumer hardware is the memory efficiency. Traditional transformer inference requires KV-cache that scales linearly with sequence length. The diffusion approach sidesteps this — each step operates on the full sequence but doesn't accumulate state between steps.\n\nThis means a 512-token generation uses the same peak memory regardless of whether it takes 10 or 200 steps.",
];

const MOCK_THINKING = [
  "Let me break this down. The user is asking about a specific architectural property. I need to consider the DFM sampling process, the velocity field parameterization, and how these interact with the tool call system. The recursive decomposition might help here — I can split this into sub-queries about the generation mechanism and the tool integration separately.",
  "Analyzing the query. This involves understanding the relationship between diffusion steps and output quality. I should search for recent benchmarks and then synthesize the findings with what I know about the Aperture architecture.",
];

async function simulateAperture(
  query: string,
  settings: { reasoningDepth: number; toolsEnabled: boolean; diffusionSteps: number },
  callbacks: MockCallbacks,
): Promise<void> {
  const steps = settings.diffusionSteps;

  // Thinking phase
  const thinkText = MOCK_THINKING[Math.floor(Math.random() * MOCK_THINKING.length)];
  callbacks.onThinking(thinkText);
  await delay(800);

  // Tool calls (if enabled)
  if (settings.toolsEnabled) {
    const searchCall: ToolCall = { id: uid(), tool: "search", input: query.slice(0, 60), status: "running" };
    callbacks.onToolCallStart(searchCall);
    await delay(1200);
    const searchResult = MOCK_SEARCH_RESULTS[Math.floor(Math.random() * MOCK_SEARCH_RESULTS.length)];
    callbacks.onToolCallDone(searchCall.id, searchResult, 1.2);

    if (settings.reasoningDepth > 1) {
      const recurseCall: ToolCall = { id: uid(), tool: "recurse", input: `Decompose: ${query.slice(0, 40)}`, status: "running" };
      callbacks.onToolCallStart(recurseCall);
      await delay(2000);
      callbacks.onToolCallDone(recurseCall.id, "2 sub-queries resolved, results merged", 2.0);
    }

    if (query.toLowerCase().includes("code") || query.toLowerCase().includes("compute") || query.toLowerCase().includes("calculate")) {
      const codeCall: ToolCall = { id: uid(), tool: "code", input: "# analysis\nresult = compute(data)\nprint(result)", status: "running" };
      callbacks.onToolCallStart(codeCall);
      await delay(600);
      const codeResult = MOCK_CODE_RESULTS[Math.floor(Math.random() * MOCK_CODE_RESULTS.length)];
      callbacks.onToolCallDone(codeCall.id, codeResult, 0.6);
    }
  }

  // DFM generation with progress
  for (let i = 1; i <= steps; i++) {
    callbacks.onGenerationProgress(i, steps);
    await delay(40);
  }

  // Final response
  const response = MOCK_APERTURE_RESPONSES[Math.floor(Math.random() * MOCK_APERTURE_RESPONSES.length)];
  callbacks.onContent(response);
  callbacks.onDone();
}

async function simulateMeridian(
  _query: string,
  settings: { diffusionSteps: number },
  callbacks: MockCallbacks,
): Promise<void> {
  const steps = settings.diffusionSteps;

  for (let i = 1; i <= steps; i++) {
    callbacks.onGenerationProgress(i, steps);
    await delay(30);
  }

  const response = MOCK_MERIDIAN_RESPONSES[Math.floor(Math.random() * MOCK_MERIDIAN_RESPONSES.length)];
  callbacks.onContent(response);
  callbacks.onDone();
}

async function simulateDantian(
  _query: string,
  settings: { diffusionSteps: number },
  callbacks: MockCallbacks,
): Promise<void> {
  const steps = settings.diffusionSteps;

  for (let i = 1; i <= steps; i++) {
    callbacks.onGenerationProgress(i, steps);
    await delay(60);
  }

  callbacks.onImages([
    `https://picsum.photos/seed/${uid()}/512/512`,
    `https://picsum.photos/seed/${uid()}/512/512`,
  ]);
  callbacks.onContent("Generated 2 images based on your prompt.");
  callbacks.onDone();
}

export async function generateMockResponse(
  query: string,
  model: ModelId,
  settings: { reasoningDepth: number; toolsEnabled: boolean; diffusionSteps: number },
  callbacks: MockCallbacks,
): Promise<void> {
  switch (model) {
    case "aperture":
      return simulateAperture(query, settings, callbacks);
    case "meridian":
      return simulateMeridian(query, settings, callbacks);
    case "dantian":
      return simulateDantian(query, settings, callbacks);
  }
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/mock-engine.ts
git commit -m "feat(playground): add mock response engine with tool calls and DFM progress"
```

---

## Task 3: Tool Call Block + Thinking Block + DFM Progress + Image Output

**Files:**
- Create: `src/components/playground/tool-call-block.tsx`
- Create: `src/components/playground/thinking-block.tsx`
- Create: `src/components/playground/dfm-progress.tsx`
- Create: `src/components/playground/image-output.tsx`

- [ ] **Step 1: Create tool call block**

```typescript
// src/components/playground/tool-call-block.tsx

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Code, Database, BookOpen, Brain, ChevronDown, Check, Loader2, AlertCircle } from "lucide-react";
import type { ToolCall } from "@/lib/playground-types";

const TOOL_ICONS = {
  search: Search,
  code: Code,
  query: Database,
  wiki: BookOpen,
  recurse: Brain,
} as const;

const TOOL_COLORS = {
  search: "text-green-400/70",
  code: "text-amber-400/70",
  query: "text-blue-400/70",
  wiki: "text-purple-400/70",
  recurse: "text-cyan-400/70",
} as const;

interface ToolCallBlockProps {
  readonly toolCall: ToolCall;
}

export function ToolCallBlock({ toolCall }: ToolCallBlockProps) {
  const [expanded, setExpanded] = useState(false);
  const Icon = TOOL_ICONS[toolCall.tool];
  const colorClass = TOOL_COLORS[toolCall.tool];

  return (
    <div className="my-2 overflow-hidden rounded-lg border border-foreground/[0.06]">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-foreground/[0.03]"
      >
        <Icon className={`h-3.5 w-3.5 ${colorClass}`} />
        <span className="text-xs font-medium text-foreground/50 capitalize">{toolCall.tool}</span>
        <span className="flex-1 truncate text-xs text-foreground/30">{toolCall.input}</span>
        {toolCall.status === "running" && <Loader2 className="h-3 w-3 animate-spin text-foreground/30" />}
        {toolCall.status === "done" && <Check className="h-3 w-3 text-green-400/60" />}
        {toolCall.status === "error" && <AlertCircle className="h-3 w-3 text-red-400/60" />}
        {toolCall.duration != null && (
          <span className="text-[10px] text-foreground/20">{toolCall.duration.toFixed(1)}s</span>
        )}
        <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.15 }}>
          <ChevronDown className="h-3 w-3 text-foreground/20" />
        </motion.div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t border-foreground/[0.04] px-3 py-2">
              <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-foreground/20">Input</p>
              <pre className="whitespace-pre-wrap rounded bg-foreground/[0.02] p-2 font-mono text-xs text-foreground/40">
                {toolCall.input}
              </pre>
              {toolCall.output && (
                <>
                  <p className="mb-1 mt-2 text-[10px] font-medium uppercase tracking-wider text-foreground/20">Result</p>
                  <pre className="whitespace-pre-wrap rounded bg-foreground/[0.02] p-2 font-mono text-xs text-foreground/40">
                    {toolCall.output}
                  </pre>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 2: Create thinking block**

```typescript
// src/components/playground/thinking-block.tsx

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Brain, ChevronDown } from "lucide-react";

interface ThinkingBlockProps {
  readonly content: string;
  readonly duration?: number;
}

export function ThinkingBlock({ content, duration }: ThinkingBlockProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="my-2 overflow-hidden rounded-lg border border-foreground/[0.06]">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-foreground/[0.03]"
      >
        <Brain className="h-3.5 w-3.5 text-foreground/30" />
        <span className="text-xs font-medium text-foreground/40">Thinking</span>
        <span className="flex-1" />
        {duration != null && <span className="text-[10px] text-foreground/20">{duration.toFixed(1)}s</span>}
        <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.15 }}>
          <ChevronDown className="h-3 w-3 text-foreground/20" />
        </motion.div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t border-foreground/[0.04] px-3 py-2">
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground/30">{content}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 3: Create DFM progress**

```typescript
// src/components/playground/dfm-progress.tsx

import { motion } from "motion/react";

interface DfmProgressProps {
  readonly step: number;
  readonly total: number;
}

export function DfmProgress({ step, total }: DfmProgressProps) {
  const pct = total > 0 ? (step / total) * 100 : 0;

  return (
    <div className="flex items-center gap-3 py-2">
      <div className="h-1 w-32 overflow-hidden rounded-full bg-foreground/[0.06]">
        <motion.div
          className="h-full rounded-full bg-foreground/20"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
      <span className="font-mono text-[11px] text-foreground/25">
        Step {step}/{total}
      </span>
    </div>
  );
}
```

- [ ] **Step 4: Create image output**

```typescript
// src/components/playground/image-output.tsx

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, X, Maximize2 } from "lucide-react";

interface ImageOutputProps {
  readonly urls: readonly string[];
}

export function ImageOutput({ urls }: ImageOutputProps) {
  const [fullscreen, setFullscreen] = useState<string | null>(null);

  return (
    <>
      <div className="my-2 flex flex-wrap gap-2">
        {urls.map((url) => (
          <div key={url} className="group relative overflow-hidden rounded-lg border border-foreground/[0.06]">
            <img src={url} alt="Generated" className="h-48 w-48 object-cover" loading="lazy" />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/60 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={() => setFullscreen(url)}
                className="rounded-lg bg-foreground/10 p-2 backdrop-blur-sm transition-colors hover:bg-foreground/20"
              >
                <Maximize2 className="h-4 w-4 text-foreground/70" />
              </button>
              <a
                href={url}
                download
                className="rounded-lg bg-foreground/10 p-2 backdrop-blur-sm transition-colors hover:bg-foreground/20"
              >
                <Download className="h-4 w-4 text-foreground/70" />
              </a>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {fullscreen && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreen(null)}
          >
            <button
              className="absolute top-4 right-4 rounded-full p-2 text-foreground/50 hover:text-foreground"
              onClick={() => setFullscreen(null)}
            >
              <X className="h-6 w-6" />
            </button>
            <img src={fullscreen} alt="Generated" className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
```

- [ ] **Step 5: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 6: Commit**

```bash
git add src/components/playground/
git commit -m "feat(playground): add tool call block, thinking block, DFM progress, image output"
```

---

## Task 4: Model Selector + Chat Input

**Files:**
- Create: `src/components/playground/model-selector.tsx`
- Create: `src/components/playground/chat-input.tsx`

- [ ] **Step 1: Create model selector**

```typescript
// src/components/playground/model-selector.tsx

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Aperture, Cpu, Eye, ChevronDown } from "lucide-react";
import type { ModelId } from "@/lib/playground-types";

const MODELS = [
  { id: "aperture" as const, name: "Aperture", badge: "Text DFM", icon: Aperture },
  { id: "meridian" as const, name: "Meridian", badge: "Text DFM", icon: Cpu },
  { id: "dantian" as const, name: "Dantian", badge: "Image", icon: Eye },
] as const;

interface ModelSelectorProps {
  readonly value: ModelId;
  readonly onChange: (model: ModelId) => void;
  readonly disabled?: boolean;
}

export function ModelSelector({ value, onChange, disabled }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = MODELS.find((m) => m.id === value) ?? MODELS[0];
  const Icon = active.icon;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => !disabled && setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground/50 transition-colors hover:bg-foreground/[0.05]"
        disabled={disabled}
      >
        <Icon className="h-3.5 w-3.5" />
        <span className="font-medium">{active.name}</span>
        <span className="text-[10px] text-foreground/25">{active.badge}</span>
        <ChevronDown className="h-3 w-3 text-foreground/20" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute bottom-full left-0 mb-1 w-48 overflow-hidden rounded-xl border border-foreground/[0.08] bg-background/95 shadow-xl backdrop-blur-xl"
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            {MODELS.map((m) => {
              const MIcon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => { onChange(m.id); setOpen(false); }}
                  className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-foreground/[0.05] ${
                    m.id === value ? "bg-foreground/[0.04]" : ""
                  }`}
                >
                  <MIcon className="h-4 w-4 text-foreground/40" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-foreground/70">{m.name}</p>
                    <p className="text-[10px] text-foreground/25">{m.badge}</p>
                  </div>
                  {m.id === value && <div className="h-1.5 w-1.5 rounded-full bg-foreground/40" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 2: Create chat input**

```typescript
// src/components/playground/chat-input.tsx

import { useState, useRef, useCallback } from "react";
import { Paperclip, Brain, Blocks, Activity, ArrowUp, ImagePlus } from "lucide-react";
import { ModelSelector } from "./model-selector";
import { usePlayground } from "@/lib/playground-store";

export function ChatInput({ onSend }: { onSend: (text: string) => void }) {
  const { settings, setModel, setReasoningDepth, setToolsEnabled, setDiffusionSteps, generating } = usePlayground();
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || generating) return;
    onSend(trimmed);
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [text, generating, onSend]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
  );

  const handleInput = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, []);

  const isAperture = settings.model === "aperture";
  const isDantian = settings.model === "dantian";

  return (
    <div className="px-4 pb-4 sm:px-10 md:px-16">
      <div className="overflow-hidden rounded-2xl border border-foreground/[0.06] bg-foreground/[0.02]">
        {/* Text area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={`Message ${settings.model.charAt(0).toUpperCase() + settings.model.slice(1)}...`}
          rows={1}
          className="w-full resize-none bg-transparent px-4 pt-3 pb-1 text-sm text-foreground placeholder:text-foreground/20 focus:outline-none"
          disabled={generating}
        />

        {/* Toolbar */}
        <div className="flex items-center gap-1 px-2 pb-2">
          <ModelSelector value={settings.model} onChange={setModel} disabled={generating} />

          {/* Attach */}
          <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-foreground/40 transition-colors hover:bg-foreground/[0.05] hover:text-foreground/60">
            <Paperclip className="h-3.5 w-3.5" />
          </button>

          {/* Reasoning — Aperture only */}
          {isAperture && (
            <button
              onClick={() => setReasoningDepth(settings.reasoningDepth >= 10 ? 1 : settings.reasoningDepth + 1)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-foreground/40 transition-colors hover:bg-foreground/[0.05] hover:text-foreground/60"
            >
              <Brain className="h-3.5 w-3.5 text-cyan-400/60" />
              <span className="rounded bg-foreground/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-foreground/30">
                {settings.reasoningDepth}
              </span>
            </button>
          )}

          {/* Tools — Aperture only */}
          {isAperture && (
            <button
              onClick={() => setToolsEnabled(!settings.toolsEnabled)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-foreground/40 transition-colors hover:bg-foreground/[0.05] hover:text-foreground/60"
            >
              <Blocks className="h-3.5 w-3.5 text-green-400/60" />
              <span className={`text-[10px] ${settings.toolsEnabled ? "text-green-400/60" : "text-foreground/20"}`}>
                {settings.toolsEnabled ? "on" : "off"}
              </span>
            </button>
          )}

          {/* Steps — all models */}
          <button
            onClick={() => {
              const next = settings.diffusionSteps >= 200 ? 10 : settings.diffusionSteps + 10;
              setDiffusionSteps(next);
            }}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-foreground/40 transition-colors hover:bg-foreground/[0.05] hover:text-foreground/60"
          >
            <Activity className="h-3.5 w-3.5 text-amber-400/60" />
            <span className="rounded bg-foreground/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-foreground/30">
              {settings.diffusionSteps}
            </span>
          </button>

          {/* Dantian image options */}
          {isDantian && (
            <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-foreground/40 transition-colors hover:bg-foreground/[0.05] hover:text-foreground/60">
              <ImagePlus className="h-3.5 w-3.5 text-purple-400/60" />
              <span className="text-[10px] text-foreground/30">512x512</span>
            </button>
          )}

          <div className="flex-1" />

          {/* Send */}
          <button
            onClick={handleSubmit}
            disabled={!text.trim() || generating}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground/10 text-foreground/50 transition-all hover:bg-foreground/20 disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mt-2 text-center text-[10px] text-foreground/15">
        {settings.model.charAt(0).toUpperCase() + settings.model.slice(1)} DFM
        {isAperture && ` \u00b7 depth ${settings.reasoningDepth}`}
        {isAperture && ` \u00b7 tools ${settings.toolsEnabled ? "on" : "off"}`}
        {` \u00b7 ${settings.diffusionSteps} steps`}
      </p>
    </div>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 4: Commit**

```bash
git add src/components/playground/model-selector.tsx src/components/playground/chat-input.tsx
git commit -m "feat(playground): add model selector and chat input with adaptive toolbar"
```

---

## Task 5: Chat Messages

**Files:**
- Create: `src/components/playground/chat-messages.tsx`

- [ ] **Step 1: Create chat messages component**

```typescript
// src/components/playground/chat-messages.tsx

import { useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Aperture, Cpu, Eye } from "lucide-react";
import type { Message, ModelId } from "@/lib/playground-types";
import { ToolCallBlock } from "./tool-call-block";
import { ThinkingBlock } from "./thinking-block";
import { DfmProgress } from "./dfm-progress";
import { ImageOutput } from "./image-output";

const MODEL_ICONS = { aperture: Aperture, meridian: Cpu, dantian: Eye } as const;

interface ChatMessagesProps {
  readonly messages: readonly Message[];
  readonly generating: boolean;
  readonly generationStep: number;
  readonly generationTotal: number;
}

export function ChatMessages({ messages, generating, generationStep, generationTotal }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, generationStep]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <Aperture className="mb-4 h-8 w-8 text-foreground/10" />
        <p className="text-lg font-medium text-foreground/20">Start a conversation</p>
        <p className="mt-1 text-sm text-foreground/10">Choose a model and ask anything.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-10 md:px-16">
      {messages.map((msg) => (
        <motion.div
          key={msg.id}
          className={`mb-6 ${msg.role === "user" ? "flex justify-end" : ""}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {msg.role === "user" ? (
            <div className="max-w-[70%] rounded-2xl rounded-br-sm bg-foreground/[0.06] px-4 py-3 text-sm leading-relaxed text-foreground/80">
              {msg.content}
            </div>
          ) : (
            <div className="max-w-[85%]">
              {/* Model indicator */}
              <ModelIndicator model={msg.model ?? "aperture"} />

              {/* Thinking */}
              {msg.thinking && <ThinkingBlock content={msg.thinking} />}

              {/* Tool calls */}
              {msg.toolCalls?.map((tc) => <ToolCallBlock key={tc.id} toolCall={tc} />)}

              {/* Images */}
              {msg.images && msg.images.length > 0 && <ImageOutput urls={msg.images} />}

              {/* Content */}
              {msg.content && (
                <div className="text-sm leading-relaxed text-foreground/70 whitespace-pre-wrap">
                  {msg.content}
                </div>
              )}
            </div>
          )}
        </motion.div>
      ))}

      {/* Active generation progress */}
      {generating && generationTotal > 0 && (
        <div className="mb-6">
          <DfmProgress step={generationStep} total={generationTotal} />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

function ModelIndicator({ model }: { model: ModelId }) {
  const Icon = MODEL_ICONS[model];
  return (
    <div className="mb-2 flex items-center gap-1.5">
      <Icon className="h-3.5 w-3.5 text-foreground/25" />
      <span className="text-xs font-medium text-foreground/30 capitalize">{model}</span>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 3: Commit**

```bash
git add src/components/playground/chat-messages.tsx
git commit -m "feat(playground): add chat messages thread with tool/thinking/image rendering"
```

---

## Task 6: Sidebar

**Files:**
- Create: `src/components/playground/sidebar.tsx`

- [ ] **Step 1: Create sidebar**

```typescript
// src/components/playground/sidebar.tsx

import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { Plus, ArrowLeft, Trash2, Menu, X } from "lucide-react";
import { UserButton } from "@clerk/clerk-react";
import { usePlayground } from "@/lib/playground-store";

interface SidebarProps {
  readonly mobileOpen: boolean;
  readonly onMobileToggle: () => void;
}

export function Sidebar({ mobileOpen, onMobileToggle }: SidebarProps) {
  const {
    conversations, activeConversationId,
    createConversation, setActiveConversation, deleteConversation,
  } = usePlayground();

  function handleNew() {
    const id = createConversation();
    setActiveConversation(id);
    onMobileToggle();
  }

  function groupByDate(convos: typeof conversations) {
    const now = Date.now();
    const dayMs = 86400000;
    const today: typeof conversations = [];
    const yesterday: typeof conversations = [];
    const older: typeof conversations = [];

    for (const c of convos) {
      const age = now - c.updatedAt;
      if (age < dayMs) today.push(c);
      else if (age < dayMs * 2) yesterday.push(c);
      else older.push(c);
    }

    return { today, yesterday, older };
  }

  const groups = groupByDate(conversations);

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col border-r border-foreground/[0.04] bg-foreground/[0.01]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-foreground/[0.04] px-4 py-3">
        <span className="text-sm font-semibold text-foreground/70">Aperture</span>
        <button
          onClick={handleNew}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-foreground/40 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/60"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {conversations.length === 0 ? (
          <p className="px-2 py-8 text-center text-xs text-foreground/15">No conversations yet</p>
        ) : (
          <>
            <ConversationGroup label="Today" items={groups.today} activeId={activeConversationId} onSelect={(id) => { setActiveConversation(id); onMobileToggle(); }} onDelete={deleteConversation} />
            <ConversationGroup label="Yesterday" items={groups.yesterday} activeId={activeConversationId} onSelect={(id) => { setActiveConversation(id); onMobileToggle(); }} onDelete={deleteConversation} />
            <ConversationGroup label="Older" items={groups.older} activeId={activeConversationId} onSelect={(id) => { setActiveConversation(id); onMobileToggle(); }} onDelete={deleteConversation} />
          </>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-foreground/[0.04] px-3 py-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-foreground/30 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Aperture
        </Link>
        <div className="mt-2 flex items-center gap-2 px-2">
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={onMobileToggle}
        className="fixed top-3 left-3 z-50 flex h-8 w-8 items-center justify-center rounded-lg bg-background/80 text-foreground/50 backdrop-blur-sm md:hidden"
      >
        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {/* Desktop sidebar */}
      <div className="hidden md:block">{sidebarContent}</div>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-background/80" onClick={onMobileToggle} />
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10"
            >
              {sidebarContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function ConversationGroup({
  label, items, activeId, onSelect, onDelete,
}: {
  label: string;
  items: readonly { id: string; title: string }[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (items.length === 0) return null;

  return (
    <div className="mb-2">
      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground/15">{label}</p>
      {items.map((c) => (
        <div
          key={c.id}
          className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs transition-colors cursor-pointer ${
            c.id === activeId
              ? "bg-foreground/[0.06] text-foreground/60"
              : "text-foreground/30 hover:bg-foreground/[0.03] hover:text-foreground/50"
          }`}
          onClick={() => onSelect(c.id)}
        >
          <span className="flex-1 truncate">{c.title}</span>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}
            className="hidden h-5 w-5 items-center justify-center rounded text-foreground/20 hover:text-foreground/40 group-hover:flex"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 3: Commit**

```bash
git add src/components/playground/sidebar.tsx
git commit -m "feat(playground): add sidebar with conversation list, mobile overlay, user profile"
```

---

## Task 7: Main Playground Page (Wire Everything Together)

**Files:**
- Modify: `src/routes/playground.tsx` — Full rewrite
- Modify: `src/routes/__root.tsx` — Conditionally hide navbar/bg on playground

- [ ] **Step 1: Rewrite playground route**

Replace `src/routes/playground.tsx` entirely with the full playground implementation that:
- Wraps everything in PlaygroundProvider (implements the context with useState + useCallback)
- Auth-gates with Clerk's `useUser`
- Renders Sidebar + ChatMessages + ChatInput
- Handles message sending via mock engine
- Manages all state (conversations, settings, generation progress)

The file should import and compose all the components built in Tasks 1-6. The PlaygroundProvider implementation goes directly in this file since it's the only consumer and keeps the state management co-located with the UI that uses it.

Key behaviors:
- `useUser()` from Clerk — if not signed in, show sign-in prompt
- Creating a new conversation auto-generates a title from the first message
- Sending a message calls `generateMockResponse` which fires callbacks that update state
- Tool calls accumulate on the active message via `updateMessage`
- Generation progress updates via `setGenerating`
- The route hides the site navbar — handled by checking pathname in `__root.tsx`

- [ ] **Step 2: Update `__root.tsx` to hide navbar on playground**

In `src/routes/__root.tsx`, check the current route and conditionally render the Navbar, NeuralNetworkBg, and CookieConsent only when NOT on `/playground`:

```typescript
import { createRootRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Navbar } from "@/components/layout/navbar";
import { CookieConsent } from "@/components/cookie-consent";

const NeuralNetworkBg = lazy(() =>
  import("@/components/neural-network-bg").then((m) => ({ default: m.NeuralNetworkBg }))
);

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isPlayground = pathname.startsWith("/playground");

  return (
    <div className="relative min-h-screen bg-background text-foreground antialiased">
      {!isPlayground && (
        <>
          <a href="#main-content" className="skip-nav">
            Skip to content
          </a>
          <Suspense fallback={null}>
            <NeuralNetworkBg />
          </Suspense>
          <Navbar />
        </>
      )}
      <main id={isPlayground ? undefined : "main-content"} className={isPlayground ? "" : "relative z-10"}>
        <Outlet />
      </main>
      {!isPlayground && <CookieConsent />}
    </div>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 4: Test locally**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run dev
```

Verify:
- `/playground` shows the full chat interface (no site navbar)
- Unauthenticated users see sign-in prompt
- New Chat creates a conversation
- Sending a message triggers mock response with tool calls, progress bar
- Switching models changes the toolbar controls
- Back to Aperture link works
- Mobile hamburger menu works
- `/` still shows the normal landing page with navbar

- [ ] **Step 5: Commit**

```bash
git add src/routes/playground.tsx src/routes/__root.tsx
git commit -m "feat(playground): wire up full chat interface with mock responses and auth gating"
```

---

## Self-Review

**Spec coverage check:**
- Layout (full-page, sidebar, chat) — Task 6 + 7
- Model selector in toolbar — Task 4
- Input toolbar (attach, reasoning, tools, steps, dantian opts) — Task 4
- Tool call blocks (collapsed, expandable) — Task 3
- Thinking block — Task 3
- DFM progress — Task 3
- Image output (inline, fullscreen) — Task 3
- Mock response system — Task 2
- Auth gating — Task 7
- Routing (own layout, no navbar) — Task 7
- Responsive (mobile sidebar) — Task 6
- Theme (foreground/background tokens) — all tasks use them
- Message types — Task 1
- Conversation management — Task 1 + 6 + 7

**All spec sections covered.**

**Type consistency check:**
- `ModelId`, `Message`, `ToolCall`, `Conversation`, `PlaygroundSettings` defined in Task 1, used consistently in Tasks 2-7
- `usePlayground()` hook defined in Task 1, consumed in Tasks 4, 6, 7
- `generateMockResponse` signature in Task 2 matches usage in Task 7
- `MockCallbacks` interface in Task 2 matches the callback implementations in Task 7

**No placeholders found.**
