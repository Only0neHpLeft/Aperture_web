import { Check, X, Sparkles, Crown, Eye, Brain, Cpu, Image, Mic } from "lucide-react";

// ── Tier data ──────────────────────────────────────────────────────

interface Tier {
  name: string;
  label: string;
  price: string;
  period: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  features: { text: string; included: boolean }[];
  cta: string;
  popular?: boolean;
}

const tiers: Tier[] = [
  {
    name: "Tier I",
    label: "Free",
    price: "$0",
    period: "forever",
    desc: "Get started with vision generation and text-to-speech. No credit card required.",
    icon: Sparkles,
    accent: "text-foreground/40",
    features: [
      { text: "Dantian — vision generation", included: true },
      { text: "Qi — text-to-speech", included: true },
      { text: "50 generations / day", included: true },
      { text: "Standard queue priority", included: true },
      { text: "Community support", included: true },
      { text: "Aperture — text generation", included: false },
      { text: "Meridian — CPU inference", included: false },
      { text: "API access", included: false },
    ],
    cta: "Get Started",
  },
  {
    name: "Tier II",
    label: "Pro",
    price: "€25",
    period: "/ month",
    desc: "Full access to every model in the Aperture family. Built for creators and developers.",
    icon: Crown,
    accent: "text-foreground/40",
    popular: true,
    features: [
      { text: "Dantian — vision generation", included: true },
      { text: "Qi — text-to-speech", included: true },
      { text: "Aperture — text generation", included: true },
      { text: "Meridian — CPU inference", included: true },
      { text: "2,000 generations / day", included: true },
      { text: "Priority queue", included: true },
      { text: "API access (rate-limited)", included: true },
      { text: "Maximum throughput", included: false },
    ],
    cta: "Upgrade to Pro",
  },
  {
    name: "Tier III",
    label: "Max",
    price: "€100",
    period: "/ month",
    desc: "Maximum throughput, no waiting. For teams and power users pushing the limits.",
    icon: Eye,
    accent: "text-foreground/40",
    features: [
      { text: "Dantian — vision generation", included: true },
      { text: "Qi — text-to-speech", included: true },
      { text: "Aperture — text generation", included: true },
      { text: "Meridian — CPU inference", included: true },
      { text: "Unlimited generations", included: true },
      { text: "Maximum priority queue", included: true },
      { text: "API access (unrestricted)", included: true },
      { text: "Dedicated compute allocation", included: true },
    ],
    cta: "Go Max",
  },
];

// ── Models reference ───────────────────────────────────────────────

const models = [
  {
    name: "Aperture",
    desc: "1B+ text generation. Reasoning, tool use, long context. GPU-accelerated.",
    icon: Brain,
    params: "1B+",
  },
  {
    name: "Meridian",
    desc: "Aperture on CPU. Same architecture, optimized for local inference without GPU.",
    icon: Cpu,
    params: "1B+",
  },
  {
    name: "Dantian",
    desc: "Vision generation. Face synthesis, image creation, visual understanding.",
    icon: Image,
    params: "80M–1.2B",
  },
  {
    name: "Qi",
    desc: "Text-to-speech. Ultra-low parameter TTS with MoR/MoD recursive depth.",
    icon: Mic,
    params: "~40M effective",
  },
];

// ── Page ────────────────────────────────────────────────────────────

export function TiersPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-32 pb-24">
      {/* Header */}
      <div className="text-center animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]">
        <p className="mb-4 font-mono text-sm text-foreground/30">PRICING</p>
        <h1 className="text-5xl font-bold tracking-tight text-foreground">
          Choose your tier
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-foreground/35">
          From free access to vision and speech, to unlimited generation across
          every model in the family.
        </p>
      </div>

      {/* Tier cards */}
      <div className="mt-16 grid gap-6" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        {tiers.map((tier, i) => {
          const Icon = tier.icon;
          return (
            <div
              key={tier.name}
              className="relative flex flex-col rounded-2xl border border-foreground/[0.06] bg-foreground/[0.02] p-8 transition-all hover:border-foreground/10 animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]"
              style={{ animationDelay: `${i * 100 + 200}ms` }}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-5 w-5 ${tier.accent}`} />
                <div>
                  <span className="text-sm font-medium text-foreground/40">
                    {tier.name}
                  </span>
                  <span className="ml-2 text-sm font-bold text-foreground">
                    {tier.label}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <span className="text-3xl font-bold tracking-tight text-foreground">
                  {tier.price}
                </span>
                <span className="ml-1 text-sm text-foreground/30">
                  {tier.period}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-foreground/40">
                {tier.desc}
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                {tier.features.map((f) => (
                  <div key={f.text} className="flex items-center gap-2">
                    {f.included ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-foreground/40" />
                    ) : (
                      <X className="h-3.5 w-3.5 shrink-0 text-foreground/10" />
                    )}
                    <span
                      className={`text-[13px] ${
                        f.included ? "text-foreground/60" : "text-foreground/20"
                      }`}
                    >
                      {f.text}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <button
                  className="w-full rounded-full border border-foreground/10 py-2.5 text-sm font-medium text-foreground/60 transition-all hover:border-foreground/20 hover:bg-foreground/[0.03] hover:text-foreground/80"
                >
                  {tier.cta}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Models section */}
      <div className="py-32">
        <div className="text-center">
          <p className="mb-4 font-mono text-sm text-foreground/30">
            THE FAMILY
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Four models, one architecture
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base text-foreground/35">
            Every model shares the same core — DiffAttn, hypersphere normalization,
            MoR/MoD routing, neuromorphic features. Different heads, same spine.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3">
          {models.map((m, i) => {
            const Icon = m.icon;
            return (
              <div
                key={m.name}
                className="flex flex-col items-center justify-center rounded-xl border border-foreground/[0.04] bg-foreground/[0.02] p-5 text-center transition-colors hover:border-foreground/10 animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]"
                style={{ animationDelay: `${i * 80 + 600}ms` }}
              >
                <Icon className="mb-3 h-5 w-5 text-foreground/25" />
                <h3 className="text-base font-semibold text-foreground">
                  {m.name}
                </h3>
                <span className="mt-0.5 font-mono text-[11px] text-foreground/25">
                  {m.params}
                </span>
                <p className="mt-2 text-sm leading-relaxed text-foreground/35">
                  {m.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ / bottom note */}
      <div className="py-16 text-center">
        <p className="text-sm text-foreground/20">
          All tiers include access to the Playground. Models are served via shared
          infrastructure — dedicated compute available on Max tier.
          Pricing subject to change during early access.
        </p>
      </div>
    </div>
  );
}
