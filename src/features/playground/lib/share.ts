import type { Message, ModelId, ToolCall } from "./types";

const VERSION = 1;
const MAX_PAYLOAD_BYTES = 64 * 1024; // 64KB cap — URLs beyond this break on several platforms
const QUERY_PARAM = "s";

interface SharedPayload {
  readonly v: number;
  readonly model: ModelId;
  readonly messages: readonly ShareableMessage[];
}

interface ShareableMessage {
  readonly role: "user" | "model";
  readonly model?: ModelId;
  readonly content: string;
  readonly thinking?: string;
  readonly toolCalls?: readonly ShareableToolCall[];
  readonly images?: readonly string[];
  readonly tokens?: number;
}

interface ShareableToolCall {
  readonly tool: string;
  readonly input: string;
  readonly output?: string;
  readonly duration?: number;
}

function stripMessage(message: Message): ShareableMessage {
  const toolCalls = message.toolCalls && message.toolCalls.length > 0
    ? message.toolCalls.map((tc): ShareableToolCall => ({
        tool: tc.tool,
        input: tc.input,
        output: tc.output,
        duration: tc.duration,
      }))
    : undefined;

  // Drop data: URL images — they inflate payloads past any useful URL length.
  const safeImages = message.images?.filter((url) => !url.startsWith("data:"));
  const images = safeImages && safeImages.length > 0 ? safeImages : undefined;

  return {
    role: message.role,
    model: message.model,
    content: message.content,
    thinking: message.thinking,
    tokens: message.tokens,
    toolCalls,
    images,
  };
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padding = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + padding);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function encodeShare(
  messages: readonly Message[],
  model: ModelId,
): string | null {
  const payload: SharedPayload = {
    v: VERSION,
    model,
    messages: messages.map(stripMessage),
  };

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);

  if (bytes.byteLength > MAX_PAYLOAD_BYTES) {
    return null;
  }

  return base64UrlEncode(bytes);
}

export interface DecodedShare {
  readonly model: ModelId;
  readonly messages: readonly ShareableMessage[];
}

export function decodeShare(encoded: string): DecodedShare | null {
  try {
    const bytes = base64UrlDecode(encoded);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SharedPayload>;

    if (parsed.v !== VERSION) return null;
    if (!parsed.model || !Array.isArray(parsed.messages)) return null;

    return {
      model: parsed.model,
      messages: parsed.messages,
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(
  origin: string,
  pathname: string,
  messages: readonly Message[],
  model: ModelId,
): string | null {
  const encoded = encodeShare(messages, model);
  if (encoded === null) return null;
  return `${origin}${pathname}?${QUERY_PARAM}=${encoded}`;
}

export function readShareFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(QUERY_PARAM);
}

export function hydrateMessages(
  decoded: DecodedShare,
  baseTimestamp: number = Date.now(),
): readonly Message[] {
  return decoded.messages.map((m, idx) => {
    const hydrated: Message = {
      id: `shared-${idx}`,
      role: m.role,
      model: m.model,
      content: m.content,
      thinking: m.thinking,
      tokens: m.tokens,
      images: m.images,
      toolCalls: m.toolCalls?.map((tc, tcIdx): ToolCall => ({
        id: `shared-${idx}-${tcIdx}`,
        tool: tc.tool as ToolCall["tool"],
        input: tc.input,
        output: tc.output,
        status: "done",
        duration: tc.duration,
      })),
      timestamp: baseTimestamp - (decoded.messages.length - idx) * 1000,
    };
    return hydrated;
  });
}

export type { ShareableMessage, ShareableToolCall };
