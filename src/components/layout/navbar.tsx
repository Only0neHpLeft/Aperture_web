import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, X, Sun, Moon, LogIn, LogOut, User } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useAuth } from "react-oidc-context";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

const navLinks = [
  { label: "Models", href: "/#models" },
  { label: "Roadmap", href: "/#roadmap" },
  { label: "Benchmarks", href: "/benchmarks" },
  { label: "Changelog", href: "/changelog" },
  { label: "About", href: "/about" },
  { label: "Playground", href: "/playground" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const auth = useAuth();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  function handleNavClick(href: string) {
    setMobileOpen(false);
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
  }

  return (
    <>
      <motion.header
        className="fixed top-4 left-1/2 z-50 -translate-x-1/2"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Desktop nav */}
        <nav
          className={`hidden items-center gap-1 rounded-full border px-2 py-1.5 transition-all duration-500 md:flex ${
            scrolled
              ? "border-foreground/10 bg-background/70 shadow-2xl shadow-background/50 backdrop-blur-xl"
              : "border-foreground/[0.06] bg-foreground/[0.02] backdrop-blur-sm"
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/10"
          >
            <span className="tracking-tight">Aperture</span>
          </Link>

          <div className="mx-1 h-4 w-px bg-foreground/10" />

          {navLinks.map((link) =>
            link.href.startsWith("/") && !link.href.startsWith("/#") ? (
              <Link
                key={link.label}
                to={link.href as "/benchmarks"}
                className="rounded-full px-3 py-1.5 text-sm text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground"
              >
                {link.label}
              </Link>
            ) : (
              <button
                key={link.label}
                onClick={() => handleNavClick(link.href)}
                className="rounded-full px-3 py-1.5 text-sm text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground"
              >
                {link.label}
              </button>
            ),
          )}

          <div className="mx-1 h-4 w-px bg-foreground/10" />

          <button
            onClick={toggleTheme}
            className="rounded-full p-1.5 text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full p-1.5 text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground"
            aria-label="GitHub"
          >
            <GithubIcon className="h-4 w-4" />
          </a>

          <div className="mx-1 h-4 w-px bg-foreground/10" />

          {auth.isAuthenticated ? (
            <div className="flex items-center gap-1">
              <span className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-foreground/50">
                <User className="h-3.5 w-3.5" />
                {auth.user?.profile.preferred_username ?? auth.user?.profile.name ?? "User"}
              </span>
              <button
                onClick={() => auth.signoutRedirect()}
                className="rounded-full p-1.5 text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => auth.signinRedirect()}
              className="ml-1 flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-sm font-medium text-background transition-all hover:bg-foreground/90 hover:shadow-lg hover:shadow-foreground/10"
            >
              Sign In
              <LogIn className="h-3.5 w-3.5" />
            </button>
          )}
        </nav>

        {/* Mobile nav trigger */}
        <nav
          className={`flex items-center gap-2 rounded-full border px-2 py-1.5 transition-all duration-500 md:hidden ${
            scrolled
              ? "border-foreground/10 bg-background/70 shadow-2xl shadow-background/50 backdrop-blur-xl"
              : "border-foreground/[0.06] bg-foreground/[0.02] backdrop-blur-sm"
          }`}
        >
          <Link
            to="/"
            className="flex items-center rounded-full px-3 py-1.5 text-sm font-medium text-foreground"
          >
            Aperture
          </Link>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-1.5 text-foreground/50 transition-colors hover:bg-foreground/10 hover:text-foreground"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </motion.header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-background/95 backdrop-blur-xl md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {navLinks.map((link) =>
              link.href.startsWith("/") && !link.href.startsWith("/#") ? (
                <Link
                  key={link.label}
                  to={link.href as "/benchmarks"}
                  onClick={() => setMobileOpen(false)}
                  className="text-2xl font-medium text-foreground/60 transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ) : (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link.href)}
                  className="text-2xl font-medium text-foreground/60 transition-colors hover:text-foreground"
                >
                  {link.label}
                </button>
              ),
            )}

            <div className="mt-4 flex flex-col items-center gap-4">
              {auth.isAuthenticated ? (
                <button
                  onClick={() => { setMobileOpen(false); auth.signoutRedirect(); }}
                  className="flex items-center gap-2 text-lg text-foreground/60"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={() => { setMobileOpen(false); auth.signinRedirect(); }}
                  className="flex items-center gap-2 text-lg text-foreground/60"
                >
                  <LogIn className="h-5 w-5" />
                  Sign In
                </button>
              )}
              <div className="flex items-center gap-4">
                <button
                  onClick={toggleTheme}
                  className="flex items-center gap-2 text-lg text-foreground/40"
                >
                  {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                  {theme === "dark" ? "Light mode" : "Dark mode"}
                </button>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground/40 transition-colors hover:text-foreground"
                  aria-label="GitHub"
                >
                  <GithubIcon className="h-5 w-5" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
