import { create } from "zustand";

// ── Types ──────────────────────────────────────────────────────────

export interface SpikingMetrics {
  sparsity: number;
  threshold: number;
  beta: number;
  confidence: number;
}

export interface MemoryMetrics {
  gpu_mb: number;
  ram_mb: number;
  swap_mb: number;
}

export interface GenerationSample {
  text: string;
  step: number;
}

export interface TrainingMetrics {
  active: boolean;
  config: string;
  config_num: string;
  exp_id: number;
  step: number;
  max_steps: number;
  loss: number;
  module_losses: number[];
  val_loss: number | null;
  best_val: number | null;
  best_val_step: number | null;
  lr: number;
  sgr_recon: number[];
  tok_s: number;
  elapsed_s: number;
  spiking: SpikingMetrics | null;
  memory: MemoryMetrics;
  loss_history: number[];
  val_history: number[];
  generation_sample: GenerationSample | null;
  backend: string;
  dataset: string;
  device: string;
  model_size_mb: number | null;
}

interface TrainingStore {
  metrics: TrainingMetrics | null;
  connected: boolean;
  _ws: WebSocket | null;
  _retryTimer: ReturnType<typeof setTimeout> | null;
  _retryCount: number;
  connect: () => void;
  disconnect: () => void;
}

// ── Constants ──────────────────────────────────────────────────────

const WS_URL =
  (import.meta.env.VITE_INFERENCE_URL ?? "http://localhost:8420").replace(
    /^http/,
    "ws",
  ) + "/ws/training";

const MAX_RETRY_DELAY = 10_000;

// ── Store ──────────────────────────────────────────────────────────

export const useTrainingStore = create<TrainingStore>((set, get) => ({
  metrics: null,
  connected: false,
  _ws: null,
  _retryTimer: null,
  _retryCount: 0,

  connect: () => {
    const state = get();
    if (state._ws) return; // already connected

    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      set({ connected: true, _retryCount: 0 });
    };

    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data) as TrainingMetrics;
        set({ metrics: data });
      } catch {
        // malformed JSON — ignore
      }
    };

    ws.onclose = () => {
      set({ connected: false, _ws: null });
      // exponential backoff reconnect
      const count = get()._retryCount;
      const delay = Math.min(1000 * 2 ** count, MAX_RETRY_DELAY);
      const timer = setTimeout(() => {
        set({ _retryCount: count + 1, _retryTimer: null });
        get().connect();
      }, delay);
      set({ _retryTimer: timer });
    };

    ws.onerror = () => {
      ws.close();
    };

    set({ _ws: ws });
  },

  disconnect: () => {
    const state = get();
    if (state._retryTimer) clearTimeout(state._retryTimer);
    if (state._ws) state._ws.close();
    set({
      _ws: null,
      connected: false,
      _retryTimer: null,
      _retryCount: 0,
    });
  },
}));
