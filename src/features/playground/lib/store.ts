import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Conversation,
  PlaygroundSettings,
  Message,
  ModelId,
  ToolCall,
} from "./types";
import { DEFAULT_SETTINGS } from "./types";

// ─── UID helper ────────────────────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

// ─── State shape ───────────────────────────────────────────────────────────────

interface PlaygroundState {
  // Persisted
  conversations: Conversation[];
  activeConversationId: string | null;
  settings: PlaygroundSettings;

  // Transient (never persisted)
  generating: boolean;
  generationStep: number;
  generationTotal: number;
  sidebarCollapsed: boolean;
  mobileOpen: boolean;
}

interface PlaygroundActions {
  // Conversation
  createConversation: () => string;
  setActiveConversation: (id: string) => void;
  deleteConversation: (id: string) => void;

  // Messages
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (
    conversationId: string,
    messageId: string,
    updates: Partial<Message>,
  ) => void;
  addToolCall: (
    conversationId: string,
    messageId: string,
    toolCall: ToolCall,
  ) => void;
  updateToolCall: (
    conversationId: string,
    messageId: string,
    toolCallId: string,
    updates: Partial<ToolCall>,
  ) => void;

  // Settings
  setModel: (model: ModelId) => void;
  setReasoningDepth: (depth: number) => void;
  setToolsEnabled: (enabled: boolean) => void;
  setDiffusionSteps: (steps: number) => void;

  // Generation state
  setGenerating: (
    generating: boolean,
    step?: number,
    total?: number,
  ) => void;

  // UI
  toggleSidebar: () => void;
  toggleMobile: () => void;
  closeMobile: () => void;
}

export type PlaygroundStore = PlaygroundState & PlaygroundActions;

// ─── Store ─────────────────────────────────────────────────────────────────────

export const usePlayground = create<PlaygroundStore>()(
  persist(
    (set, get) => ({
      // Initial state
      conversations: [],
      activeConversationId: null,
      settings: DEFAULT_SETTINGS,
      generating: false,
      generationStep: 0,
      generationTotal: 0,
      sidebarCollapsed: false,
      mobileOpen: false,

      // ── Conversation actions ──────────────────────────────────────────

      createConversation: () => {
        const id = uid();
        const now = Date.now();
        const conversation: Conversation = {
          id,
          title: "New conversation",
          model: get().settings.model,
          messages: [],
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({
          conversations: [conversation, ...s.conversations],
          activeConversationId: id,
        }));
        return id;
      },

      setActiveConversation: (id) => {
        set({ activeConversationId: id });
      },

      deleteConversation: (id) => {
        set((s) => {
          const remaining = s.conversations.filter((c) => c.id !== id);
          return {
            conversations: remaining,
            activeConversationId:
              s.activeConversationId === id
                ? (remaining[0]?.id ?? null)
                : s.activeConversationId,
          };
        });
      },

      // ── Message actions ───────────────────────────────────────────────

      addMessage: (conversationId, message) => {
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [...c.messages, message],
                  title:
                    c.messages.length === 0 && message.role === "user"
                      ? message.content.slice(0, 40) +
                        (message.content.length > 40 ? "..." : "")
                      : c.title,
                  updatedAt: Date.now(),
                }
              : c,
          ),
        }));
      },

      updateMessage: (conversationId, messageId, updates) => {
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, ...updates } : m,
                  ),
                  updatedAt: Date.now(),
                }
              : c,
          ),
        }));
      },

      addToolCall: (conversationId, messageId, toolCall) => {
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId
                      ? { ...m, toolCalls: [...(m.toolCalls ?? []), toolCall] }
                      : m,
                  ),
                }
              : c,
          ),
        }));
      },

      updateToolCall: (conversationId, messageId, toolCallId, updates) => {
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId
                      ? {
                          ...m,
                          toolCalls: (m.toolCalls ?? []).map((tc) =>
                            tc.id === toolCallId ? { ...tc, ...updates } : tc,
                          ),
                        }
                      : m,
                  ),
                }
              : c,
          ),
        }));
      },

      // ── Settings ──────────────────────────────────────────────────────

      setModel: (model) => {
        set((s) => ({ settings: { ...s.settings, model } }));
      },

      setReasoningDepth: (reasoningDepth) => {
        set((s) => ({ settings: { ...s.settings, reasoningDepth } }));
      },

      setToolsEnabled: (toolsEnabled) => {
        set((s) => ({ settings: { ...s.settings, toolsEnabled } }));
      },

      setDiffusionSteps: (diffusionSteps) => {
        set((s) => ({ settings: { ...s.settings, diffusionSteps } }));
      },

      // ── Generation ────────────────────────────────────────────────────

      setGenerating: (generating, step = 0, total = 0) => {
        set({ generating, generationStep: step, generationTotal: total });
      },

      // ── UI ────────────────────────────────────────────────────────────

      toggleSidebar: () => {
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed }));
      },

      toggleMobile: () => {
        set((s) => ({ mobileOpen: !s.mobileOpen }));
      },

      closeMobile: () => {
        set({ mobileOpen: false });
      },
    }),
    {
      name: "aperture-playground",
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
        settings: state.settings,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...(persisted as object),
        settings: {
          ...DEFAULT_SETTINGS,
          ...((persisted as { settings?: Partial<PlaygroundSettings> }).settings ??
            {}),
        },
        // Never persist transient UI state
        generating: false,
        generationStep: 0,
        generationTotal: 0,
        mobileOpen: false,
      }),
    },
  ),
);
