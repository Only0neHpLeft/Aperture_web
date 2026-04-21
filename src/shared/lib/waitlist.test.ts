import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useWaitlist } from "./waitlist";

describe("useWaitlist", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal("fetch", vi.fn());
    // Clean the env stub between runs.
    vi.stubEnv("VITE_WAITLIST_ENDPOINT", "");
  });

  it("starts idle when nothing is persisted", () => {
    const { result } = renderHook(() => useWaitlist());
    expect(result.current.status).toBe("idle");
    expect(result.current.error).toBeNull();
  });

  it("rejects an invalid email without hitting the endpoint", async () => {
    const fetchMock = vi.mocked(fetch);
    const { result } = renderHook(() => useWaitlist());

    await act(async () => {
      await result.current.submit("not-an-email");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toMatch(/valid email/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("records success locally when no endpoint is configured", async () => {
    const fetchMock = vi.mocked(fetch);
    const { result } = renderHook(() => useWaitlist());

    await act(async () => {
      await result.current.submit("alice@aperture.dev");
    });

    expect(result.current.status).toBe("success");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("aperture-waitlist-email")).toBe(
      "alice@aperture.dev",
    );
  });

  it("posts to the configured endpoint when provided", async () => {
    vi.stubEnv("VITE_WAITLIST_ENDPOINT", "https://example.test/signup");
    const fetchMock = vi.mocked(fetch).mockResolvedValue(
      new Response(null, { status: 200 }),
    );

    const { result } = renderHook(() => useWaitlist());

    await act(async () => {
      await result.current.submit("alice@aperture.dev");
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://example.test/signup");
    expect(init?.method).toBe("POST");
    const body = JSON.parse(init?.body as string);
    expect(body.email).toBe("alice@aperture.dev");
    expect(result.current.status).toBe("success");
  });

  it("surfaces endpoint errors", async () => {
    vi.stubEnv("VITE_WAITLIST_ENDPOINT", "https://example.test/signup");
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 500 }));

    const { result } = renderHook(() => useWaitlist());

    await act(async () => {
      await result.current.submit("alice@aperture.dev");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toMatch(/500/);
  });
});
