import { createFileRoute } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, Suspense, lazy } from "react";
import { Aperture, Cpu, Eye, ArrowRight, ChevronDown } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { AnimatedCounter } from "@/components/animated-counter";
import { GlowCard } from "@/components/glow-card";

const ParticleFormation = lazy(() =>
  import("@/components/particle-formation").then((m) => ({ default: m.ParticleFormation }))
);
import { milestones, provenResults } from "@/data/models";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.8], [1, 0.95]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section ref={heroRef} className="relative flex min-h-screen flex-col justify-center px-6">
        <motion.div
          className="mx-auto w-full max-w-6xl"
          style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left — Title + Copy */}
            <div className="lg:col-span-7">
              <BlurFade delay={0.1}>
                <p className="mb-6 text-sm font-medium uppercase tracking-widest text-foreground/30">
                  One architecture. Every scale.
                </p>
              </BlurFade>

              <motion.h1
                className="text-5xl font-bold tracking-tighter text-foreground sm:text-7xl lg:text-8xl xl:text-9xl"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              >
                Aperture
              </motion.h1>

              <BlurFade delay={0.5}>
                <p className="mt-6 max-w-md text-lg leading-relaxed text-foreground/35">
                  We trained a 1B-parameter model for $237 on a single GPU.
                  The same code runs on a MacBook. The same architecture
                  generates faces.
                </p>
              </BlurFade>

              <BlurFade delay={0.65}>
                <div className="mt-8 flex gap-4">
                  <a
                    href="#models"
                    className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:shadow-lg hover:shadow-foreground/10"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      View models
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </a>
                  <a
                    href="#comparison"
                    className="flex items-center gap-2 rounded-full border border-foreground/10 px-6 py-3 text-sm text-foreground/60 transition-all hover:border-foreground/20 hover:bg-foreground/[0.03] hover:text-foreground/80"
                  >
                    Why it matters
                  </a>
                </div>
              </BlurFade>
            </div>

            {/* Right — Particle Formation */}
            <div className="hidden lg:col-span-5 lg:block">
              <Suspense fallback={<div className="h-[320px]" />}>
                <ParticleFormation />
              </Suspense>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="h-5 w-5 text-foreground/20" />
          </motion.div>
        </motion.div>
      </section>

      {/* ── Models — Single Source of Truth ───────────────── */}
      <section id="models" className="px-6 py-32">
        <div className="mx-auto max-w-6xl">
          <BlurFade delay={0.1} inView>
            <motion.p
              className="mb-3 text-sm font-medium uppercase tracking-widest text-foreground/30"
              initial={{ x: -20 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              Three models, one architecture
            </motion.p>
            <h2 className="mb-16 text-5xl font-bold tracking-tight text-foreground">
              Models
            </h2>
          </BlurFade>

          {/* Aperture — featured */}
          <BlurFade delay={0.15} inView className="mb-4">
            <GlowCard>
              <div className="relative p-8 lg:p-12">
                <BorderBeam size={250} duration={15} colorFrom="rgba(var(--canvas-r),var(--canvas-g),var(--canvas-b),0.12)" colorTo="rgba(var(--canvas-r),var(--canvas-g),var(--canvas-b),0)" />

                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                  {/* Left — identity */}
                  <div className="flex flex-col justify-between lg:col-span-5">
                    <div>
                      <div className="mb-4 flex items-center gap-3">
                        <motion.div whileHover={{ rotate: 90 }} transition={{ duration: 0.3 }}>
                          <Aperture className="h-6 w-6 text-foreground/40" />
                        </motion.div>
                        <span className="rounded-full border border-foreground/[0.08] bg-foreground/[0.04] px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-foreground/40">
                          Complete
                        </span>
                      </div>
                      <h3 className="text-3xl font-bold text-foreground">Aperture</h3>
                      <p className="mt-1 font-mono text-sm text-foreground/25">1B+ parameters</p>
                    </div>
                    <p className="mt-6 text-sm leading-relaxed text-foreground/35">
                      Language model. Three training phases complete — structure, tool-use,
                      recursive reasoning. $237 total on a single B300. The model learned to
                      combine skills it was never shown together.
                    </p>
                  </div>

                  {/* Right — numbers grid */}
                  <div className="lg:col-span-7">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        { v: "$237", l: "Total cost", big: true },
                        { v: "55K", l: "Tokens/sec", big: false },
                        { v: "4.66", l: "Val loss", big: false },
                        { v: "10h 45m", l: "Wall time", big: false },
                      ].map((s) => (
                        <div
                          key={s.l}
                          className="flex flex-col items-center justify-center rounded-xl border border-foreground/[0.04] bg-foreground/[0.02] p-5"
                        >
                          <p className={`font-mono font-bold text-foreground ${s.big ? "text-2xl" : "text-lg"}`}>
                            {s.v}
                          </p>
                          <p className="mt-1.5 text-[11px] text-foreground/30">{s.l}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-3">
                      {[
                        { v: "1.15B", l: "Unique params" },
                        { v: "2.3B", l: "Effective params" },
                        { v: "$8.57/hr", l: "Compute rate" },
                      ].map((s) => (
                        <div
                          key={s.l}
                          className="flex flex-col items-center justify-center rounded-xl border border-foreground/[0.04] bg-foreground/[0.02] p-4"
                        >
                          <p className="font-mono text-sm font-bold text-foreground">{s.v}</p>
                          <p className="mt-1 text-[10px] text-foreground/25">{s.l}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </GlowCard>
          </BlurFade>

          {/* Meridian + Dantian */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <BlurFade delay={0.25} inView>
              <GlowCard>
                <div className="flex h-full flex-col p-8">
                  <div className="mb-4 flex items-center gap-3">
                    <motion.div whileHover={{ rotate: 90 }} transition={{ duration: 0.3 }}>
                      <Cpu className="h-5 w-5 text-foreground/30" />
                    </motion.div>
                    <span className="rounded-full border border-foreground/[0.08] bg-foreground/[0.04] px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-foreground/40">
                      Proven
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold text-foreground">Meridian</h3>
                  <p className="mt-1 font-mono text-sm text-foreground/25">50M — 1B</p>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/35">
                    Same architecture on Apple Silicon. No cloud. No GPU rental. Trains on a MacBook
                    and beats zeroth-order methods by 70% across 21 controlled experiments.
                  </p>
                  <div className="mt-6 grid grid-cols-3 gap-2">
                    {[
                      { v: "70%", l: "Over baselines" },
                      { v: "4.12", l: "Val loss (50M)" },
                      { v: "M4 Pro", l: "Hardware" },
                    ].map((s) => (
                      <div key={s.l} className="rounded-lg border border-foreground/[0.04] bg-foreground/[0.02] px-3 py-2.5 text-center">
                        <p className="font-mono text-sm font-bold text-foreground">{s.v}</p>
                        <p className="mt-0.5 text-[10px] text-foreground/25">{s.l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </GlowCard>
            </BlurFade>

            <BlurFade delay={0.3} inView>
              <GlowCard>
                <div className="flex h-full flex-col p-8">
                  <div className="mb-4 flex items-center gap-3">
                    <motion.div whileHover={{ rotate: 90 }} transition={{ duration: 0.3 }}>
                      <Eye className="h-5 w-5 text-foreground/30" />
                    </motion.div>
                    <span className="rounded-full border border-foreground/[0.08] bg-foreground/[0.04] px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-foreground/40">
                      Research
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold text-foreground">Dantian</h3>
                  <p className="mt-1 font-mono text-sm text-foreground/25">80M — 1.19B</p>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/35">
                    Vision generation. Face synthesis overnight on a laptop. 5,000x memory
                    reduction over language training. Architecture transfers from text to image
                    without a single line changed.
                  </p>
                  <div className="mt-6 grid grid-cols-3 gap-2">
                    {[
                      { v: "5,000x", l: "Memory saved" },
                      { v: "14h", l: "Overnight train" },
                      { v: "0", l: "Code changes" },
                    ].map((s) => (
                      <div key={s.l} className="rounded-lg border border-foreground/[0.04] bg-foreground/[0.02] px-3 py-2.5 text-center">
                        <p className="font-mono text-sm font-bold text-foreground">{s.v}</p>
                        <p className="mt-0.5 text-[10px] text-foreground/25">{s.l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </GlowCard>
            </BlurFade>
          </div>
        </div>
      </section>

      {/* ── Divider ── */}
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          className="h-px bg-gradient-to-r from-transparent via-foreground/10 to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* ── What $237 Buys — Comparison ──────────────────── */}
      <section id="comparison" className="px-6 py-32">
        <div className="mx-auto max-w-6xl">
          <BlurFade delay={0.1} inView>
            <motion.p
              className="mb-3 text-sm font-medium uppercase tracking-widest text-foreground/30"
              initial={{ x: -20 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              The cost question
            </motion.p>
            <h2 className="mb-16 text-5xl font-bold tracking-tight text-foreground">
              What $237 buys
            </h2>
          </BlurFade>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Us */}
            <BlurFade delay={0.15} inView>
              <GlowCard>
                <div className="relative flex h-full flex-col p-8 lg:p-10">
                  <BorderBeam size={200} duration={15} colorFrom="rgba(var(--canvas-r),var(--canvas-g),var(--canvas-b),0.1)" colorTo="rgba(var(--canvas-r),var(--canvas-g),var(--canvas-b),0)" />
                  <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-foreground/40">
                    Aperture
                  </p>
                  <div className="mb-8">
                    <AnimatedCounter
                      value="$237"
                      className="text-6xl font-bold tracking-tighter text-foreground"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-3">
                    {[
                      "1.15B unique parameters (2.3B effective)",
                      "150,000 training steps",
                      "55,000 tokens/sec throughput",
                      "10 hours 45 minutes wall time",
                      "Val loss 4.66, no plateau in sight",
                      "Emergent tool-use + reasoning",
                      "Same code runs on a MacBook",
                    ].map((item, i) => (
                      <motion.div
                        key={item}
                        className="flex items-start gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 + i * 0.04, duration: 0.3 }}
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground/30" />
                        <span className="text-sm text-foreground/40">{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </GlowCard>
            </BlurFade>

            {/* Them */}
            <BlurFade delay={0.2} inView>
              <GlowCard>
                <div className="flex h-full flex-col p-8 lg:p-10">
                  <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-foreground/40">
                    Typical 1B training
                  </p>
                  <div className="mb-8">
                    <p className="text-6xl font-bold tracking-tighter text-foreground/20">
                      $10K+
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col gap-3">
                    {[
                      "Multi-GPU cluster required",
                      "Weeks of iteration to find hyperparams",
                      "Full backprop memory overhead",
                      "Cloud-locked — can't train locally",
                      "Framework-specific, hard to port",
                      "Separate vision and language codebases",
                      "Hyperparameter sweeps alone cost more",
                    ].map((item, i) => (
                      <motion.div
                        key={item}
                        className="flex items-start gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.25 + i * 0.04, duration: 0.3 }}
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground/15" />
                        <span className="text-sm text-foreground/20">{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </GlowCard>
            </BlurFade>
          </div>
        </div>
      </section>

      {/* ── Divider ── */}
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          className="h-px bg-gradient-to-r from-transparent via-foreground/10 to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* ── Roadmap ────────────────────────────────────── */}
      <section id="roadmap" className="px-6 py-32">
        <div className="mx-auto max-w-6xl">
          <BlurFade delay={0.1} inView>
            <motion.p
              className="mb-3 text-sm font-medium uppercase tracking-widest text-foreground/30"
              initial={{ x: -20 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              From laptop to frontier
            </motion.p>
            <h2 className="mb-16 text-5xl font-bold tracking-tight text-foreground">
              Roadmap
            </h2>
          </BlurFade>

          <div className="relative">
            {/* Connecting line */}
            <motion.div
              className="absolute top-6 left-0 right-0 h-px bg-gradient-to-r from-foreground/20 via-foreground/10 to-foreground/5"
              initial={{ scaleX: 0, transformOrigin: "left" }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
              {milestones.map((m, i) => {
                const isActive = m.status === "Research";
                const isDone = m.status === "Complete" || m.status === "Proven";
                const isPlanned = m.status === "Planned";

                return (
                  <BlurFade key={`${m.name}-${m.version}`} delay={0.1 + i * 0.08} inView>
                    <div className="flex flex-col items-center text-center">
                      <motion.div
                        className={`relative z-10 mb-4 flex h-12 w-12 items-center justify-center rounded-full border ${
                          isDone
                            ? "border-foreground/20 bg-foreground/10"
                            : isActive
                              ? "border-foreground/15 bg-foreground/[0.06]"
                              : "border-foreground/[0.06] bg-foreground/[0.02]"
                        }`}
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.2 }}
                      >
                        {isDone && <span className="h-2.5 w-2.5 rounded-full bg-foreground/60" />}
                        {isActive && <span className="h-2.5 w-2.5 rounded-full bg-foreground/40 animate-pulse" />}
                        {isPlanned && <span className="h-2 w-2 rounded-full bg-foreground/15" />}
                      </motion.div>

                      <h3 className={`text-sm font-semibold ${isPlanned ? "text-foreground/25" : "text-foreground"}`}>
                        {m.name}
                        <span className={`ml-1 font-mono text-xs ${isPlanned ? "text-foreground/25" : "text-foreground/25"}`}>
                          {m.version}
                        </span>
                      </h3>
                      <p className={`mt-0.5 font-mono text-xs ${isPlanned ? "text-foreground/25" : "text-foreground/30"}`}>
                        {m.scale}
                      </p>
                      <p className={`mt-2 text-[11px] leading-relaxed ${isPlanned ? "text-foreground/25" : "text-foreground/25"}`}>
                        {m.purpose}
                      </p>
                      <span className={`mt-2 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                        isDone
                          ? "border border-foreground/10 bg-foreground/[0.05] text-foreground/40"
                          : isActive
                            ? "border border-foreground/[0.08] bg-foreground/[0.03] text-foreground/30"
                            : "text-foreground/25"
                      }`}>
                        {m.status}
                      </span>
                    </div>
                  </BlurFade>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Divider ── */}
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          className="h-px bg-gradient-to-r from-transparent via-foreground/10 to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* ── Proven — Asymmetric ──────────────────────────── */}
      <section id="proven" className="px-6 py-32">
        <div className="mx-auto max-w-6xl">
          <BlurFade delay={0.1} inView>
            <motion.p
              className="mb-3 text-sm font-medium uppercase tracking-widest text-foreground/30"
              initial={{ x: -20 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              Not promises — proof
            </motion.p>
            <h2 className="mb-16 text-5xl font-bold tracking-tight text-foreground">
              Proven
            </h2>
          </BlurFade>

          {/* Row 1: Wide left + narrow right */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <BlurFade delay={0.12} inView className="lg:col-span-3">
              <GlowCard>
                <div className="flex h-full flex-col justify-between p-8 lg:p-10">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">
                      {provenResults[0].title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-foreground/35">
                      {provenResults[0].desc}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {provenResults[0].tags?.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-foreground/[0.06] bg-foreground/[0.03] px-3 py-1 font-mono text-[11px] text-foreground/30"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </GlowCard>
            </BlurFade>

            <BlurFade delay={0.18} inView className="lg:col-span-2">
              <GlowCard>
                <div className="flex h-full flex-col justify-center p-8">
                  <h3 className="text-xl font-semibold text-foreground">
                    {provenResults[1].title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-foreground/35">
                    {provenResults[1].desc}
                  </p>
                </div>
              </GlowCard>
            </BlurFade>
          </div>

          {/* Row 2: Narrow left + wide right */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-5">
            <BlurFade delay={0.24} inView className="lg:col-span-2">
              <GlowCard>
                <div className="flex h-full flex-col justify-center p-8">
                  <h3 className="text-xl font-semibold text-foreground">
                    {provenResults[2].title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-foreground/35">
                    {provenResults[2].desc}
                  </p>
                </div>
              </GlowCard>
            </BlurFade>

            <BlurFade delay={0.3} inView className="lg:col-span-3">
              <GlowCard>
                <div className="flex h-full flex-col justify-center p-8 lg:p-10">
                  <h3 className="text-xl font-semibold text-foreground">
                    {provenResults[3].title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-foreground/35">
                    {provenResults[3].desc}
                  </p>
                </div>
              </GlowCard>
            </BlurFade>
          </div>
        </div>
      </section>

      {/* ── Divider ── */}
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          className="h-px bg-gradient-to-r from-transparent via-foreground/10 to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* ── Research ──────────────────────────────────────── */}
      <section id="research" className="px-6 py-32">
        <div className="mx-auto max-w-3xl text-center">
          <BlurFade delay={0.1} inView>
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-foreground/30">
              Status
            </p>
            <h2 className="mb-8 text-5xl font-bold tracking-tight text-foreground">
              Research
            </h2>
            <p className="text-lg leading-relaxed text-foreground/35">
              Aperture is active research. Not a product. Not a promise.
              We validate at every scale — 50M on a MacBook, 1B on H100
              clusters, 80M for vision. When the numbers are ready, you'll
              see them. Until then, we train.
            </p>
          </BlurFade>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t border-foreground/[0.04] px-6 py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3">
          <motion.div
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.5 }}
          >
            <Aperture className="h-5 w-5 text-foreground/20" />
          </motion.div>
          <p className="text-xs text-foreground/20">
            Aperture
          </p>
        </div>
      </footer>
    </>
  );
}
