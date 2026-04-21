import { useCallback, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Eye, GitFork, AlertTriangle } from "lucide-react";
import { ChatMessages } from "./chat-messages";
import { decodeShare, hydrateMessages, type DecodedShare } from "@/features/playground/lib/share";
import { usePlayground } from "@/features/playground/lib/store";
import type { Message } from "@/features/playground/lib/types";

interface SharedViewProps {
  readonly encoded: string;
}

export function SharedView({ encoded }: SharedViewProps) {
  const store = usePlayground();

  const decoded = useMemo<DecodedShare | null>(() => decodeShare(encoded), [encoded]);
  const messages = useMemo<readonly Message[]>(
    () => (decoded ? hydrateMessages(decoded) : []),
    [decoded],
  );

  const handleFork = useCallback(() => {
    if (!decoded) return;
    const convoId = store.createConversation();
    store.setModel(decoded.model);
    for (const m of messages) {
      store.addMessage(convoId, { ...m, id: `${m.id}-fork-${Date.now()}` });
    }
    // Strip the share param so the fork becomes the active conversation.
    window.history.replaceState(null, "", window.location.pathname);
    window.location.reload();
  }, [decoded, messages, store]);

  if (!decoded) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
        <div className="flex max-w-md flex-col items-center text-center">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/20 bg-rose-400/5">
            <AlertTriangle className="h-5 w-5 text-rose-400/70" />
          </div>
          <h1 className="mb-2 text-2xl font-semibold text-foreground">Link is broken</h1>
          <p className="mb-8 text-sm text-foreground/40">
            This shared conversation is malformed or from an older version that can't be read.
          </p>
          <Link
            to="/playground"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90"
          >
            Open the playground
            <GitFork className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Banner */}
      <div className="sticky top-0 z-10 border-b border-foreground/[0.06] bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Eye className="h-4 w-4 shrink-0 text-foreground/40" />
            <span className="truncate text-sm text-foreground/60">
              Shared conversation — read-only
            </span>
            <span className="shrink-0 rounded-full border border-foreground/[0.06] bg-foreground/[0.03] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-foreground/40">
              {decoded.model}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-foreground/10 px-3 py-1.5 text-xs text-foreground/50 transition-colors hover:border-foreground/20 hover:text-foreground"
            >
              <ArrowLeft className="h-3 w-3" />
              Home
            </Link>
            <button
              type="button"
              onClick={handleFork}
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-all hover:bg-foreground/90"
            >
              <GitFork className="h-3 w-3" />
              Fork to edit
            </button>
          </div>
        </div>
      </div>

      {/* Messages — reuse the live chat renderer with generating=false */}
      <div className="relative flex-1">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, var(--playground-dot) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <ChatMessages
          messages={messages}
          generating={false}
          generationStep={0}
          generationTotal={0}
        />
      </div>
    </div>
  );
}
