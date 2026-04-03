export type ModelId = "aperture" | "meridian" | "dantian";

export interface ToolCall {
  readonly id: string;
  readonly tool: "search" | "code" | "query" | "wiki" | "recurse";
  readonly input: string;
  readonly output?: string;
  readonly status: "running" | "done" | "error";
  readonly duration?: number;
}

export interface Message {
  readonly id: string;
  readonly role: "user" | "model";
  readonly model?: ModelId;
  readonly content: string;
  readonly toolCalls?: readonly ToolCall[];
  readonly thinking?: string;
  readonly images?: readonly string[];
  readonly tokens?: number;
  readonly timestamp: number;
}

export interface Conversation {
  readonly id: string;
  readonly title: string;
  readonly model: ModelId;
  readonly messages: readonly Message[];
  readonly createdAt: number;
  readonly updatedAt: number;
}

export interface PlaygroundSettings {
  readonly model: ModelId;
  readonly reasoningDepth: number;
  readonly toolsEnabled: boolean;
  readonly diffusionSteps: number;
}

export const DEFAULT_SETTINGS: PlaygroundSettings = {
  model: "aperture",
  reasoningDepth: 3,
  toolsEnabled: true,
  diffusionSteps: 50,
};
