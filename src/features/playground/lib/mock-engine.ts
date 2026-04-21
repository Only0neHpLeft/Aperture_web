import type { Message, ToolCall, ModelId } from "./types";

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    }, { once: true });
  });
}

async function streamContent(
  text: string,
  onContent: (text: string) => void,
  onTokens: (count: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  // Word-boundary split preserves whitespace so the stream reads natural.
  const chunks = text.split(/(\s+)/).filter((c) => c.length > 0);
  let built = "";
  for (const chunk of chunks) {
    built += chunk;
    onContent(built);
    onTokens(Math.ceil(built.length / 4));
    // Slightly variable cadence so it doesn't feel metronomic.
    await delay(18 + Math.random() * 32, signal);
  }
}

interface MockCallbacks {
  readonly signal?: AbortSignal;
  readonly onGenerationProgress: (step: number, total: number) => void;
  readonly onToolCallStart: (toolCall: ToolCall) => void;
  readonly onToolCallDone: (toolCallId: string, output: string, duration: number) => void;
  readonly onThinking: (text: string) => void;
  readonly onTokens: (count: number) => void;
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
  "The architecture handles this through a bidirectional transformer optimized for the diffusion process. The attention mechanism is designed to be particularly effective where early steps contain significant noise, acting as a built-in noise cancellation system.\n\nIn practice, this means the model can maintain coherent long-range dependencies even at low step counts (10-20 steps), whereas naive implementations require 50+ steps for comparable quality.",
  "Looking at the training efficiency: the DFM approach uses scheduling that concentrates compute on the critical middle steps of the denoising process. Early steps (high noise) and late steps (near-clean) require less precision.\n\nThis scheduling choice is why Aperture achieves competitive results at ~$250 total training cost — the compute is allocated where it matters most.",
];

const MOCK_MERIDIAN_RESPONSES = [
  "Running on Apple Silicon, the architecture leverages unified memory to keep the full model resident during inference. The MPS backend handles computation natively, mapping efficiently to Metal's SIMD operations.\n\nThe parameter count was chosen specifically to fit within the M-series Neural Engine constraints while maintaining sufficient capacity for structured text generation.",
  "The key advantage of Meridian on consumer hardware is the memory efficiency. Traditional transformer inference requires KV-cache that scales linearly with sequence length. The diffusion approach sidesteps this — each step operates on the full sequence but doesn't accumulate state between steps.\n\nThis means a 512-token generation uses the same peak memory regardless of whether it takes 10 or 200 steps.",
];

const MOCK_THINKING = [
  "Let me break this down. The user is asking about a specific architectural property. I need to consider the DFM sampling process and how it interacts with the tool call system. The recursive decomposition might help here — I can split this into sub-queries about the generation mechanism and the tool integration separately.",
  "Analyzing the query. This involves understanding the relationship between diffusion steps and output quality. I should search for recent benchmarks and then synthesize the findings with what I know about the Aperture architecture.",
];

async function simulateAperture(
  query: string,
  settings: { reasoningDepth: number; toolsEnabled: boolean; diffusionSteps: number },
  callbacks: MockCallbacks,
): Promise<void> {
  const steps = settings.diffusionSteps;
  const { signal } = callbacks;

  const thinkText = MOCK_THINKING[Math.floor(Math.random() * MOCK_THINKING.length)];
  callbacks.onThinking(thinkText);
  await delay(800, signal);

  if (settings.toolsEnabled) {
    const searchCall: ToolCall = { id: uid(), tool: "search", input: query.slice(0, 60), status: "running" };
    callbacks.onToolCallStart(searchCall);
    await delay(1200, signal);
    const searchResult = MOCK_SEARCH_RESULTS[Math.floor(Math.random() * MOCK_SEARCH_RESULTS.length)];
    callbacks.onToolCallDone(searchCall.id, searchResult, 1.2);

    if (settings.reasoningDepth > 1) {
      const recurseCall: ToolCall = { id: uid(), tool: "recurse", input: `Decompose: ${query.slice(0, 40)}`, status: "running" };
      callbacks.onToolCallStart(recurseCall);
      await delay(2000, signal);
      callbacks.onToolCallDone(recurseCall.id, "2 sub-queries resolved, results merged", 2.0);
    }

    if (query.toLowerCase().includes("code") || query.toLowerCase().includes("compute") || query.toLowerCase().includes("calculate")) {
      const codeCall: ToolCall = { id: uid(), tool: "code", input: "# analysis\nresult = compute(data)\nprint(result)", status: "running" };
      callbacks.onToolCallStart(codeCall);
      await delay(600, signal);
      const codeResult = MOCK_CODE_RESULTS[Math.floor(Math.random() * MOCK_CODE_RESULTS.length)];
      callbacks.onToolCallDone(codeCall.id, codeResult, 0.6);
    }
  }

  for (let i = 1; i <= steps; i++) {
    callbacks.onGenerationProgress(i, steps);
    await delay(300, signal);
  }

  const response = MOCK_APERTURE_RESPONSES[Math.floor(Math.random() * MOCK_APERTURE_RESPONSES.length)];
  await streamContent(response, callbacks.onContent, callbacks.onTokens, signal);
  callbacks.onDone();
}

async function simulateMeridian(
  _query: string,
  settings: { diffusionSteps: number },
  callbacks: MockCallbacks,
): Promise<void> {
  const steps = settings.diffusionSteps;
  const { signal } = callbacks;

  for (let i = 1; i <= steps; i++) {
    callbacks.onGenerationProgress(i, steps);
    await delay(250, signal);
  }

  const response = MOCK_MERIDIAN_RESPONSES[Math.floor(Math.random() * MOCK_MERIDIAN_RESPONSES.length)];
  await streamContent(response, callbacks.onContent, callbacks.onTokens, signal);
  callbacks.onDone();
}

async function simulateDantian(
  _query: string,
  settings: { diffusionSteps: number },
  callbacks: MockCallbacks,
): Promise<void> {
  const steps = settings.diffusionSteps;
  const { signal } = callbacks;

  for (let i = 1; i <= steps; i++) {
    callbacks.onGenerationProgress(i, steps);
    await delay(400, signal);
  }

  callbacks.onImages([
    `https://picsum.photos/seed/${uid()}/512/512`,
    `https://picsum.photos/seed/${uid()}/512/512`,
  ]);
  callbacks.onContent("Generated 2 images based on your prompt.");
  callbacks.onTokens(0);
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

// Re-export types consumed by callers that import from this module
export type { Message, ToolCall, ModelId, MockCallbacks };
