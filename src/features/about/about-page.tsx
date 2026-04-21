import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Aperture, ArrowRight } from "lucide-react";
import { BlurFade } from "@/shared/ui/blur-fade";
import { GlowCard } from "@/shared/components/glow-card";
import { milestones } from "@/shared/data/models";
import { RepoStats } from "@/features/about/components/repo-stats";

const principles = [
  {
    title: "Prove at every scale",
    desc: "50M on a MacBook. 1B on a datacenter GPU. 80M for vision. Nothing ships without controlled experiments at every target scale.",
  },
  {
    title: "One architecture, zero forks",
    desc: "Language and vision share the same backbone. Cross-platform. Cross-modality. No code changes between MacBook and H100.",
  },
  {
    title: "Cost as a constraint, not an excuse",
    desc: "~$250 for a 1B model. We don't throw compute at problems. We find the right training method and prove it cheaply before scaling.",
  },
  {
    title: "Research-first",
    desc: "Aperture is active research. Every claim has an experiment. Every experiment has a log. No marketing without metrics.",
  },
] as const;

export function AboutPage() {
  const completed = milestones.filter((m) => m.status === "Complete" || m.status === "Proven").length;
  const total = milestones.length;

  return (
    <div className="px-6 pt-32 pb-20">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <BlurFade delay={0.1}>
          <div className="mb-16 flex items-start gap-4">
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.5 }}
              className="mt-1"
            >
              <Aperture className="h-8 w-8 text-foreground/30" />
            </motion.div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
                About Aperture
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-foreground/35">
                Aperture is a research project building language and vision models
                from a single unified architecture. Not a product. Not a startup.
                A disciplined investigation into what's possible when you optimize
                for efficiency instead of scale.
              </p>
            </div>
          </div>
        </BlurFade>

        {/* Thesis */}
        <BlurFade delay={0.15} inView>
          <GlowCard>
            <div className="p-8 lg:p-10">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-foreground/40">
                Thesis
              </p>
              <h2 className="mb-4 text-2xl font-semibold text-foreground">
                The architecture is the moat
              </h2>
              <p className="text-sm leading-relaxed text-foreground/35">
                Most labs scale parameters and data to brute-force capability.
                Aperture takes the opposite approach: find an architecture efficient
                enough that a single GPU and ~$250 produces a competitive 1B model.
                If the architecture is right, scaling is just a matter of budget.
                If it's wrong, no amount of compute fixes it. We prove the
                architecture first, at every scale we can afford, then scale only
                what works.
              </p>
            </div>
          </GlowCard>
        </BlurFade>

        {/* Principles */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {principles.map((p, i) => (
            <BlurFade key={p.title} delay={0.2 + i * 0.05} inView>
              <GlowCard>
                <div className="flex h-full flex-col p-6">
                  <h3 className="mb-3 text-base font-semibold text-foreground">
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground/35">
                    {p.desc}
                  </p>
                </div>
              </GlowCard>
            </BlurFade>
          ))}
        </div>

        {/* Progress */}
        <BlurFade delay={0.4} inView>
          <GlowCard className="mt-4">
            <div className="p-8 lg:p-10">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-foreground/40">
                Progress
              </p>
              <div className="mb-4 flex items-baseline gap-3">
                <span className="font-mono text-4xl font-bold text-foreground">
                  {completed}/{total}
                </span>
                <span className="text-sm text-foreground/30">milestones complete</span>
              </div>
              <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-foreground/[0.06]">
                <motion.div
                  className="h-full rounded-full bg-foreground/30"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(completed / total) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {milestones.map((m) => {
                  const isDone = m.status === "Complete" || m.status === "Proven";
                  return (
                    <span
                      key={`${m.name}-${m.version}`}
                      className={`rounded-full px-3 py-1 font-mono text-xs ${
                        isDone
                          ? "border border-foreground/10 bg-foreground/[0.05] text-foreground/50"
                          : m.status === "Research"
                            ? "border border-foreground/[0.06] bg-foreground/[0.02] text-foreground/30"
                            : "text-foreground/25"
                      }`}
                    >
                      {m.name} {m.version}
                    </span>
                  );
                })}
              </div>
            </div>
          </GlowCard>
        </BlurFade>

        {/* Live GitHub stats */}
        <BlurFade delay={0.45} inView>
          <div className="mt-4">
            <RepoStats />
          </div>
        </BlurFade>

        {/* CTA */}
        <BlurFade delay={0.5} inView>
          <div className="mt-16 text-center">
            <p className="mb-6 text-sm text-foreground/30">
              See the data behind the claims.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/benchmarks"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:shadow-lg hover:shadow-foreground/10"
              >
                Benchmarks
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/changelog"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/10 px-6 py-3 text-sm text-foreground/60 transition-all hover:border-foreground/20 hover:bg-foreground/[0.03] hover:text-foreground/80"
              >
                Research log
              </Link>
            </div>
          </div>
        </BlurFade>
      </div>
    </div>
  );
}
