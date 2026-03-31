import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/$")({
  component: NotFound,
});

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="mb-4 font-mono text-sm text-foreground/30">404</p>
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground">
          Nothing here
        </h1>
        <p className="mb-8 text-lg text-foreground/30">
          This path doesn't lead anywhere.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-foreground/10 px-6 py-3 text-sm text-foreground/60 transition-all hover:border-foreground/20 hover:bg-foreground/[0.03] hover:text-foreground/80"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Aperture
        </Link>
      </motion.div>
    </div>
  );
}
