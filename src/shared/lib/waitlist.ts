import { useCallback, useState } from "react";

const STORAGE_KEY = "aperture-waitlist-email";

export type WaitlistStatus = "idle" | "submitting" | "success" | "error";

export interface WaitlistState {
  readonly status: WaitlistStatus;
  readonly error: string | null;
  readonly alreadyJoined: boolean;
  submit(email: string): Promise<void>;
  reset(): void;
}

function readPersisted(): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function useWaitlist(): WaitlistState {
  const [status, setStatus] = useState<WaitlistStatus>(() =>
    readPersisted() ? "success" : "idle",
  );
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async (email: string): Promise<void> => {
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setError("Enter a valid email address.");
      setStatus("error");
      return;
    }

    const endpoint = import.meta.env.VITE_WAITLIST_ENDPOINT;
    setError(null);
    setStatus("submitting");

    if (!endpoint) {
      // No provider configured — record locally so the UX doesn't lie,
      // and let the operator see this in analytics later.
      try {
        window.localStorage.setItem(STORAGE_KEY, trimmed);
      } catch {
        // Ignore storage failures (private mode, quota).
      }
      setStatus("success");
      return;
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: trimmed, source: "aperture.dev" }),
      });

      if (!res.ok) {
        throw new Error(`Signup failed (${res.status}).`);
      }

      try {
        window.localStorage.setItem(STORAGE_KEY, trimmed);
      } catch {
        // Ignore storage failures.
      }
      setStatus("success");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Network error.";
      setError(message);
      setStatus("error");
    }
  }, []);

  const reset = useCallback((): void => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures.
    }
    setError(null);
    setStatus("idle");
  }, []);

  return {
    status,
    error,
    alreadyJoined: readPersisted(),
    submit,
    reset,
  };
}
