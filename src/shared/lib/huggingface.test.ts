import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fetchModelStats,
  fetchPeerModels,
  formatCompactNumber,
  formatParams,
} from "./huggingface";

beforeEach(() => {
  window.sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn());
});

describe("fetchModelStats", () => {
  it("parses a valid HF response", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "TinyLlama/TinyLlama-1.1B-Chat-v1.0",
          downloads: 123_456,
          likes: 789,
          tags: ["pytorch", "llama"],
          pipeline_tag: "text-generation",
          library_name: "transformers",
          lastModified: "2024-01-15T10:00:00.000Z",
          safetensors: { total: 1_100_048_384 },
        }),
        { status: 200 },
      ),
    );

    const stats = await fetchModelStats("TinyLlama/TinyLlama-1.1B-Chat-v1.0");
    expect(stats.downloads).toBe(123_456);
    expect(stats.likes).toBe(789);
    expect(stats.pipelineTag).toBe("text-generation");
    expect(stats.paramsTotal).toBe(1_100_048_384);
    expect(stats.tags).toContain("llama");
  });

  it("fills defaults for missing fields", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ id: "some/model" }), { status: 200 }),
    );

    const stats = await fetchModelStats("some/model");
    expect(stats.downloads).toBe(0);
    expect(stats.likes).toBe(0);
    expect(stats.tags).toEqual([]);
    expect(stats.pipelineTag).toBeNull();
    expect(stats.paramsTotal).toBeNull();
  });

  it("throws on non-200", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 404 }));
    await expect(fetchModelStats("missing/model")).rejects.toThrow(/404/);
  });

  it("caches successful responses", async () => {
    const fetchMock = vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({ id: "cached/model", downloads: 42, likes: 7 }),
        { status: 200 },
      ),
    );

    await fetchModelStats("cached/model");
    await fetchModelStats("cached/model");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("fetchPeerModels", () => {
  it("returns per-id results with error tolerance", async () => {
    vi.mocked(fetch).mockImplementation((url) => {
      const path = String(url);
      if (path.endsWith("/good/model")) {
        return Promise.resolve(
          new Response(JSON.stringify({ id: "good/model", downloads: 1, likes: 2 }), { status: 200 }),
        );
      }
      return Promise.resolve(new Response(null, { status: 404 }));
    });

    const results = await fetchPeerModels(["good/model", "bad/model"]);
    expect(results).toHaveLength(2);
    expect(results[0].status).toBe("ok");
    expect(results[1].status).toBe("error");
    if (results[0].status === "ok") {
      expect(results[0].stats.downloads).toBe(1);
    }
  });
});

describe("formatters", () => {
  it("formatCompactNumber scales thousands / millions / billions", () => {
    expect(formatCompactNumber(0)).toBe("0");
    expect(formatCompactNumber(42)).toBe("42");
    expect(formatCompactNumber(1_500)).toBe("1.5K");
    expect(formatCompactNumber(2_300_000)).toBe("2.3M");
    expect(formatCompactNumber(4_100_000_000)).toBe("4.1B");
  });

  it("formatParams handles null and scales", () => {
    expect(formatParams(null)).toBe("—");
    expect(formatParams(50_000_000)).toBe("50M");
    expect(formatParams(1_100_000_000)).toBe("1.10B");
  });
});
