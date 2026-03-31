import { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus, ArrowLeft, Trash2, Sun, Moon,
  Search, Aperture, MessageSquare, Settings,
  PanelLeftClose, PanelLeft, LogOut, UserCog,
} from "lucide-react";
import { useUser, useClerk } from "@clerk/clerk-react";
import { usePlayground } from "@/lib/playground-store";
import { useTheme } from "@/lib/theme";
import type { Conversation } from "@/lib/playground-types";

interface SidebarProps {
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly mobileOpen: boolean;
  readonly onMobileToggle: () => void;
}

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

function ConversationItem({
  conversation, isActive, onSelect, onDelete,
}: {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      className={`group relative flex cursor-pointer items-center rounded-lg px-3 py-2 transition-colors ${
        isActive ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.03]"
      }`}
      onClick={() => onSelect(conversation.id)}
    >
      <MessageSquare className="mr-2 h-3.5 w-3.5 shrink-0 text-foreground/15" />
      <span className="min-w-0 flex-1 truncate text-xs text-foreground/50">
        {conversation.title}
      </span>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDelete(conversation.id); }}
        className="ml-1 shrink-0 rounded p-0.5 text-foreground/15 opacity-0 transition-opacity hover:text-foreground/40 group-hover:opacity-100"
        aria-label="Delete conversation"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

function ConversationGroup({
  label, items, activeId, onSelect, onDelete,
}: {
  label: string;
  items: readonly Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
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
          />
        ))}
      </div>
    </div>
  );
}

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

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto px-2 py-2.5">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="mb-2 h-6 w-6 text-foreground/10" />
            <p className="text-xs text-foreground/20">No conversations</p>
            <button
              onClick={handleNewChat}
              className="mt-3 rounded-lg bg-foreground/[0.04] px-3 py-1.5 text-[11px] text-foreground/30 transition-colors hover:bg-foreground/[0.08] hover:text-foreground/50"
            >
              Start a new chat
            </button>
          </div>
        ) : totalFiltered === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-foreground/25">No matches</p>
        ) : (
          <>
            <ConversationGroup label="Today" items={filtered.today} activeId={activeConversationId} onSelect={handleSelect} onDelete={deleteConversation} />
            <ConversationGroup label="Yesterday" items={filtered.yesterday} activeId={activeConversationId} onSelect={handleSelect} onDelete={deleteConversation} />
            <ConversationGroup label="Older" items={filtered.older} activeId={activeConversationId} onSelect={handleSelect} onDelete={deleteConversation} />
          </>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-foreground/[0.04] px-3 py-3 space-y-2.5">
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
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* User profile */}
        {user && <UserProfile user={user} />}
      </div>
    </div>
  );
}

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
