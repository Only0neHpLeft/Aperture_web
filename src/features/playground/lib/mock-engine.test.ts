import { describe, it, expect, vi } from "vitest";
import { generateMockResponse } from "./mock-engine";

describe("generateMockResponse", () => {
  it("streams content progressively for meridian", async () => {
    const onContent = vi.fn();
    const onTokens = vi.fn();
    const onDone = vi.fn();

    await generateMockResponse(
      "anything",
      "meridian",
      { reasoningDepth: 1, toolsEnabled: false, diffusionSteps: 3 },
      {
        onGenerationProgress: () => { /* noop */ },
        onToolCallStart: () => { /* noop */ },
        onToolCallDone: () => { /* noop */ },
        onThinking: () => { /* noop */ },
        onTokens,
        onContent,
        onImages: () => { /* noop */ },
        onDone,
      },
    );

    // The mock should have emitted several progressive onContent calls, each
    // longer than the previous — that's what "streaming" means.
    expect(onContent.mock.calls.length).toBeGreaterThan(3);

    const lengths = onContent.mock.calls.map(
      ([text]) => (text as string).length,
    );
    for (let i = 1; i < lengths.length; i++) {
      expect(lengths[i]).toBeGreaterThanOrEqual(lengths[i - 1]);
    }

    expect(onDone).toHaveBeenCalledOnce();
    expect(onTokens).toHaveBeenCalled();
  }, 15_000);

  it("emits diffusion step progress before content for dantian", async () => {
    const progress: number[] = [];
    const images = vi.fn();
    const done = vi.fn();

    await generateMockResponse(
      "a face",
      "dantian",
      { reasoningDepth: 1, toolsEnabled: false, diffusionSteps: 4 },
      {
        onGenerationProgress: (step) => progress.push(step),
        onToolCallStart: () => { /* noop */ },
        onToolCallDone: () => { /* noop */ },
        onThinking: () => { /* noop */ },
        onTokens: () => { /* noop */ },
        onContent: () => { /* noop */ },
        onImages: images,
        onDone: done,
      },
    );

    expect(progress).toEqual([1, 2, 3, 4]);
    expect(images).toHaveBeenCalledOnce();
    expect(done).toHaveBeenCalledOnce();
  }, 15_000);

  it("respects AbortSignal", async () => {
    const controller = new AbortController();
    const onContent = vi.fn();

    const run = generateMockResponse(
      "anything",
      "meridian",
      { reasoningDepth: 1, toolsEnabled: false, diffusionSteps: 50 },
      {
        signal: controller.signal,
        onGenerationProgress: () => { /* noop */ },
        onToolCallStart: () => { /* noop */ },
        onToolCallDone: () => { /* noop */ },
        onThinking: () => { /* noop */ },
        onTokens: () => { /* noop */ },
        onContent,
        onImages: () => { /* noop */ },
        onDone: () => { /* noop */ },
      },
    );

    controller.abort();

    await expect(run).rejects.toMatchObject({ name: "AbortError" });
  });
});
