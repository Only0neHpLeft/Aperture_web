import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

const STORAGE_KEY = "aperture-cookie-consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  function handleAccept() {
    localStorage.setItem(STORAGE_KEY, "accepted");
    setVisible(false);
  }

  function handleDecline() {
    localStorage.setItem(STORAGE_KEY, "declined");
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed right-4 bottom-4 z-50 w-80 rounded-2xl border border-foreground/[0.08] bg-background/80 p-5 shadow-2xl backdrop-blur-xl"
          initial={{ opacity: 0, x: 100, filter: "blur(4px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: 60, filter: "blur(4px)" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="mb-1 text-sm font-semibold text-foreground">
            Cookies
          </p>
          <p className="mb-4 text-xs leading-relaxed text-foreground/40">
            We use cookies to improve your experience and analyze site usage.{" "}
            <a href="/cookies" className="underline text-foreground/50 hover:text-foreground/70 transition-colors">
              Learn more
            </a>
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleAccept}
              className="flex-1 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-all hover:bg-foreground/90"
            >
              Accept
            </button>
            <button
              onClick={handleDecline}
              className="flex-1 rounded-full border border-foreground/[0.08] px-4 py-2 text-xs font-medium text-foreground/50 transition-all hover:border-foreground/15 hover:text-foreground/70"
            >
              Decline
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
