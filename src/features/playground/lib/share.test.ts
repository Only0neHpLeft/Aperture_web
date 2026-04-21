import { describe, it, expect } from "vitest";
import {
  buildShareUrl,
  decodeShare,
  encodeShare,
  hydrateMessages,
} from "./share";
import type { Message } from "./types";

const SAMPLE_MESSAGES: readonly Message[] = [
  {
    id: "m1",
    role: "user",
    content: "Explain DFMs briefly.",
    timestamp: 1_700_000_000_000,
  },
  {
    id: "m2",
    role: "model",
    model: "aperture",
    content: "DFMs refine every token in parallel across denoising steps.",
    thinking: "User wants a short explanation.",
    tokens: 14,
    toolCalls: [
      {
        id: "t1",
        tool: "search",
        input: "dfm background",
        output: "5 results found",
        status: "done",
        duration: 1200,
      },
    ],
    timestamp: 1_700_000_001_000,
  },
];

describe("encodeShare / decodeShare", () => {
  it("roundtrips a conversation", () => {
    const encoded = encodeShare(SAMPLE_MESSAGES, "aperture");
    expect(encoded).toBeTruthy();

    const decoded = decodeShare(encoded!);
    expect(decoded).not.toBeNull();
    expect(decoded?.model).toBe("aperture");
    expect(decoded?.messages).toHaveLength(2);
    expect(decoded?.messages[0].content).toBe("Explain DFMs briefly.");
    expect(decoded?.messages[1].toolCalls?.[0].tool).toBe("search");
  });

  it("strips data: URL images from the payload", () => {
    const withDataImage: Message = {
      id: "m3",
      role: "model",
      model: "dantian",
      content: "Image result",
      images: ["data:image/png;base64,AAAA", "https://cdn.example/face.png"],
      timestamp: Date.now(),
    };
    const encoded = encodeShare([withDataImage], "dantian");
    const decoded = decodeShare(encoded!);
    expect(decoded?.messages[0].images).toEqual(["https://cdn.example/face.png"]);
  });

  it("returns null for malformed input", () => {
    expect(decodeShare("not-valid-base64!!")).toBeNull();
    expect(decodeShare("")).toBeNull();
  });

  it("returns null when payload exceeds the URL size cap", () => {
    const bigContent = "x".repeat(128 * 1024);
    const bigMessage: Message = {
      id: "big",
      role: "user",
      content: bigContent,
      timestamp: Date.now(),
    };
    expect(encodeShare([bigMessage], "aperture")).toBeNull();
  });
});

describe("buildShareUrl", () => {
  it("assembles an origin + path + query", () => {
    const url = buildShareUrl(
      "https://aperture.dev",
      "/playground",
      SAMPLE_MESSAGES,
      "aperture",
    );
    expect(url).toMatch(/^https:\/\/aperture\.dev\/playground\?s=/);
  });
});

describe("hydrateMessages", () => {
  it("assigns synthetic ids and preserves order", () => {
    const encoded = encodeShare(SAMPLE_MESSAGES, "aperture");
    const decoded = decodeShare(encoded!);
    const hydrated = hydrateMessages(decoded!);

    expect(hydrated).toHaveLength(2);
    expect(hydrated[0].id).toBe("shared-0");
    expect(hydrated[1].id).toBe("shared-1");
    expect(hydrated[1].toolCalls?.[0].status).toBe("done");
  });
});
