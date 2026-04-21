import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  Activity,
  Menu,
  X,
  Sun,
  Moon,
  BarChart3,
  BookOpen,
  ChevronDown,
  Command,
  Crown,
  Cpu,
  Eye,
  Flame,
  Gamepad2,
  Gem,
  HelpCircle,
  Info,
  Map,
  Palette,
  Search,
  Sparkles,
  Mic,
  Image,
  Brain,
  Flower2,
  Droplets,
} from "lucide-react";
import { useTheme, type Theme } from "@/shared/lib/theme";
import { CommandPalette, useCommandPalette } from "./command-palette";

// ── Nav structure ──────────────────────────────────────────────────

interface NavChild {
  label: string;
  href: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeColor?: string;
}

interface NavItem {
  label: string;
  href?: string;
  children?: NavChild[];
}

const navItems: NavItem[] = [
  {
    label: "Products",
    children: [
      { label: "Playground", href: "/playground", desc: "Interactive chat with all Aperture models", icon: Gamepad2, badge: "Try it", badgeColor: "text-emerald-400 bg-emerald-400/10" },
      { label: "Docs", href: "/docs", desc: "API reference, model cards, and guides", icon: BookOpen, badge: "Soon", badgeColor: "text-foreground/40 bg-foreground/[0.06]" },
      { label: "Status", href: "/status", desc: "Model availability and API health", icon: Activity },
    ],
  },
  {
    label: "Models",
    children: [
      { label: "Aperture", href: "/#models", desc: "Diffusion foundation model for text generation", icon: Brain },
      { label: "Meridian", href: "/#models", desc: "Aperture optimized for CPU inference", icon: Cpu, badge: "Beta", badgeColor: "text-amber-400 bg-amber-400/10" },
      { label: "Dantian", href: "/#models", desc: "Face and vision synthesis pipeline", icon: Image },
      { label: "Qi", href: "/#models", desc: "Voice — TTS + ASR pipeline", icon: Mic, badge: "Training", badgeColor: "text-amber-400 bg-amber-400/10" },
    ],
  },
  {
    label: "Tiers",
    children: [
      { label: "Free", href: "/tiers", desc: "Dantian + Qi, limited daily usage", icon: Sparkles },
      { label: "Pro", href: "/tiers", desc: "All models, higher rate limits, priority queue", icon: Crown, badge: "Popular", badgeColor: "text-violet-400 bg-violet-400/10" },
      { label: "Max", href: "/tiers", desc: "Unlimited access, dedicated capacity", icon: Eye },
    ],
  },
  {
    label: "Resources",
    children: [
      { label: "Benchmarks", href: "/benchmarks", desc: "Performance vs. GPT-4, Llama, Stable Diffusion", icon: BarChart3 },
      { label: "Blog", href: "/blog", desc: "Technical writeups and deep-dives", icon: BookOpen, badge: "New", badgeColor: "text-emerald-400 bg-emerald-400/10" },
      { label: "Roadmap", href: "/#roadmap", desc: "Upcoming features and milestones", icon: Map },
      { label: "Changelog", href: "/changelog", desc: "Version history and release notes", icon: BookOpen },
      { label: "About", href: "/about", desc: "The team and mission behind Aperture", icon: Info },
      { label: "FAQ", href: "/faq", desc: "Common questions answered", icon: HelpCircle },
    ],
  },
];

// ── Theme options ─────────────────────────────────────────────────

const themeOptions: readonly { id: Theme; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dark", label: "Dark", icon: Moon },
  { id: "light", label: "Light", icon: Sun },
  { id: "cinnabar", label: "Cinnabar", icon: Flame },
  { id: "jade", label: "Jade", icon: Gem },
  { id: "obsidian", label: "Obsidian", icon: Droplets },
  { id: "amber", label: "Amber", icon: Sun },
  { id: "lotus", label: "Lotus", icon: Flower2 },
];

// ── Navbar ──────────────────────────────────────────────────────────

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const cmdK = useCommandPalette();

  // Scroll detection
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const shouldBeScrolled = window.scrollY > 50;
        setScrolled((prev) => (prev !== shouldBeScrolled ? shouldBeScrolled : prev));
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Body scroll lock when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  // Escape key closes mobile menu
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleNavClick = useCallback(
    (href: string) => {
      setMobileOpen(false);
      setOpenDropdown(null);
      if (href.startsWith("/#")) {
        const id = href.slice(2);
        if (window.location.pathname === "/") {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        } else {
          router.navigate({ to: "/" }).then(() => {
            setTimeout(() => {
              document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
            }, 100);
          });
        }
      }
    },
    [router],
  );

  const openMenu = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenDropdown(label);
  };

  const closeMenu = () => {
    closeTimer.current = setTimeout(() => setOpenDropdown(null), 150);
  };

  // ── Shared dropdown item renderer ────────────────────────────────

  const renderDropdownItem = (child: NavChild, onClose: () => void) => {
    const Icon = child.icon;
    const isAnchor = child.href.startsWith("/#");

    const content = (
      <>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-foreground/[0.04] transition-colors group-hover:bg-foreground/[0.08]">
          <Icon className="h-4 w-4 text-foreground/40" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-foreground/80">{child.label}</p>
            {child.badge && (
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${child.badgeColor}`}>
                {child.badge}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-foreground/30 leading-snug">{child.desc}</p>
        </div>
      </>
    );

    const className = "group flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-foreground/5";

    if (isAnchor) {
      return (
        <button key={child.label} onClick={() => { handleNavClick(child.href); onClose(); }} className={className}>
          {content}
        </button>
      );
    }

    return (
      <Link key={child.label} to={child.href as "/playground"} onClick={onClose} className={className}>
        {content}
      </Link>
    );
  };

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-50 flex justify-center animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]">
        {/* Desktop nav */}
        <nav
          className={`hidden items-center gap-1 rounded-full border px-2 py-1.5 will-change-transform transition-[border-color,background-color,box-shadow] duration-500 md:flex backdrop-blur-xl ${
            scrolled
              ? "border-foreground/10 bg-background/70 shadow-2xl shadow-background/50"
              : "border-foreground/[0.06] bg-foreground/[0.02]"
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/10"
          >
            <span className="tracking-tight">Aperture</span>
          </Link>

          <div className="mx-1 h-4 w-px bg-foreground/10" />

          {navItems.map((item) => (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => openMenu(item.label)}
              onMouseLeave={closeMenu}
            >
              <button className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground">
                {item.label}
                <ChevronDown className={`h-3 w-3 transition-transform ${openDropdown === item.label ? "rotate-180" : ""}`} />
              </button>

              {/* Dropdown */}
              {item.children && openDropdown === item.label && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2">
                  <div className={`animate-[dropdown-in_200ms_cubic-bezier(0.16,1,0.3,1)] rounded-xl border border-foreground/10 bg-background/95 p-2 shadow-2xl backdrop-blur-xl ${
                    item.children.length > 3 ? "w-[36rem] grid grid-cols-2 gap-1" : "w-72"
                  }`}>
                    {item.children.map((child) =>
                      renderDropdownItem(child, () => setOpenDropdown(null))
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="mx-1 h-4 w-px bg-foreground/10" />

          {/* CMD+K search trigger */}
          <button
            onClick={() => cmdK.setOpen(true)}
            className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-foreground/30 transition-colors hover:bg-foreground/10 hover:text-foreground/50"
            aria-label="Search"
          >
            <Search className="h-3.5 w-3.5" />
            <kbd className="hidden items-center gap-0.5 rounded border border-foreground/10 bg-foreground/5 px-1.5 py-0.5 text-[10px] font-medium text-foreground/30 lg:flex">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>

          {/* Theme selector */}
          <div
            className="relative"
            onMouseEnter={() => openMenu("__theme")}
            onMouseLeave={closeMenu}
          >
            {(() => {
              const ActiveIcon = themeOptions.find((t) => t.id === theme)?.icon ?? Palette;
              return (
                <button className="flex items-center gap-1 rounded-full px-2 py-1.5 text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground">
                  <ActiveIcon className="h-3.5 w-3.5" />
                  <ChevronDown className={`h-3 w-3 transition-transform ${openDropdown === "__theme" ? "rotate-180" : ""}`} />
                </button>
              );
            })()}

            {openDropdown === "__theme" && (
              <div className="absolute top-full right-0 pt-2">
                <div className="w-80 grid grid-cols-2 gap-1 animate-[dropdown-in_200ms_cubic-bezier(0.16,1,0.3,1)] rounded-xl border border-foreground/10 bg-background/95 p-2 shadow-2xl backdrop-blur-xl">
                  {themeOptions.map((t) => {
                    const Icon = t.icon;
                    const active = theme === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => { setTheme(t.id); setOpenDropdown(null); }}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                          active ? "bg-foreground/[0.06] text-foreground" : "text-foreground/50 hover:bg-foreground/5 hover:text-foreground/70"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Mobile nav trigger */}
        <nav
          className={`mx-4 flex w-[calc(100%-2rem)] items-center justify-between rounded-full border px-5 py-3 transition-all duration-500 md:hidden ${
            scrolled
              ? "border-foreground/10 bg-background/70 shadow-2xl shadow-background/50 backdrop-blur-xl"
              : "border-foreground/[0.06] bg-foreground/[0.02] backdrop-blur-sm"
          }`}
        >
          <Link
            to="/"
            className="flex items-center rounded-full px-2 py-1 text-base font-medium text-foreground"
          >
            Aperture
          </Link>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-2 text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </header>

      {/* Mobile menu overlay */}
      <div
        className={`fixed inset-0 z-40 flex flex-col overflow-y-auto bg-background/95 backdrop-blur-xl px-10 pt-32 pb-12 md:hidden transition-[opacity,visibility] duration-300 ${
          mobileOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <div className="grid grid-cols-2 gap-x-10 gap-y-14 flex-1">
          {navItems.map((item) => (
            <div key={item.label} className="flex flex-col gap-4">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-foreground/30 mb-1">
                {item.label}
              </span>
              {item.children?.map((child) => {
                const Icon = child.icon;
                const isAnchor = child.href.startsWith("/#");
                const inner = (
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0 text-foreground/25" />
                    <span>{child.label}</span>
                    {child.badge && (
                      <span className={`whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9px] font-semibold leading-none ${child.badgeColor}`}>
                        {child.badge}
                      </span>
                    )}
                  </span>
                );
                return isAnchor ? (
                  <button
                    key={child.label}
                    onClick={() => handleNavClick(child.href)}
                    className="text-left text-lg font-medium text-foreground/60 transition-colors hover:text-foreground"
                  >
                    {inner}
                  </button>
                ) : (
                  <Link
                    key={child.label}
                    to={child.href as "/playground"}
                    onClick={() => setMobileOpen(false)}
                    className="text-lg font-medium text-foreground/60 transition-colors hover:text-foreground"
                  >
                    {inner}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom actions */}
        <div className="mt-auto flex flex-col gap-6 border-t border-foreground/[0.06] pt-8">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {themeOptions.map((t) => {
              const Icon = t.icon;
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? "bg-foreground/[0.08] text-foreground"
                      : "text-foreground/30 hover:text-foreground/50"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => { setMobileOpen(false); cmdK.setOpen(true); }}
              className="flex items-center gap-1.5 text-sm text-foreground/30 transition-colors hover:text-foreground/50"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Command Palette */}
      <CommandPalette open={cmdK.open} onClose={cmdK.onClose} />
    </>
  );
}
