import { useCallback, useEffect, useMemo, useState } from "react";
import { DocsSidebar, MobileDocsTrigger } from "@/features/docs/components/docs-sidebar";
import { DEFAULT_PAGE_ID, findPage } from "@/features/docs/data/docs-content";

const STORAGE_KEY = "aperture-docs-sidebar";

function readHash(): string | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.slice(1);
  return hash || null;
}

function readCollapsedPref(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "collapsed";
  } catch {
    return false;
  }
}

function persistCollapsed(collapsed: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, collapsed ? "collapsed" : "expanded");
  } catch {
    // Ignore storage failures.
  }
}

export function DocsPage() {
  const [activePageId, setActivePageId] = useState<string>(() => {
    const fromHash = readHash();
    return fromHash && findPage(fromHash) ? fromHash : DEFAULT_PAGE_ID;
  });
  const [collapsed, setCollapsed] = useState<boolean>(() => readCollapsedPref());
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    const handler = () => {
      const next = readHash();
      if (next && findPage(next)) setActivePageId(next);
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  useEffect(() => {
    if (window.location.hash.slice(1) === activePageId) return;
    window.history.replaceState(null, "", `#${activePageId}`);
  }, [activePageId]);

  // Scroll the content column to the top on page change.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [activePageId]);

  const handleSelect = useCallback((pageId: string) => {
    setActivePageId(pageId);
  }, []);

  const handleToggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      persistCollapsed(next);
      return next;
    });
  }, []);

  const current = useMemo(() => findPage(activePageId), [activePageId]);

  return (
    <div className="flex min-h-screen bg-background pt-24 lg:pt-0">
      <DocsSidebar
        activePageId={activePageId}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onSelect={handleSelect}
        onToggleCollapsed={handleToggleCollapsed}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="relative flex-1 pt-8 pb-32 lg:pt-32">
        <div className="mx-auto max-w-3xl px-6">
          <div className="mb-8 flex items-center justify-between gap-4">
            <MobileDocsTrigger
              onOpen={() => setMobileOpen(true)}
              pageTitle={current?.section.title ?? "Contents"}
            />
            {current && (
              <p className="hidden text-xs font-medium uppercase tracking-widest text-foreground/30 lg:block">
                {current.section.title}
              </p>
            )}
          </div>

          {current ? (
            <article className="prose prose-invert max-w-none">{current.page.render()}</article>
          ) : (
            <p className="text-foreground/50">Page not found.</p>
          )}
        </div>
      </main>
    </div>
  );
}
