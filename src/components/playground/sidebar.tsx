import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Plus, ArrowLeft, Trash2, Menu, X, Sun, Moon } from "lucide-react";
import { UserButton } from "@clerk/clerk-react";
import { usePlayground } from "@/lib/playground-store";
import { useTheme } from "@/lib/theme";
import type { Conversation } from "@/lib/playground-types";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      className="rounded-lg p-1.5 text-foreground/30 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/60"
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
    </button>
  );
}

interface SidebarProps {
  readonly mobileOpen: boolean;
  readonly onMobileToggle: () => void;
}

interface DateGroups {
  readonly today: readonly Conversation[];
  readonly yesterday: readonly Conversation[];
  readonly older: readonly Conversation[];
}

function groupByDate(conversations: readonly Conversation[]): DateGroups {
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;

  const today: Conversation[] = [];
  const yesterday: Conversation[] = [];
  const older: Conversation[] = [];

  for (const convo of conversations) {
    const age = now - convo.updatedAt;
    if (age < oneDayMs) {
      today.push(convo);
    } else if (age < oneDayMs * 2) {
      yesterday.push(convo);
    } else {
      older.push(convo);
    }
  }

  return { today, yesterday, older };
}

interface ConversationItemProps {
  readonly conversation: Conversation;
  readonly isActive: boolean;
  readonly onSelect: (id: string) => void;
  readonly onDelete: (id: string) => void;
}

function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
}: ConversationItemProps) {
  return (
    <div
      className={`group relative flex cursor-pointer items-center rounded-md px-3 py-2 transition-colors ${
        isActive ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.04]"
      }`}
      onClick={() => onSelect(conversation.id)}
    >
      <span className="min-w-0 flex-1 truncate text-sm text-foreground/60">
        {conversation.title}
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(conversation.id);
        }}
        className="ml-1 shrink-0 rounded p-0.5 text-foreground/20 opacity-0 transition-opacity hover:text-foreground/50 group-hover:opacity-100"
        aria-label="Delete conversation"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

interface ConversationGroupProps {
  readonly label: string;
  readonly items: readonly Conversation[];
  readonly activeConversationId: string | null;
  readonly onSelect: (id: string) => void;
  readonly onDelete: (id: string) => void;
}

function ConversationGroup({
  label,
  items,
  activeConversationId,
  onSelect,
  onDelete,
}: ConversationGroupProps) {
  if (items.length === 0) return null;

  return (
    <div className="mb-4">
      <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-foreground/25">
        {label}
      </p>
      <div className="space-y-0.5">
        {items.map((convo) => (
          <ConversationItem
            key={convo.id}
            conversation={convo}
            isActive={convo.id === activeConversationId}
            onSelect={onSelect}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}

interface SidebarContentProps {
  readonly onClose?: () => void;
}

function SidebarContent({ onClose }: SidebarContentProps) {
  const {
    conversations,
    activeConversationId,
    createConversation,
    setActiveConversation,
    deleteConversation,
  } = usePlayground();

  const groups = groupByDate(conversations);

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
      <div className="flex items-center justify-between border-b border-foreground/[0.06] px-4 py-3">
        <span className="text-sm font-semibold text-foreground/70">
          Aperture
        </span>
        <button
          type="button"
          onClick={handleNewChat}
          className="rounded-md p-1.5 text-foreground/40 transition-colors hover:bg-foreground/[0.06] hover:text-foreground/70"
          aria-label="New chat"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto px-2 py-3">
        {conversations.length === 0 ? (
          <p className="px-3 text-xs text-foreground/20">
            No conversations yet.
          </p>
        ) : (
          <>
            <ConversationGroup
              label="Today"
              items={groups.today}
              activeConversationId={activeConversationId}
              onSelect={handleSelect}
              onDelete={deleteConversation}
            />
            <ConversationGroup
              label="Yesterday"
              items={groups.yesterday}
              activeConversationId={activeConversationId}
              onSelect={handleSelect}
              onDelete={deleteConversation}
            />
            <ConversationGroup
              label="Older"
              items={groups.older}
              activeConversationId={activeConversationId}
              onSelect={handleSelect}
              onDelete={deleteConversation}
            />
          </>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-foreground/[0.06] px-4 py-3 space-y-2">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-foreground/30 transition-colors hover:text-foreground/60"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Aperture
          </Link>
          <ThemeToggle />
        </div>
        <UserButton afterSignOutUrl="/" />
      </div>
    </div>
  );
}

export function Sidebar({ mobileOpen, onMobileToggle }: SidebarProps) {
  return (
    <>
      {/* Mobile toggle button */}
      <button
        type="button"
        onClick={onMobileToggle}
        className="fixed left-3 top-3 z-50 rounded-md border border-foreground/[0.08] bg-background/80 p-2 text-foreground/50 backdrop-blur-sm transition-colors hover:text-foreground/80 md:hidden"
        aria-label={mobileOpen ? "Close sidebar" : "Open sidebar"}
      >
        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-foreground/[0.06] md:flex">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              onClick={onMobileToggle}
            />

            {/* Drawer */}
            <motion.aside
              key="drawer"
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r border-foreground/[0.06] bg-background md:hidden"
            >
              <SidebarContent onClose={onMobileToggle} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
