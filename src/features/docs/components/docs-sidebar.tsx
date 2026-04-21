import { BookOpen, ChevronLeft, ChevronRight, PanelLeftClose, X } from "lucide-react";
import { DOCS_SECTIONS } from "@/features/docs/data/docs-content";

interface DocsSidebarProps {
  readonly activePageId: string;
  readonly collapsed: boolean;
  readonly mobileOpen: boolean;
  readonly onSelect: (pageId: string) => void;
  readonly onToggleCollapsed: () => void;
  readonly onCloseMobile: () => void;
}

export function DocsSidebar({
  activePageId,
  collapsed,
  mobileOpen,
  onSelect,
  onToggleCollapsed,
  onCloseMobile,
}: DocsSidebarProps) {
  const handleSelect = (pageId: string) => {
    onSelect(pageId);
    onCloseMobile();
  };

  const widthClass = collapsed ? "lg:w-[64px]" : "lg:w-[260px]";

  return (
    <>
      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col border-r border-foreground/[0.06] bg-background/95 backdrop-blur-xl transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0 lg:bg-transparent lg:backdrop-blur-none ${widthClass} ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-foreground/[0.04] px-4">
          {!collapsed && (
            <div className="flex items-center gap-2 text-foreground/60">
              <BookOpen className="h-4 w-4" />
              <span className="text-sm font-semibold">Docs</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleCollapsed}
              className="hidden rounded-md p-1.5 text-foreground/30 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/70 lg:flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand" : "Collapse"}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-md p-1.5 text-foreground/40 transition-colors hover:bg-foreground/[0.04] hover:text-foreground/70 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {DOCS_SECTIONS.map((section) => (
            <div key={section.id} className="mb-5 last:mb-0">
              {!collapsed && (
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/30">
                  {section.title}
                </p>
              )}
              <ul className="flex flex-col gap-0.5">
                {section.pages.map((page) => {
                  const Icon = page.icon;
                  const active = activePageId === page.id;
                  return (
                    <li key={page.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(page.id)}
                        title={collapsed ? page.title : undefined}
                        aria-current={active ? "page" : undefined}
                        className={`group flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                          active
                            ? "bg-foreground/[0.06] text-foreground"
                            : "text-foreground/50 hover:bg-foreground/[0.03] hover:text-foreground/80"
                        } ${collapsed ? "justify-center" : ""}`}
                      >
                        {Icon && <Icon className={`h-4 w-4 shrink-0 ${active ? "text-foreground/80" : "text-foreground/40 group-hover:text-foreground/60"}`} />}
                        {!collapsed && <span className="truncate">{page.title}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      {/* Collapsed-edge toggle (desktop only) */}
      {collapsed && (
        <button
          type="button"
          onClick={onToggleCollapsed}
          className="sticky top-1/2 z-20 -ml-3 hidden h-10 w-6 -translate-y-1/2 items-center justify-center rounded-r-md border-y border-r border-foreground/[0.06] bg-background/80 text-foreground/40 transition-colors hover:text-foreground/70 lg:flex"
          aria-label="Expand sidebar"
        >
          <ChevronRight className="h-3 w-3" />
        </button>
      )}
    </>
  );
}

interface MobileDocsTriggerProps {
  readonly onOpen: () => void;
  readonly pageTitle: string;
}

export function MobileDocsTrigger({ onOpen, pageTitle }: MobileDocsTriggerProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex items-center gap-2 rounded-md border border-foreground/[0.06] bg-foreground/[0.02] px-3 py-1.5 text-xs text-foreground/60 transition-colors hover:border-foreground/15 hover:text-foreground lg:hidden"
    >
      <ChevronLeft className="h-3 w-3 rotate-180" />
      <span className="truncate">{pageTitle}</span>
    </button>
  );
}
