/**
 * SSE client for the Aperture inference server.
 * Falls back to mock engine if the server is unreachable.
 */

import type { ModelId, ToolCall } from "./types";
import { generateMockResponse } from "./mock-engine";

const API_URL = import.meta.env.VITE_INFERENCE_URL ?? "http://localhost:8420";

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

async function isServerAvailable(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

async function streamFromServer(
  options: GenerateOptions,
  callbacks: GenerateCallbacks,
): Promise<void> {
  const res = await fetch(`${API_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: options.model,
      prompt: options.prompt,
      num_steps: options.numSteps,
      reasoning_depth: options.reasoningDepth,
      tools_enabled: options.toolsEnabled,
      num_images: 2,
    }),
    signal: callbacks.signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(`Server error: ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    let currentEvent = "";

    for (const line of lines) {
      if (line.startsWith("event: ")) {
        currentEvent = line.slice(7);
      } else if (line.startsWith("data: ")) {
        const data = JSON.parse(line.slice(6));

        switch (currentEvent) {
          case "event": {
            if (data.type === "gen_step") {
              callbacks.onGenerationProgress(data.step ?? 0, data.total ?? 0);
            } else if (data.type === "tool_start") {
              callbacks.onToolCallStart({
                id: data.id ?? uid(),
                tool: data.tool ?? "search",
                input: data.content ?? "",
                status: "running",
              });
            } else if (data.type === "tool_done") {
              callbacks.onToolCallDone(data.id ?? "", data.result ?? "", data.duration ?? 0);
            } else if (data.type === "recurse_enter") {
              callbacks.onToolCallStart({
                id: uid(),
                tool: "recurse",
                input: data.query ?? "",
                status: "running",
              });
            }
            break;
          }
          case "thinking":
            callbacks.onThinking(data.content ?? "");
            break;
          case "tool_call":
            callbacks.onToolCallStart({
              id: data.id ?? uid(),
              tool: data.tool ?? "search",
              input: data.input ?? data.content ?? "",
              output: data.output,
              status: data.output ? "done" : "running",
              duration: data.duration,
            });
            break;
          case "content":
            callbacks.onContent(data.text ?? "");
            if (data.tokens != null) callbacks.onTokens(data.tokens);
            break;
          case "images": {
            const urls = (data.images as string[]).map(
              (b64: string) => `data:image/png;base64,${b64}`,
            );
            callbacks.onImages(urls);
            break;
          }
          case "error":
            throw new Error(data.message ?? "Server error");
          case "done":
            callbacks.onDone();
            return;
        }

        currentEvent = "";
      }
    }
  }

  callbacks.onDone();
}

/**
 * Generate a response — tries real server first, falls back to mock.
 * Silently swallows AbortError when the user cancels.
 */
export async function generate(
  options: GenerateOptions,
  callbacks: GenerateCallbacks,
): Promise<void> {
  try {
    const serverUp = await isServerAvailable();

    if (serverUp) {
      return await streamFromServer(options, callbacks);
    }

    // Fallback to mock
    return await generateMockResponse(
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
    if (err instanceof DOMException && err.name === "AbortError") {
      // User cancelled — silently stop
      return;
    }
    throw err;
  }
}
