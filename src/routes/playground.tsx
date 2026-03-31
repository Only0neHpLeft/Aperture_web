import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Aperture } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";

export const Route = createFileRoute("/playground")({
  component: Playground,
});

function Playground() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <BlurFade delay={0.1}>
        <div className="text-center">
          <motion.div
            className="mx-auto mb-6"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <Aperture className="h-10 w-10 text-foreground/20" />
          </motion.div>
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-foreground/30">
            Coming soon
          </p>
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground">
            Playground
          </h1>
          <p className="mx-auto max-w-md text-lg text-foreground/30">
            Interactive model inference. Not ready yet.
            When the model is servable, this becomes the centerpiece.
          </p>
        </div>
      </BlurFade>
    </div>
  );
}
