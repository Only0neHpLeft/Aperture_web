import { useCallback, useRef, useSyncExternalStore } from "react";
import { measureTextareaHeight, FONTS, LINE_HEIGHTS } from "@/features/playground/lib/pretext";

interface UseTextareaHeightOptions {
  /** Font string for Pretext. Default: FONTS.sm (14px Geist Variable) */
  readonly font?: string;
  /** Line height in px. Default: LINE_HEIGHTS.smNormal (21px) */
  readonly lineHeight?: number;
  /** Total vertical padding (top + bottom) in px. Default: 0 */
  readonly paddingY?: number;
  /** Minimum rows. Default: 1 */
  readonly minRows?: number;
  /** Maximum rows. Default: 10 */
  readonly maxRows?: number;
}

/**
 * Calculates textarea height using Pretext — zero DOM reads per keystroke.
 *
 * Only reads DOM once (on mount + resize) to get container width.
 * All subsequent height calculations are pure arithmetic.
 *
 * Usage:
 * ```tsx
 * const { ref, height } = useTextareaHeight(text, { maxRows: 8 });
 * <textarea ref={ref} style={{ height }} />
 * ```
 */
export function useTextareaHeight(
  text: string,
  options?: UseTextareaHeightOptions,
): { ref: React.RefCallback<HTMLTextAreaElement>; height: number } {
  const font = options?.font ?? FONTS.sm;
  const lineHeight = options?.lineHeight ?? LINE_HEIGHTS.smNormal;
  const paddingY = options?.paddingY ?? 0;
  const minRows = options?.minRows ?? 1;
  const maxRows = options?.maxRows ?? 10;

  // Track container width via ResizeObserver — only DOM read happens here
  const widthRef = useRef(0);
  const elementRef = useRef<HTMLTextAreaElement | null>(null);
  const observerRef = useRef<ResizeObserver | null>(null);
  const subscribersRef = useRef(new Set<() => void>());

  const subscribe = useCallback((callback: () => void) => {
    subscribersRef.current.add(callback);
    return () => {
      subscribersRef.current.delete(callback);
    };
  }, []);

  const getSnapshot = useCallback((): number => {
    if (widthRef.current <= 0) {
      return minRows * lineHeight + paddingY;
    }
    return measureTextareaHeight(text, widthRef.current, {
      font,
      lineHeight,
      paddingY,
      minRows,
      maxRows,
    });
  }, [text, font, lineHeight, paddingY, minRows, maxRows]);

  const height = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const ref = useCallback(
    (el: HTMLTextAreaElement | null) => {
      // Cleanup previous observer
      if (observerRef.current != null) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }

      elementRef.current = el;

      if (el == null) {
        widthRef.current = 0;
        return;
      }

      // Read width once on mount
      widthRef.current = el.clientWidth;

      // Watch for resize (e.g. window resize, sidebar toggle)
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const newWidth = entry.contentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
          if (Math.abs(newWidth - widthRef.current) > 0.5) {
            widthRef.current = newWidth;
            // Notify all subscribers that width changed → recalc height
            for (const cb of subscribersRef.current) {
              cb();
            }
          }
        }
      });
      observer.observe(el);
      observerRef.current = observer;
    },
    [],
  );

  return { ref, height };
}
