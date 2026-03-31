import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";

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
              ? "border-white/10 bg-black/70 shadow-2xl shadow-black/50 backdrop-blur-xl"
              : "border-white/[0.06] bg-white/[0.02] backdrop-blur-sm"
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            <span className="tracking-tight">Aperture</span>
          </Link>

          <div className="mx-1 h-4 w-px bg-white/10" />

          {navLinks.map((link) =>
            link.href.startsWith("/") && !link.href.startsWith("/#") ? (
              <Link
                key={link.label}
                to={link.href as "/benchmarks"}
                className="rounded-full px-3 py-1.5 text-sm text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </Link>
            ) : (
              <button
                key={link.label}
                onClick={() => handleNavClick(link.href)}
                className="rounded-full px-3 py-1.5 text-sm text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </button>
            ),
          )}

          <div className="mx-1 h-4 w-px bg-white/10" />

          <Link
            to="/benchmarks"
            className="ml-1 flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-black transition-all hover:bg-white/90 hover:shadow-lg hover:shadow-white/10"
          >
            Explore
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </nav>

        {/* Mobile nav trigger */}
        <nav
          className={`flex items-center gap-2 rounded-full border px-2 py-1.5 transition-all duration-500 md:hidden ${
            scrolled
              ? "border-white/10 bg-black/70 shadow-2xl shadow-black/50 backdrop-blur-xl"
              : "border-white/[0.06] bg-white/[0.02] backdrop-blur-sm"
          }`}
        >
          <Link
            to="/"
            className="flex items-center rounded-full px-3 py-1.5 text-sm font-medium text-white"
          >
            Aperture
          </Link>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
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
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-black/95 backdrop-blur-xl md:hidden"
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
                  className="text-2xl font-medium text-white/60 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              ) : (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link.href)}
                  className="text-2xl font-medium text-white/60 transition-colors hover:text-white"
                >
                  {link.label}
                </button>
              ),
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
