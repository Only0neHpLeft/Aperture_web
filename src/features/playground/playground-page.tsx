import { useCallback, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { useUser, SignInButton, ClerkProvider } from "@clerk/clerk-react";
import { dark } from "@clerk/themes";
import { ArrowLeft, Lock, LogIn } from "lucide-react";
import { usePlayground } from "@/features/playground/lib/store";
import type { Message, ToolCall } from "@/features/playground/lib/types";
import { generate } from "@/features/playground/lib/inference-client";
import { Sidebar } from "@/features/playground/components/sidebar";
import { ChatMessages } from "@/features/playground/components/chat-messages";
import { ChatInput } from "@/features/playground/components/chat-input";

// ─── Clerk scoped to playground only ───────────────────────────────────────────
// All Clerk imports live in this lazy chunk — zero Clerk JS on landing/about/etc.

export function PlaygroundPage() {
  const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

  return (
    <ClerkProvider publishableKey={clerkKey} appearance={{ baseTheme: dark }}>
      <PlaygroundGate />
    </ClerkProvider>
  );
}

// ─── Auth gate ─────────────────────────────────────────────────────────────────

function PlaygroundGate() {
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
      <div className="flex h-screen flex-col items-center justify-center px-6 bg-background">
        <div className="text-center animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-foreground/[0.06] bg-foreground/[0.02] px-4 py-1.5">
            <Lock className="h-3.5 w-3.5 text-foreground/30" />
            <span className="text-xs font-medium text-foreground/30">Authentication required</span>
          </div>
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground">
            Playground
          </h1>
          <p className="mx-auto mb-8 max-w-md text-lg text-foreground/30">
            Interactive access to every model in the Aperture family.
            Sign in to start a conversation.
          </p>
          <div className="flex flex-col items-center gap-4">
            <SignInButton mode="modal">
              <button className="inline-flex items-center gap-2 rounded-full bg-foreground px-8 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90">
                Sign In
                <LogIn className="h-4 w-4" />
              </button>
            </SignInButton>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-foreground/25 transition-colors hover:text-foreground/50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Aperture
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <PlaygroundShell />;
}

// ─── Shell ─────────────────────────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function PlaygroundShell() {
  const store = usePlayground();
  const abortRef = useRef<AbortController | null>(null);

  const activeConvo = store.conversations.find(
    (c) => c.id === store.activeConversationId,
  );

  const handleSend = useCallback(
    async (text: string) => {
      let convoId = store.activeConversationId;

      if (!convoId) {
        convoId = store.createConversation();
      }

      const userMsg: Message = {
        id: uid(),
        role: "user",
        content: text,
        timestamp: Date.now(),
      };
      store.addMessage(convoId, userMsg);

      const modelMsgId = uid();
      const modelMsg: Message = {
        id: modelMsgId,
        role: "model",
        model: store.settings.model,
        content: "",
        toolCalls: [],
        timestamp: Date.now(),
      };
      store.addMessage(convoId, modelMsg);

      store.setGenerating(true);

      const controller = new AbortController();
      abortRef.current = controller;

      const finalConvoId = convoId;

      await generate(
        {
          model: store.settings.model,
          prompt: text,
          numSteps: store.settings.diffusionSteps,
          reasoningDepth: store.settings.reasoningDepth,
          toolsEnabled: store.settings.toolsEnabled,
        },
        {
          signal: controller.signal,
          onGenerationProgress: (step, total) => {
            store.setGenerating(true, step, total);
          },
          onToolCallStart: (toolCall: ToolCall) => {
            store.addToolCall(finalConvoId, modelMsgId, toolCall);
          },
          onToolCallDone: (toolCallId: string, output: string, duration: number) => {
            store.updateToolCall(finalConvoId, modelMsgId, toolCallId, {
              output,
              status: "done" as const,
              duration,
            });
          },
          onThinking: (thinkText: string) => {
            store.updateMessage(finalConvoId, modelMsgId, { thinking: thinkText });
          },
          onContent: (content: string) => {
            store.updateMessage(finalConvoId, modelMsgId, { content });
          },
          onTokens: (count: number) => {
            store.updateMessage(finalConvoId, modelMsgId, { tokens: count });
          },
          onImages: (urls: string[]) => {
            store.updateMessage(finalConvoId, modelMsgId, { images: urls });
          },
          onDone: () => {
            store.updateMessage(finalConvoId, modelMsgId, { timestamp: Date.now() });
            store.setGenerating(false);
            abortRef.current = null;
          },
        },
      );
    },
    [store],
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    store.setGenerating(false);
    abortRef.current = null;
  }, [store]);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        collapsed={store.sidebarCollapsed}
        onToggleCollapse={store.toggleSidebar}
        mobileOpen={store.mobileOpen}
        onMobileToggle={store.toggleMobile}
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
          generating={store.generating}
          generationStep={store.generationStep}
          generationTotal={store.generationTotal}
        />
        <div className="mx-auto w-full max-w-2xl px-4 pb-4">
          <ChatInput
            onSend={handleSend}
            onStop={handleStop}
          />
        </div>
      </div>
    </div>
  );
}
