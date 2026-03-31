import { createContext, useContext } from "react";
import type { Conversation, PlaygroundSettings, Message, ModelId } from "./playground-types";
import { DEFAULT_SETTINGS } from "./playground-types";

export interface PlaygroundState {
  readonly conversations: readonly Conversation[];
  readonly activeConversationId: string | null;
  readonly settings: PlaygroundSettings;
  readonly generating: boolean;
  readonly generationStep: number;
  readonly generationTotal: number;
}

export interface PlaygroundActions {
  readonly createConversation: () => string;
  readonly setActiveConversation: (id: string) => void;
  readonly deleteConversation: (id: string) => void;
  readonly addMessage: (conversationId: string, message: Message) => void;
  readonly updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void;
  readonly setModel: (model: ModelId) => void;
  readonly setReasoningDepth: (depth: number) => void;
  readonly setToolsEnabled: (enabled: boolean) => void;
  readonly setDiffusionSteps: (steps: number) => void;
  readonly setGenerating: (generating: boolean, step?: number, total?: number) => void;
}

export type PlaygroundContextValue = PlaygroundState & PlaygroundActions;

export const PlaygroundContext = createContext<PlaygroundContextValue | null>(null);

export function usePlayground(): PlaygroundContextValue {
  const ctx = useContext(PlaygroundContext);
  if (!ctx) throw new Error("usePlayground must be used within PlaygroundProvider");
  return ctx;
}

export const INITIAL_STATE: PlaygroundState = {
  conversations: [],
  activeConversationId: null,
  settings: DEFAULT_SETTINGS,
  generating: false,
  generationStep: 0,
  generationTotal: 0,
};
