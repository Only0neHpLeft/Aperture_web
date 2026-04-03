import { prepare, layout, clearCache } from "@chenglou/pretext";
import type { PreparedText, LayoutResult } from "@chenglou/pretext";

// ─── Font Constants ────────────────────────────────────────────────────────────
// Must match the actual rendered CSS values. Geist Variable is the site font.

const FONT_SANS = "Geist Variable, sans-serif";
const TEXT_SM = 14; // tailwind text-sm
const TEXT_XS = 12; // tailwind text-xs
const LEADING_RELAXED = 1.625; // tailwind leading-relaxed

/** Pre-built font strings matching our Tailwind classes */
export const FONTS = {
  /** text-sm (14px) — chat messages, user input */
  sm: `${TEXT_SM}px ${FONT_SANS}`,
  /** text-xs (12px) — metadata, timestamps */
  xs: `${TEXT_XS}px ${FONT_SANS}`,
} as const;

/** Pre-computed line heights matching our Tailwind classes */
export const LINE_HEIGHTS = {
  /** text-sm leading-relaxed: 14 * 1.625 = 22.75px */
  smRelaxed: Math.round(TEXT_SM * LEADING_RELAXED * 100) / 100,
  /** text-xs leading-relaxed: 12 * 1.625 = 19.5px */
  xsRelaxed: Math.round(TEXT_XS * LEADING_RELAXED * 100) / 100,
  /** text-sm leading-normal: 14 * 1.5 = 21px */
  smNormal: TEXT_SM * 1.5,
} as const;

// ─── Prepare Cache ─────────────────────────────────────────────────────────────
// Pretext already caches font metrics internally. We add a thin layer on top to
// avoid re-preparing identical text+font pairs across re-renders.

interface CacheEntry {
  readonly prepared: PreparedText;
  readonly timestamp: number;
}

const prepareCache = new Map<string, CacheEntry>();
const MAX_CACHE_SIZE = 500;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function cacheKey(text: string, font: string): string {
  return `${font}|${text}`;
}

function evictStale(): void {
  if (prepareCache.size <= MAX_CACHE_SIZE) return;
  const now = Date.now();
  const entries = Array.from(prepareCache.entries());
  // Remove oldest entries beyond limit, or stale ones
  for (const [key, entry] of entries) {
    if (now - entry.timestamp > CACHE_TTL_MS || prepareCache.size > MAX_CACHE_SIZE) {
      prepareCache.delete(key);
    }
    if (prepareCache.size <= MAX_CACHE_SIZE * 0.75) break;
  }
}

/**
 * Prepare text for layout measurement. Results are cached by text+font.
 * This is the "slow" phase (~0.04ms per text) — call once per unique text.
 */
export function prepareCached(text: string, font: string): PreparedText {
  const key = cacheKey(text, font);
  const cached = prepareCache.get(key);
  if (cached != null) return cached.prepared;

  const prepared = prepare(text, font);
  evictStale();
  prepareCache.set(key, { prepared, timestamp: Date.now() });
  return prepared;
}

/**
 * Measure text layout — returns line count and total height.
 * This is the "fast" phase (~0.0002ms per call) — pure arithmetic, zero DOM.
 */
export function measureText(
  text: string,
  font: string,
  maxWidth: number,
  lineHeight: number,
): LayoutResult {
  const prepared = prepareCached(text, font);
  return layout(prepared, maxWidth, lineHeight);
}

/**
 * Measure height for a chat textarea. Accounts for padding and min/max rows.
 * Returns the ideal element height in pixels.
 */
export function measureTextareaHeight(
  text: string,
  containerWidth: number,
  options?: {
    readonly font?: string;
    readonly lineHeight?: number;
    readonly paddingY?: number;
    readonly minRows?: number;
    readonly maxRows?: number;
  },
): number {
  const font = options?.font ?? FONTS.sm;
  const lineHeight = options?.lineHeight ?? LINE_HEIGHTS.smNormal;
  const paddingY = options?.paddingY ?? 0;
  const minRows = options?.minRows ?? 1;
  const maxRows = options?.maxRows ?? 10;

  if (text.length === 0) {
    return minRows * lineHeight + paddingY;
  }

  // Pretext handles whitespace: pre-wrap mode for textarea content
  const prepared = prepare(text, font, { whiteSpace: "pre-wrap" });
  const result = layout(prepared, containerWidth, lineHeight);
  const clampedLines = Math.max(minRows, Math.min(maxRows, result.lineCount));
  return clampedLines * lineHeight + paddingY;
}

/**
 * Estimate the rendered height of a user message bubble.
 * For plain text messages only (not markdown).
 */
export function measureUserBubbleHeight(
  text: string,
  maxWidth: number,
): number {
  if (text.length === 0) return 0;
  const result = measureText(text, FONTS.sm, maxWidth, LINE_HEIGHTS.smRelaxed);
  return result.height;
}

/** Clear all caches (Pretext internal + our prepare cache) */
export function clearAllCaches(): void {
  prepareCache.clear();
  clearCache();
}
