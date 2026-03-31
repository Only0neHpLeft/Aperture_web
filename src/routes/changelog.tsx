import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { BlurFade } from "@/components/ui/blur-fade";
import { GlowCard } from "@/components/glow-card";
import { researchLog } from "@/data/research-log";

export const Route = createFileRoute("/changelog")({
  component: Changelog,
});

function Changelog() {
  return (
    <div className="px-6 pt-32 pb-20">
      <div className="mx-auto max-w-4xl">
        <BlurFade delay={0.1}>
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-white/30">
            Every experiment logged
          </p>
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-white">
            Changelog
          </h1>
          <p className="mb-16 text-lg text-white/30">
            Full research log. Eval numbers from real training runs.
            No claims without experiments.
          </p>
        </BlurFade>

        <div className="space-y-6">
          {researchLog.map((track, ti) => {
            const isDone = track.status === "Complete" || track.status === "Proven";
            const isActive = track.status === "Research";
            const isPlanned = track.status === "Planned";

            return (
              <BlurFade key={`${track.name}-${track.version}`} delay={0.1 + ti * 0.05} inView>
                <GlowCard>
                  <div className="p-6 lg:p-8">
                    <div className="mb-2 flex flex-wrap items-center gap-3">
                      <h2 className={`text-xl font-semibold ${isPlanned ? "text-white/25" : "text-white"}`}>
                        {track.name}
                        <span className={`ml-2 font-mono text-sm ${isPlanned ? "text-white/15" : "text-white/30"}`}>
                          {track.version}
                        </span>
                      </h2>
                      <span className={`font-mono text-xs ${isPlanned ? "text-white/10" : "text-white/20"}`}>
                        {track.scale}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                        isDone
                          ? "border border-white/10 bg-white/[0.05] text-white/40"
                          : isActive
                            ? "border border-white/[0.08] bg-white/[0.03] text-white/30"
                            : "text-white/15"
                      }`}>
                        {track.status}
                      </span>
                    </div>

                    <p className={`mb-5 text-xs ${isPlanned ? "text-white/15" : "text-white/25"}`}>
                      {track.purpose}
                    </p>

                    <div className="relative ml-3 border-l border-white/[0.06] pl-6">
                      {track.entries.map((entry, ei) => (
                        <motion.div
                          key={entry.hash}
                          className={`relative pb-4 last:pb-0 ${isPlanned ? "opacity-40" : ""}`}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: isPlanned ? 0.4 : 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.1 + ei * 0.03, duration: 0.3 }}
                        >
                          <div className={`absolute -left-[27px] top-1.5 h-2 w-2 rounded-full ${
                            entry.highlight
                              ? "bg-white/50 shadow-[0_0_6px_rgba(255,255,255,0.3)]"
                              : entry.eval === "running"
                                ? "bg-white/30 animate-pulse"
                                : "bg-white/15"
                          }`} />

                          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <code className={`text-xs ${isPlanned ? "text-white/15" : "text-white/30"}`}>
                              {entry.hash}
                            </code>
                            <span className={`font-mono text-sm font-semibold ${
                              entry.highlight ? "text-white" : entry.eval === "running" ? "text-white/50" : "text-white/60"
                            }`}>
                              {entry.eval}
                            </span>
                            <span className={`text-sm ${isPlanned ? "text-white/15" : "text-white/30"}`}>
                              {entry.note}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </GlowCard>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </div>
  );
}
