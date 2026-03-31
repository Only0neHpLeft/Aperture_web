import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { useUser, SignInButton } from "@clerk/clerk-react";
import { LogIn } from "lucide-react";
import { PlaygroundContext, INITIAL_STATE } from "@/lib/playground-store";
import type { PlaygroundState, PlaygroundContextValue } from "@/lib/playground-store";
import type { Message, ToolCall, ModelId, Conversation } from "@/lib/playground-types";
import { generate } from "@/lib/inference-client";
import { Sidebar } from "@/components/playground/sidebar";
import { ChatMessages } from "@/components/playground/chat-messages";
import { ChatInput } from "@/components/playground/chat-input";

export const Route = createFileRoute("/playground")({
  component: PlaygroundPage,
});

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function PlaygroundPage() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-foreground/10 border-t-foreground/40" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background px-6">
        <p className="text-lg font-medium text-foreground/30">Sign in to use the Playground</p>
        <SignInButton mode="modal">
          <button className="flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90">
            Sign In
            <LogIn className="h-4 w-4" />
          </button>
        </SignInButton>
      </div>
    );
  }

  return <PlaygroundProvider />;
}

function PlaygroundProvider() {
  const [state, setState] = useState<PlaygroundState>(INITIAL_STATE);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const createConversation = useCallback((): string => {
    const id = uid();
    const newConvo: Conversation = {
      id,
      title: "New conversation",
      model: state.settings.model,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      conversations: [newConvo, ...prev.conversations],
      activeConversationId: id,
    }));
    return id;
  }, [state.settings.model]);

  const setActiveConversation = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeConversationId: id }));
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setState((prev) => {
      const filtered = prev.conversations.filter((c) => c.id !== id);
      return {
        ...prev,
        conversations: filtered,
        activeConversationId:
          prev.activeConversationId === id
            ? (filtered[0]?.id ?? null)
            : prev.activeConversationId,
      };
    });
  }, []);

  const addMessage = useCallback((conversationId: string, message: Message) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: [...c.messages, message],
              title:
                c.messages.length === 0 && message.role === "user"
                  ? message.content.slice(0, 40) + (message.content.length > 40 ? "..." : "")
                  : c.title,
              updatedAt: Date.now(),
            }
          : c,
      ),
    }));
  }, []);

  const updateMessage = useCallback(
    (conversationId: string, messageId: string, updates: Partial<Message>) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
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
    [],
  );

  const setModel = useCallback((model: ModelId) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, model } }));
  }, []);

  const setReasoningDepth = useCallback((reasoningDepth: number) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, reasoningDepth } }));
  }, []);

  const setToolsEnabled = useCallback((toolsEnabled: boolean) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, toolsEnabled } }));
  }, []);

  const setDiffusionSteps = useCallback((diffusionSteps: number) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, diffusionSteps } }));
  }, []);

  const setGenerating = useCallback((generating: boolean, step = 0, total = 0) => {
    setState((prev) => ({
      ...prev,
      generating,
      generationStep: step,
      generationTotal: total,
    }));
  }, []);

  const contextValue: PlaygroundContextValue = {
    ...state,
    createConversation,
    setActiveConversation,
    deleteConversation,
    addMessage,
    updateMessage,
    setModel,
    setReasoningDepth,
    setToolsEnabled,
    setDiffusionSteps,
    setGenerating,
  };

  const activeConvo = state.conversations.find((c) => c.id === state.activeConversationId);

  const handleSend = useCallback(
    async (text: string) => {
      let convoId = state.activeConversationId;

      if (!convoId) {
        convoId = createConversation();
      }

      const userMsg: Message = {
        id: uid(),
        role: "user",
        content: text,
        timestamp: Date.now(),
      };
      addMessage(convoId, userMsg);

      const modelMsgId = uid();
      const modelMsg: Message = {
        id: modelMsgId,
        role: "model",
        model: state.settings.model,
        content: "",
        toolCalls: [],
        timestamp: Date.now(),
      };
      addMessage(convoId, modelMsg);

      setGenerating(true);

      const finalConvoId = convoId;

      await generate(
        {
          model: state.settings.model,
          prompt: text,
          numSteps: state.settings.diffusionSteps,
          reasoningDepth: state.settings.reasoningDepth,
          toolsEnabled: state.settings.toolsEnabled,
        },
        {
          onGenerationProgress: (step, total) => {
            setGenerating(true, step, total);
          },
          onToolCallStart: (toolCall: ToolCall) => {
            setState((prev) => ({
              ...prev,
              conversations: prev.conversations.map((c) =>
                c.id === finalConvoId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.id === modelMsgId
                          ? { ...m, toolCalls: [...(m.toolCalls ?? []), toolCall] }
                          : m,
                      ),
                    }
                  : c,
              ),
            }));
          },
          onToolCallDone: (toolCallId: string, output: string, duration: number) => {
            setState((prev) => ({
              ...prev,
              conversations: prev.conversations.map((c) =>
                c.id === finalConvoId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.id === modelMsgId
                          ? {
                              ...m,
                              toolCalls: (m.toolCalls ?? []).map((tc) =>
                                tc.id === toolCallId
                                  ? { ...tc, output, status: "done" as const, duration }
                                  : tc,
                              ),
                            }
                          : m,
                      ),
                    }
                  : c,
              ),
            }));
          },
          onThinking: (thinkText: string) => {
            updateMessage(finalConvoId, modelMsgId, { thinking: thinkText });
          },
          onContent: (content: string) => {
            updateMessage(finalConvoId, modelMsgId, { content });
          },
          onTokens: (count: number) => {
            updateMessage(finalConvoId, modelMsgId, { tokens: count });
          },
          onImages: (urls: string[]) => {
            updateMessage(finalConvoId, modelMsgId, { images: urls });
          },
          onDone: () => {
            updateMessage(finalConvoId, modelMsgId, { timestamp: Date.now() });
            setGenerating(false);
          },
        },
      );
    },
    [state.activeConversationId, state.settings, createConversation, addMessage, updateMessage, setGenerating],
  );

  return (
    <PlaygroundContext value={contextValue}>
      <div className="flex h-screen bg-background">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          mobileOpen={mobileOpen}
          onMobileToggle={() => setMobileOpen((v) => !v)}
        />
        <div className="relative flex flex-1 flex-col">
          {/* Dot grid background */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle, var(--playground-dot) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <ChatMessages
            messages={activeConvo?.messages ?? []}
            generating={state.generating}
            generationStep={state.generationStep}
            generationTotal={state.generationTotal}
          />
          <div className="mx-auto w-full max-w-2xl px-4 pb-4">
            <ChatInput onSend={handleSend} />
          </div>
        </div>
      </div>
    </PlaygroundContext>
  );
}
