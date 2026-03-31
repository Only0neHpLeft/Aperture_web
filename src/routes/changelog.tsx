import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, Search } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { GlowCard } from "@/components/glow-card";
import { researchLog } from "@/data/research-log";
import type { ModelTrack } from "@/data/research-log";

export const Route = createFileRoute("/changelog")({
  component: Changelog,
});

type StatusFilter = "All" | ModelTrack["status"];

const STATUS_FILTERS: readonly StatusFilter[] = [
  "All", "Complete", "Proven", "Research", "Planned",
];

function Changelog() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTrack, setExpandedTrack] = useState<string | null>(null);

  const filtered = researchLog.filter((track) => {
    if (statusFilter !== "All" && track.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTrack =
        track.name.toLowerCase().includes(q) ||
        track.version.toLowerCase().includes(q) ||
        track.purpose.toLowerCase().includes(q);
      const matchesEntry = track.entries.some(
        (e) => e.note.toLowerCase().includes(q) || e.hash.toLowerCase().includes(q),
      );
      return matchesTrack || matchesEntry;
    }
    return true;
  });

  function toggleTrack(key: string) {
    setExpandedTrack((prev) => (prev === key ? null : key));
  }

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
          <p className="mb-8 text-lg text-white/30">
            Full research log. Eval numbers from real training runs.
            No claims without experiments.
          </p>
        </BlurFade>

        {/* Filters */}
        <BlurFade delay={0.15}>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Status filter pills */}
            <div className="flex flex-wrap gap-1 rounded-full border border-white/[0.06] bg-white/[0.02] p-1">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    statusFilter === s
                      ? "bg-white/10 text-white"
                      : "text-white/30 hover:text-white/50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/20" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search experiments..."
                className="w-full rounded-full border border-white/[0.06] bg-white/[0.02] py-2 pl-9 pr-4 text-sm text-white placeholder:text-white/20 focus:border-white/10 focus:outline-none"
              />
            </div>
          </div>
        </BlurFade>

        {/* Tracks */}
        <div className="space-y-4">
          {filtered.map((track, ti) => {
            const key = `${track.name}-${track.version}`;
            const isDone = track.status === "Complete" || track.status === "Proven";
            const isActive = track.status === "Research";
            const isPlanned = track.status === "Planned";
            const isExpanded = expandedTrack === key;
            const hasNarrative = Boolean(track.narrative);

            return (
              <BlurFade key={key} delay={0.1 + ti * 0.03} inView>
                <GlowCard>
                  <div className="p-6 lg:p-8">
                    {/* Track header */}
                    <button
                      onClick={() => hasNarrative && toggleTrack(key)}
                      className={`mb-2 flex w-full flex-wrap items-center gap-3 text-left ${
                        hasNarrative ? "cursor-pointer" : "cursor-default"
                      }`}
                    >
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
                      {hasNarrative && (
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                          className="ml-auto"
                        >
                          <ChevronDown className="h-4 w-4 text-white/20" />
                        </motion.div>
                      )}
                    </button>

                    <p className={`mb-5 text-xs ${isPlanned ? "text-white/15" : "text-white/25"}`}>
                      {track.purpose}
                    </p>

                    {/* Expandable narrative */}
                    <AnimatePresence>
                      {isExpanded && track.narrative && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="mb-6 rounded-xl border border-white/[0.04] bg-white/[0.015] p-5">
                            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-white/30">
                              Research notes
                            </p>
                            <p className="text-sm leading-relaxed text-white/40">
                              {track.narrative}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Timeline entries */}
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

          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-sm text-white/30">No matching tracks.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
