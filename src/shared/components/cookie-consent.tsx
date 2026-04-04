import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, X } from "lucide-react";

const STORAGE_KEY = "aperture-cookie-consent";

type DismissType = "accepted" | "declined" | null;

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [dismissType, setDismissType] = useState<DismissType>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const timer = setTimeout(() => setVisible(true), 100);
      return () => clearTimeout(timer);
    }
  }, []);

  function handleAccept() {
    setDismissType("accepted");
    localStorage.setItem(STORAGE_KEY, "accepted");
    setTimeout(() => setVisible(false), 600);
  }

  function handleDecline() {
    setDismissType("declined");
    localStorage.setItem(STORAGE_KEY, "declined");
    setTimeout(() => setVisible(false), 600);
  }

  const exitVariants = {
    accepted: { opacity: 0, y: 30, scale: 0.95, filter: "blur(4px)" },
    declined: { opacity: 0, x: 100, filter: "blur(6px)" },
    default: { opacity: 0, x: 60, filter: "blur(4px)" },
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed right-4 bottom-4 z-50 w-80 rounded-2xl border border-foreground/[0.08] bg-background/80 shadow-2xl backdrop-blur-xl"
          initial={{ opacity: 0, x: 100, filter: "blur(4px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={exitVariants[dismissType ?? "default"]}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="p-5">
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
              <motion.button
                onClick={handleAccept}
                disabled={dismissType !== null}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-colors hover:bg-foreground/90 disabled:pointer-events-none"
                whileTap={{ scale: 0.95 }}
                animate={dismissType === "accepted" ? { backgroundColor: "rgb(16 185 129)", scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                {dismissType === "accepted" ? <Check className="h-3.5 w-3.5" /> : null}
                {dismissType === "accepted" ? "Done" : "Accept"}
              </motion.button>
              <motion.button
                onClick={handleDecline}
                disabled={dismissType !== null}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-full border border-foreground/[0.08] px-4 py-2 text-xs font-medium text-foreground/50 transition-colors hover:border-foreground/15 hover:text-foreground/70 disabled:pointer-events-none"
                whileTap={{ scale: 0.95 }}
                animate={dismissType === "declined" ? { opacity: 0.4, scale: [1, 0.97, 0.97] } : {}}
                transition={{ duration: 0.3 }}
              >
                {dismissType === "declined" ? <X className="h-3.5 w-3.5" /> : null}
                {dismissType === "declined" ? "OK" : "Decline"}
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
