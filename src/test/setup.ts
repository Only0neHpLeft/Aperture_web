import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// Bun's runtime replaces jsdom/happy-dom's `window.localStorage` with a stub
// that is missing the Storage API methods. Install a conforming in-memory
// polyfill so tests can rely on the standard contract.
function installStoragePolyfill(): void {
  const createStore = (): Storage => {
    const data = new Map<string, string>();
    return {
      get length() {
        return data.size;
      },
      clear() {
        data.clear();
      },
      getItem(key) {
        return data.has(key) ? (data.get(key) as string) : null;
      },
      key(index) {
        return Array.from(data.keys())[index] ?? null;
      },
      removeItem(key) {
        data.delete(key);
      },
      setItem(key, value) {
        data.set(String(key), String(value));
      },
    };
  };

  const needsPolyfill = typeof window.localStorage?.clear !== "function";
  if (needsPolyfill) {
    Object.defineProperty(window, "localStorage", {
      value: createStore(),
      configurable: true,
    });
  }
  const needsSessionPolyfill = typeof window.sessionStorage?.clear !== "function";
  if (needsSessionPolyfill) {
    Object.defineProperty(window, "sessionStorage", {
      value: createStore(),
      configurable: true,
    });
  }
}

installStoragePolyfill();

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  installStoragePolyfill();
  window.localStorage.clear();
  vi.restoreAllMocks();
});
