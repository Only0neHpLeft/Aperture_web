/**
 * Inference client for the playground.
 * Backend is not yet available — all calls route to the in-browser mock engine.
 * Swap this with a real client when the inference API ships.
 */

import type { ModelId, ToolCall } from "./types";
import { generateMockResponse } from "./mock-engine";

interface GenerateCallbacks {
  readonly signal?: AbortSignal;
  readonly onGenerationProgress: (step: number, total: number) => void;
  readonly onToolCallStart: (toolCall: ToolCall) => void;
  readonly onToolCallDone: (toolCallId: string, output: string, duration: number) => void;
  readonly onThinking: (text: string) => void;
  readonly onContent: (text: string) => void;
  readonly onTokens: (count: number) => void;
  readonly onImages: (urls: string[]) => void;
  readonly onDone: () => void;
}

interface GenerateOptions {
  readonly model: ModelId;
  readonly prompt: string;
  readonly numSteps: number;
  readonly reasoningDepth: number;
  readonly toolsEnabled: boolean;
}

export async function generate(
  options: GenerateOptions,
  callbacks: GenerateCallbacks,
): Promise<void> {
  try {
    await generateMockResponse(
      options.prompt,
      options.model,
      {
        reasoningDepth: options.reasoningDepth,
        toolsEnabled: options.toolsEnabled,
        diffusionSteps: options.numSteps,
      },
      callbacks,
    );
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return;
    throw err;
  }
}
