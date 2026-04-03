import { useRef, useState, useCallback } from "react";
import { motion } from "motion/react";
import { cn } from "@/shared/lib/utils";

interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
}

export function GlowCard({ children, className }: GlowCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const rafRef = useRef<number | null>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    // Throttle to one update per animation frame
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    });
  }, []);

  return (
    <motion.div
      ref={ref}
      className={cn(
        "group relative h-full overflow-hidden rounded-2xl border border-foreground/[0.06] bg-foreground/[0.015] transition-colors duration-300 hover:border-foreground/[0.12] hover:bg-foreground/[0.03]",
        className,
      )}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => {
        setIsHovering(false);
        if (rafRef.current != null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      {/* Radial glow following cursor */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: isHovering
            ? `radial-gradient(400px circle at ${mousePos.x}px ${mousePos.y}px, var(--glow-color), transparent 60%)`
            : "none",
        }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
