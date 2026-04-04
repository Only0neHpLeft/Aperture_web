import { useState, useRef, useEffect, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus, ArrowLeft, Trash2, Sun, Moon, Sparkles,
  Search, Aperture, MessageSquare, Settings,
  PanelLeftClose, PanelLeft, LogOut, UserCog,
  Cpu, Eye, Download, Trash, Check,
  Hash, Keyboard, ChevronDown,
} from "lucide-react";
import { useUser, useClerk } from "@clerk/clerk-react";
import { usePlayground } from "@/features/playground/lib/store";
import { useTheme } from "@/shared/lib/theme";
import type { Conversation, ModelId } from "@/features/playground/lib/types";

// ─── Constants ─────────────────────────────────────────────────────────────────

const MODEL_ICONS: Record<ModelId, React.ComponentType<{ className?: string }>> = {
  aperture: Aperture,
  meridian: Cpu,
  dantian: Eye,
};

const MODEL_COLORS: Record<ModelId, string> = {
  aperture: "text-foreground/50",
  meridian: "text-cyan-400/50",
  dantian: "text-purple-400/50",
};

const KEYBOARD_SHORTCUTS: readonly { keys: string; action: string }[] = [
  { keys: "Enter", action: "Send message" },
  { keys: "Shift + Enter", action: "New line" },
  { keys: "Esc", action: "Stop generation" },
];

// ─── Props ─────────────────────────────────────────────────────────────────────

interface SidebarProps {
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly mobileOpen: boolean;
  readonly onMobileToggle: () => void;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function groupByDate(conversations: readonly Conversation[]) {
  const now = Date.now();
  const day = 86400000;
  const today: Conversation[] = [];
  const yesterday: Conversation[] = [];
  const older: Conversation[] = [];

  for (const c of conversations) {
    const age = now - c.updatedAt;
    if (age < day) today.push(c);
    else if (age < day * 2) yesterday.push(c);
    else older.push(c);
  }
  return { today, yesterday, older };
}

function exportConversationMarkdown(conversation: Conversation): void {
  const lines: string[] = [`# ${conversation.title}\n`];
  for (const msg of conversation.messages) {
    const role = msg.role === "user" ? "You" : (msg.model ?? "Model");
    lines.push(`**${role}:** ${msg.content}\n`);
  }
  const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${conversation.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Conversation Item ─────────────────────────────────────────────────────────

function ConversationItem({
  conversation, isActive, onSelect, onDelete, onExport,
}: {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: (conversation: Conversation) => void;
}) {
  const ModelIcon = MODEL_ICONS[conversation.model];
  const modelColor = MODEL_COLORS[conversation.model];
  const messageCount = conversation.messages.length;

  return (
    <div
      className={`group relative flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-colors ${
        isActive ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.03]"
      }`}
      onClick={() => onSelect(conversation.id)}
    >
      <ModelIcon className={`h-3 w-3 shrink-0 ${modelColor}`} />
      <div className="min-w-0 flex-1">
        <span className="block truncate text-xs text-foreground/50">
          {conversation.title}
        </span>
        {messageCount > 0 && (
          <span className="text-[10px] text-foreground/20">
            {messageCount} msg{messageCount !== 1 ? "s" : ""}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onExport(conversation); }}
          className="rounded p-0.5 text-foreground/15 hover:text-foreground/40"
          aria-label="Export conversation"
        >
          <Download className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onDelete(conversation.id); }}
          className="rounded p-0.5 text-foreground/15 hover:text-red-400/60"
          aria-label="Delete conversation"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

// ─── Conversation Group ────────────────────────────────────────────────────────

function ConversationGroup({
  label, items, activeId, onSelect, onDelete, onExport,
}: {
  label: string;
  items: readonly Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: (conversation: Conversation) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="mb-3">
      <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-foreground/20">
        {label}
      </p>
      <div className="space-y-0.5">
        {items.map((c) => (
          <ConversationItem
            key={c.id}
            conversation={c}
            isActive={c.id === activeId}
            onSelect={onSelect}
            onDelete={onDelete}
            onExport={onExport}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Session Stats ─────────────────────────────────────────────────────────────

function SessionStats({ conversations }: { conversations: readonly Conversation[] }) {
  const stats = useMemo(() => {
    let totalMessages = 0;
    let totalTokens = 0;
    for (const c of conversations) {
      totalMessages += c.messages.length;
      for (const m of c.messages) {
        totalTokens += m.tokens ?? 0;
      }
    }
    return { totalMessages, totalTokens, totalConversations: conversations.length };
  }, [conversations]);

  if (stats.totalConversations === 0) return null;

  return (
    <div className="mx-3 flex items-center justify-between rounded-lg bg-foreground/[0.03] px-3 py-2">
      <div className="flex items-center gap-1.5">
        <Hash className="h-3 w-3 text-foreground/15" />
        <span className="text-[10px] text-foreground/25">
          {stats.totalConversations} chat{stats.totalConversations !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <MessageSquare className="h-3 w-3 text-foreground/15" />
        <span className="text-[10px] text-foreground/25">
          {stats.totalMessages} msg{stats.totalMessages !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}

// ─── Quick Actions ─────────────────────────────────────────────────────────────

function QuickActions({
  hasConversations,
  onClearAll,
}: {
  hasConversations: boolean;
  onClearAll: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!hasConversations) return null;

  function handleClearAll() {
    if (confirming) {
      onClearAll();
      setConfirming(false);
    } else {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
    }
  }

  return (
    <div className="flex items-center gap-1 px-3 pb-1">
      <button
        type="button"
        onClick={handleClearAll}
        className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] transition-colors ${
          confirming
            ? "bg-red-400/10 text-red-400/70"
            : "text-foreground/25 hover:bg-foreground/[0.04] hover:text-foreground/40"
        }`}
      >
        {confirming ? <Check className="h-3 w-3" /> : <Trash className="h-3 w-3" />}
        {confirming ? "Confirm clear" : "Clear all"}
      </button>
    </div>
  );
}

// ─── Keyboard Shortcuts ────────────────────────────────────────────────────────

function KeyboardShortcuts() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-foreground/25 transition-colors hover:text-foreground/40"
      >
        <Keyboard className="h-3 w-3" />
        <span className="text-[11px]">Shortcuts</span>
        <ChevronDown
          className={`ml-auto h-3 w-3 transition-transform ${expanded ? "" : "-rotate-90"}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="overflow-hidden"
          >
            <div className="space-y-1 px-3 pb-2 pt-1">
              {KEYBOARD_SHORTCUTS.map((s) => (
                <div key={s.keys} className="flex items-center justify-between">
                  <span className="text-[10px] text-foreground/25">{s.action}</span>
                  <kbd className="rounded bg-foreground/[0.05] px-1.5 py-0.5 font-mono text-[9px] text-foreground/30">
                    {s.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Sidebar Content ───────────────────────────────────────────────────────────

function SidebarContent({
  onClose, onCollapse,
}: {
  onClose?: () => void;
  onCollapse?: () => void;
}) {
  const {
    conversations, activeConversationId,
    createConversation, setActiveConversation, deleteConversation,
  } = usePlayground();
  const { theme, toggleTheme } = useTheme();
  const { user } = useUser();
  const [searchQuery, setSearchQuery] = useState("");

  const groups = groupByDate(conversations);
  const q = searchQuery.toLowerCase();
  const filtered = q
    ? {
        today: groups.today.filter((c) => c.title.toLowerCase().includes(q)),
        yesterday: groups.yesterday.filter((c) => c.title.toLowerCase().includes(q)),
        older: groups.older.filter((c) => c.title.toLowerCase().includes(q)),
      }
    : groups;

  const totalFiltered = filtered.today.length + filtered.yesterday.length + filtered.older.length;

  function handleNewChat() {
    createConversation();
    onClose?.();
  }

  function handleSelect(id: string) {
    setActiveConversation(id);
    onClose?.();
  }

  function handleClearAll() {
    for (const c of conversations) {
      deleteConversation(c.id);
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-foreground/[0.04] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Aperture className="h-4 w-4 text-foreground/30" />
          <span className="text-sm font-semibold text-foreground/60">Aperture</span>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleNewChat}
            className="rounded-lg p-1.5 text-foreground/30 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/60"
            aria-label="New chat"
          >
            <Plus className="h-4 w-4" />
          </button>
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              className="rounded-lg p-1.5 text-foreground/20 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/50"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="mx-3 border-t border-foreground/[0.04]" />

      {/* Search */}
      {conversations.length > 2 && (
        <div className="px-3 pt-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-foreground/15" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-lg border border-foreground/[0.04] bg-foreground/[0.02] py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-foreground/25 focus:border-foreground/[0.08] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Quick Actions */}
      {conversations.length > 0 && (
        <div className="pt-2">
          <QuickActions
            hasConversations={conversations.length > 0}
            onClearAll={handleClearAll}
          />
        </div>
      )}

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <MessageSquare className="mb-2 h-6 w-6 text-foreground/10" />
            <p className="text-xs text-foreground/20">No conversations</p>
            <p className="mt-1 text-[10px] text-foreground/15">
              Pick a model above to start
            </p>
          </div>
        ) : totalFiltered === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-foreground/25">No matches</p>
        ) : (
          <>
            <ConversationGroup label="Today" items={filtered.today} activeId={activeConversationId} onSelect={handleSelect} onDelete={deleteConversation} onExport={exportConversationMarkdown} />
            <ConversationGroup label="Yesterday" items={filtered.yesterday} activeId={activeConversationId} onSelect={handleSelect} onDelete={deleteConversation} onExport={exportConversationMarkdown} />
            <ConversationGroup label="Older" items={filtered.older} activeId={activeConversationId} onSelect={handleSelect} onDelete={deleteConversation} onExport={exportConversationMarkdown} />
          </>
        )}
      </div>

      {/* Session Stats */}
      <SessionStats conversations={conversations} />

      {/* Footer */}
      <div className="border-t border-foreground/[0.04] px-3 py-2.5 space-y-2">
        {/* Keyboard shortcuts */}
        <KeyboardShortcuts />

        {/* Back + theme */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-foreground/25 transition-colors hover:text-foreground/50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to site
          </Link>
          <button
            onClick={toggleTheme}
            className="rounded-lg p-1.5 text-foreground/25 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/50"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : theme === "cinnabar" ? <Sparkles className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* User profile */}
        {user && <UserProfile user={user} />}
      </div>
    </div>
  );
}

// ─── User Profile ──────────────────────────────────────────────────────────────

function UserProfile({ user: u }: { user: ReturnType<typeof useUser>["user"] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { signOut, openUserProfile } = useClerk();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (!u) return null;

  return (
    <div ref={menuRef} className="relative">
      <div className="flex items-center gap-2.5 rounded-lg px-1 py-1">
        <img src={u.imageUrl} alt="" className="h-7 w-7 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-foreground/60">
            {u.fullName ?? u.username ?? "User"}
          </p>
          <p className="truncate text-[10px] text-foreground/25">
            {u.primaryEmailAddress?.emailAddress ?? ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="shrink-0 rounded-lg p-1 text-foreground/20 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/40"
          aria-label="Settings"
        >
          <Settings className="h-3.5 w-3.5" />
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            className="absolute bottom-full left-0 right-0 mb-1 overflow-hidden rounded-lg border border-foreground/[0.06] bg-background shadow-xl"
          >
            <button
              type="button"
              onClick={() => { openUserProfile(); setMenuOpen(false); }}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-foreground/50 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/70"
            >
              <UserCog className="h-3.5 w-3.5" />
              Manage account
            </button>
            <button
              type="button"
              onClick={() => { signOut({ redirectUrl: "/" }); setMenuOpen(false); }}
              className="flex w-full items-center gap-2.5 border-t border-foreground/[0.04] px-3 py-2 text-left text-xs text-red-400/70 transition-colors hover:bg-foreground/[0.04] hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Collapsed Sidebar ─────────────────────────────────────────────────────────

function CollapsedSidebar({ onExpand }: { onExpand: () => void }) {
  const { createConversation } = usePlayground();

  return (
    <div className="hidden h-full w-12 shrink-0 flex-col items-center border-r border-foreground/[0.04] bg-foreground/[0.01] py-3 gap-1 md:flex">
      <button
        type="button"
        onClick={onExpand}
        className="rounded-lg p-2 text-foreground/30 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/60"
        aria-label="Expand sidebar"
      >
        <PanelLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => createConversation()}
        className="rounded-lg p-2 text-foreground/25 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/50"
        aria-label="New chat"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

// ─── Main Sidebar ──────────────────────────────────────────────────────────────

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onMobileToggle }: SidebarProps) {
  return (
    <>
      {/* Mobile toggle */}
      <button
        type="button"
        onClick={onMobileToggle}
        className="fixed left-3 top-3 z-50 rounded-lg border border-foreground/[0.06] bg-background/80 p-2 text-foreground/40 backdrop-blur-sm transition-colors hover:text-foreground/70 md:hidden"
        aria-label={mobileOpen ? "Close sidebar" : "Open sidebar"}
      >
        <PanelLeft className="h-4 w-4" />
      </button>

      {/* Desktop — collapsed */}
      {collapsed && (
        <CollapsedSidebar onExpand={onToggleCollapse} />
      )}

      {/* Desktop — expanded */}
      {!collapsed && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 256, opacity: 1 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="hidden h-full shrink-0 overflow-hidden border-r border-foreground/[0.04] bg-foreground/[0.01] md:block"
        >
          <SidebarContent onCollapse={onToggleCollapse} />
        </motion.aside>
      )}

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm md:hidden"
              onClick={onMobileToggle}
            />
            <motion.aside
              key="drawer"
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r border-foreground/[0.04] bg-background md:hidden"
            >
              <SidebarContent onClose={onMobileToggle} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
