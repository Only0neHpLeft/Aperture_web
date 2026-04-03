import { useMemo } from "react";
import { measureUserBubbleHeight } from "@/features/playground/lib/pretext";
import type { Message } from "@/features/playground/lib/types";

/** Max width for user message bubble (max-w-md = 448px) */
const USER_BUBBLE_MAX_WIDTH = 448;

/** Vertical spacing between messages (space-y-8 = 32px) */
const MESSAGE_GAP = 32;

/** Estimated height for model messages (markdown content varies too much for pure text measurement) */
const MODEL_MESSAGE_BASE_HEIGHT = 48;
const MODEL_MESSAGE_PER_CHAR = 0.18;

interface MessageHeight {
  readonly id: string;
  readonly height: number;
}

/**
 * Pre-compute estimated heights for all messages using Pretext.
 *
 * User messages: exact height via Pretext (plain text, known font/width).
 * Model messages: heuristic estimate (markdown produces complex DOM — not measurable by Pretext alone).
 *
 * Returns total scroll height and per-message heights for virtualization.
 */
export function useMessageHeights(
  messages: readonly Message[],
): { heights: readonly MessageHeight[]; totalHeight: number } {
  return useMemo(() => {
    const heights: MessageHeight[] = messages.map((msg) => {
      if (msg.role === "user") {
        // Pretext gives exact height for plain text
        const textHeight = measureUserBubbleHeight(msg.content, USER_BUBBLE_MAX_WIDTH);
        return { id: msg.id, height: textHeight };
      }
      // Model messages: heuristic (markdown renders to variable DOM)
      const estimated = MODEL_MESSAGE_BASE_HEIGHT + msg.content.length * MODEL_MESSAGE_PER_CHAR;
      return { id: msg.id, height: estimated };
    });

    const totalHeight = heights.reduce(
      (sum, h, i) => sum + h.height + (i > 0 ? MESSAGE_GAP : 0),
      0,
    );

    return { heights, totalHeight };
  }, [messages]);
}
