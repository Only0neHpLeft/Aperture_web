import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  Menu,
  X,
  Sun,
  Moon,
  BarChart3,
  BookOpen,
  ChevronDown,
  Crown,
  Cpu,
  Eye,
  Gamepad2,
  Info,
  Map,
  Sparkles,
  Mic,
  Image,
  Brain,
} from "lucide-react";
import { useTheme } from "@/shared/lib/theme";

// ── Nav structure ──────────────────────────────────────────────────

interface NavItem {
  label: string;
  href?: string;
  children?: {
    label: string;
    href: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const navItems: NavItem[] = [
  {
    label: "Products",
    children: [
      { label: "Playground", href: "/playground", desc: "Chat with Aperture models", icon: Gamepad2 },
    ],
  },
  {
    label: "Models",
    children: [
      { label: "Aperture", href: "/#models", desc: "1B+ text generation (GPU)", icon: Brain },
      { label: "Meridian", href: "/#models", desc: "Aperture on CPU (experimental)", icon: Cpu },
      { label: "Dantian", href: "/#models", desc: "Vision generation", icon: Image },
      { label: "Qi", href: "/#models", desc: "Text-to-speech (~82M)", icon: Mic },
    ],
  },
  {
    label: "Tiers",
    children: [
      { label: "Tier I — Free", href: "/tiers", desc: "Dantian + Qi, limited usage", icon: Sparkles },
      { label: "Tier II — Pro", href: "/tiers", desc: "All models, higher limits", icon: Crown },
      { label: "Tier III — Max", href: "/tiers", desc: "All models, maximum limits", icon: Eye },
    ],
  },
  {
    label: "Resources",
    children: [
      { label: "Benchmarks", href: "/benchmarks", desc: "Performance comparisons", icon: BarChart3 },
      { label: "Roadmap", href: "/#roadmap", desc: "What's coming next", icon: Map },
      { label: "Changelog", href: "/changelog", desc: "Release history", icon: BookOpen },
      { label: "About", href: "/about", desc: "The project", icon: Info },
    ],
  },
];

// ── Navbar ──────────────────────────────────────────────────────────

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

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
                  <div className="w-64 rounded-xl border border-foreground/10 bg-background/95 p-2 shadow-2xl backdrop-blur-xl">
                    {item.children.map((child) => {
                      const Icon = child.icon;
                      const isAnchor = child.href.startsWith("/#");

                      if (isAnchor) {
                        return (
                          <button
                            key={child.label}
                            onClick={() => handleNavClick(child.href)}
                            className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-foreground/5"
                          >
                            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-foreground/30" />
                            <div>
                              <p className="text-sm font-medium text-foreground/80">
                                {child.label}
                              </p>
                              <p className="text-xs text-foreground/30">
                                {child.desc}
                              </p>
                            </div>
                          </button>
                        );
                      }

                      return (
                        <Link
                          key={child.label}
                          to={child.href as "/playground"}
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-foreground/5"
                        >
                          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-foreground/30" />
                          <div>
                            <p className="text-sm font-medium text-foreground/80">
                              {child.label}
                            </p>
                            <p className="text-xs text-foreground/30">
                              {child.desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="mx-1 h-4 w-px bg-foreground/10" />

          <button
            onClick={toggleTheme}
            className="rounded-full p-1.5 text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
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
                const isAnchor = child.href.startsWith("/#");
                return isAnchor ? (
                  <button
                    key={child.label}
                    onClick={() => handleNavClick(child.href)}
                    className="text-left text-lg font-medium text-foreground/60 transition-colors hover:text-foreground"
                  >
                    {child.label}
                  </button>
                ) : (
                  <Link
                    key={child.label}
                    to={child.href as "/playground"}
                    onClick={() => setMobileOpen(false)}
                    className="text-lg font-medium text-foreground/60 transition-colors hover:text-foreground"
                  >
                    {child.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-auto flex justify-center pt-8">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2.5 text-base text-foreground/40"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </div>
    </>
  );
}
