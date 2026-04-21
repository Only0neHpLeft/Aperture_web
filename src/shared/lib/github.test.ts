import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fetchRepoStats,
  formatCompactNumber,
  formatRelativeTime,
} from "./github";

beforeEach(() => {
  window.sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn());
});

describe("fetchRepoStats", () => {
  it("parses a valid GitHub response", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          full_name: "jzhang38/TinyLlama",
          stargazers_count: 7500,
          forks_count: 450,
          subscribers_count: 120,
          open_issues_count: 23,
          language: "Python",
          topics: ["llm", "small-model"],
          pushed_at: "2024-11-10T09:15:00Z",
          license: { spdx_id: "Apache-2.0" },
          html_url: "https://github.com/jzhang38/TinyLlama",
          description: "A small language model",
        }),
        { status: 200 },
      ),
    );

    const stats = await fetchRepoStats("jzhang38/TinyLlama");
    expect(stats.stars).toBe(7500);
    expect(stats.forks).toBe(450);
    expect(stats.watchers).toBe(120);
    expect(stats.license).toBe("Apache-2.0");
    expect(stats.language).toBe("Python");
    expect(stats.topics).toContain("llm");
    expect(stats.description).toBe("A small language model");
  });

  it("throws a readable error on rate limit", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 403 }));
    await expect(fetchRepoStats("x/y")).rejects.toThrow(/rate limit/i);
  });

  it("throws a readable error on 404", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 404 }));
    await expect(fetchRepoStats("ghost/repo")).rejects.toThrow(/not found/i);
  });

  it("caches responses within TTL", async () => {
    const fetchMock = vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({ full_name: "a/b", stargazers_count: 1 }),
        { status: 200 },
      ),
    );

    await fetchRepoStats("a/b");
    await fetchRepoStats("a/b");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("formatters", () => {
  it("formatCompactNumber scales", () => {
    expect(formatCompactNumber(0)).toBe("0");
    expect(formatCompactNumber(42)).toBe("42");
    expect(formatCompactNumber(1_500)).toBe("1.5K");
    expect(formatCompactNumber(2_300_000)).toBe("2.3M");
  });

  it("formatRelativeTime handles minute/hour/day/month/year scales", () => {
    const now = Date.now();
    expect(formatRelativeTime(new Date(now - 30 * 1000).toISOString())).toMatch(/just now|1m ago/);
    expect(formatRelativeTime(new Date(now - 5 * 60 * 1000).toISOString())).toBe("5m ago");
    expect(formatRelativeTime(new Date(now - 3 * 60 * 60 * 1000).toISOString())).toBe("3h ago");
    expect(formatRelativeTime(new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString())).toBe("5d ago");
    expect(formatRelativeTime(new Date(now - 90 * 24 * 60 * 60 * 1000).toISOString())).toBe("3mo ago");
    expect(formatRelativeTime(new Date(now - 400 * 24 * 60 * 60 * 1000).toISOString())).toBe("1y ago");
  });
});
