/* eslint-disable react-refresh/only-export-components */
import type { ReactNode } from "react";
import { Aperture, Cpu, Eye, Mic, BookOpen, Zap, Layers, ShieldAlert, Scale } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface DocsPage {
  readonly id: string;
  readonly title: string;
  readonly icon?: LucideIcon;
  readonly render: () => ReactNode;
}

export interface DocsSection {
  readonly id: string;
  readonly title: string;
  readonly pages: readonly DocsPage[];
}

// ─── Shared primitives ───────────────────────────────────────────────────────

function H1({ children }: { children: ReactNode }) {
  return <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{children}</h1>;
}

function H2({ children }: { children: ReactNode }) {
  return <h2 className="mt-10 mb-3 text-xl font-semibold tracking-tight text-foreground">{children}</h2>;
}

function P({ children }: { children: ReactNode }) {
  return <p className="mb-4 text-sm leading-relaxed text-foreground/60">{children}</p>;
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 rounded-lg border border-foreground/[0.06] bg-foreground/[0.02] px-4 py-3 text-sm leading-relaxed text-foreground/55">
      {children}
    </p>
  );
}

function UL({ children }: { children: ReactNode }) {
  return <ul className="mb-4 flex flex-col gap-2 pl-1">{children}</ul>;
}

function LI({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm leading-relaxed text-foreground/55">
      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground/25" />
      <span className="min-w-0 flex-1">{children}</span>
    </li>
  );
}

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md border border-foreground/[0.06] bg-foreground/[0.04] px-1.5 py-0.5 font-mono text-[12px] text-foreground/75">
      {children}
    </code>
  );
}

function Pre({ children }: { children: ReactNode }) {
  return (
    <pre className="mb-4 overflow-x-auto rounded-lg border border-foreground/[0.06] bg-foreground/[0.02] p-4 font-mono text-[12px] leading-relaxed text-foreground/70">
      {children}
    </pre>
  );
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-medium text-foreground/80">{children}</strong>;
}

function ModelStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-foreground/[0.06] bg-foreground/[0.02] px-4 py-3">
      <p className="font-mono text-sm font-semibold text-foreground/80">{value}</p>
      <p className="mt-0.5 text-[11px] uppercase tracking-wider text-foreground/35">{label}</p>
    </div>
  );
}

// ─── Sections ────────────────────────────────────────────────────────────────

const gettingStarted: DocsSection = {
  id: "getting-started",
  title: "Getting started",
  pages: [
    {
      id: "overview",
      title: "Overview",
      icon: BookOpen,
      render: () => (
        <>
          <H1>Overview</H1>
          <P>
            Aperture is a family of <Strong>Diffusion Foundation Models</Strong> — text, vision, and speech
            — built on a single shared architecture. Every model is trained from scratch on the same
            codebase. The only thing that changes between them is the input representation.
          </P>
          <H2>The four models</H2>
          <UL>
            <LI><Strong>Aperture</Strong> — 1B+ parameter language model with tool use and recursive reasoning.</LI>
            <LI><Strong>Meridian</Strong> — 50M parameter variant optimized for Apple Silicon.</LI>
            <LI><Strong>Dantian</Strong> — 80M parameter vision model for face and image synthesis.</LI>
            <LI><Strong>Qi</Strong> — 52M parameter voice model covering both TTS and ASR.</LI>
          </UL>
          <H2>What's different</H2>
          <P>
            LLMs generate one token at a time, left to right. DFMs refine the entire sequence
            in parallel across a fixed number of denoising steps — early decisions can be revised
            in light of later context. Memory is fixed per step, regardless of sequence length.
          </P>
          <Note>
            The current docs describe the research preview. The public API is not yet available.
            The <Code>/playground</Code> route runs an in-browser simulation of the sampling
            trajectory.
          </Note>
        </>
      ),
    },
    {
      id: "quickstart",
      title: "Quickstart",
      icon: Zap,
      render: () => (
        <>
          <H1>Quickstart</H1>
          <P>
            The playground is the fastest way to interact with every model in the family. Sign
            in once, pick a model, and the interface exposes the full control surface — reasoning
            depth, tool toggles, diffusion step count.
          </P>
          <H2>Steps</H2>
          <UL>
            <LI>Open <Code>/playground</Code> and sign in with the gated auth flow.</LI>
            <LI>Pick a model from the selector in the chat input footer.</LI>
            <LI>Adjust reasoning depth and tool availability for Aperture; diffusion steps apply everywhere.</LI>
            <LI>Send a message — the denoising trajectory renders in real time before the final text streams.</LI>
          </UL>
          <H2>Sharing a result</H2>
          <P>
            Any conversation can be shared as a read-only URL. Click the <Code>share</Code> chip in
            the chat input footer — the full message history encodes into the URL, so anyone with the
            link sees the same trajectory without signing in.
          </P>
        </>
      ),
    },
    {
      id: "architecture",
      title: "Architecture",
      icon: Layers,
      render: () => (
        <>
          <H1>Architecture</H1>
          <P>
            All four models share a unified backbone: a bidirectional transformer tuned for the
            denoising objective. The components that differ are narrow and well-scoped.
          </P>
          <H2>What changes between models</H2>
          <UL>
            <LI><Strong>Tokenizer</Strong> — BPE for text (Aperture, Meridian), VQ patches for image (Dantian), codec tokens for audio (Qi).</LI>
            <LI><Strong>Loss head</Strong> — cross-entropy over the vocabulary in use, applied across all positions each step.</LI>
            <LI><Strong>Step schedule</Strong> — number of denoising steps per inference call (10–200 is typical).</LI>
          </UL>
          <H2>What stays the same</H2>
          <UL>
            <LI>Attention pattern, layer composition, feedforward width, position encoding.</LI>
            <LI>Velocity field parameterization — outperformed score matching on all 21 controlled experiments.</LI>
            <LI>Optimizer, LR schedule, gradient clipping strategy.</LI>
          </UL>
          <H2>Reference diffusion loop (pseudocode)</H2>
          <Pre>{`x = sample_noise(shape)
for step in range(num_steps):
    t = schedule(step, num_steps)
    velocity = model(x, t)
    x = x - velocity * dt(t)
return decode(x)`}</Pre>
        </>
      ),
    },
  ],
};

// ─── Model cards ─────────────────────────────────────────────────────────────

interface ModelCardProps {
  readonly title: string;
  readonly tagline: string;
  readonly stats: readonly { readonly label: string; readonly value: string }[];
  readonly intendedUse: readonly string[];
  readonly limitations: readonly string[];
  readonly license: string;
}

function ModelCard({ title, tagline, stats, intendedUse, limitations, license }: ModelCardProps) {
  return (
    <>
      <H1>{title}</H1>
      <P>{tagline}</P>
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <ModelStat key={s.label} label={s.label} value={s.value} />
        ))}
      </div>
      <H2>Intended use</H2>
      <UL>
        {intendedUse.map((u) => (
          <LI key={u}>{u}</LI>
        ))}
      </UL>
      <H2>Limitations</H2>
      <UL>
        {limitations.map((l) => (
          <LI key={l}>{l}</LI>
        ))}
      </UL>
      <H2>License</H2>
      <P>{license}</P>
    </>
  );
}

const models: DocsSection = {
  id: "models",
  title: "Models",
  pages: [
    {
      id: "aperture",
      title: "Aperture",
      icon: Aperture,
      render: () => (
        <ModelCard
          title="Aperture"
          tagline="Language model with tool use and recursive reasoning. Trained in three phases — structure, tool-use, recursion — on a single B300 GPU for ~$250 total."
          stats={[
            { label: "Parameters", value: "1B+" },
            { label: "Throughput", value: "55K tok/s" },
            { label: "Val loss", value: "4.66" },
            { label: "Wall time", value: "10h 45m" },
          ]}
          intendedUse={[
            "Research into diffusion language models.",
            "Prototyping tool-augmented reasoning flows.",
            "Benchmarking against autoregressive baselines on reasoning tasks.",
          ]}
          limitations={[
            "Research preview — not safety-tuned for production use.",
            "Context length capped at the training sequence length.",
            "Emergent tool-use patterns may invoke tools on queries that don't benefit from them.",
            "No instruction tuning beyond the three training phases.",
          ]}
          license="Research-only license. Redistribution and commercial use require written agreement. See the Licensing page for details."
        />
      ),
    },
    {
      id: "meridian",
      title: "Meridian",
      icon: Cpu,
      render: () => (
        <ModelCard
          title="Meridian"
          tagline="Apple Silicon variant of Aperture. Trains and runs on-device without a GPU — the same architecture scaled down to fit Metal's SIMD constraints. Proven across 21 controlled experiments."
          stats={[
            { label: "Parameters", value: "50M" },
            { label: "Val loss", value: "4.12" },
            { label: "Hardware", value: "M4 Pro" },
            { label: "Backend", value: "MPS" },
          ]}
          intendedUse={[
            "On-device language generation where network access is unavailable.",
            "Edge deployments in privacy-constrained environments.",
            "Reference implementation for porting Aperture to other unified-memory architectures.",
          ]}
          limitations={[
            "Capacity constrained by the 50M parameter count — not suitable for long-form or highly technical generation.",
            "No tool use, no recursive reasoning head.",
            "Inference speed depends on the Neural Engine generation and memory pressure on the host OS.",
          ]}
          license="Research-only license matching Aperture's terms."
        />
      ),
    },
    {
      id: "dantian",
      title: "Dantian",
      icon: Eye,
      render: () => (
        <ModelCard
          title="Dantian"
          tagline="Vision generation built on Aperture's backbone. Face synthesis overnight on a laptop. 5,000× memory reduction over language training. Same code — only the tokenizer changed."
          stats={[
            { label: "Parameters", value: "80M" },
            { label: "Training", value: "14h" },
            { label: "Memory", value: "5,000×" },
            { label: "Code diff", value: "0" },
          ]}
          intendedUse={[
            "Face synthesis and face attribute manipulation research.",
            "Reference for porting diffusion text models to vision without code changes.",
            "Small-model generative baselines where licensing cleanliness matters.",
          ]}
          limitations={[
            "Training data biased toward human faces — do not use for general scene synthesis.",
            "80M parameters is below the threshold for photorealistic rendering at high resolution.",
            "No classifier-free guidance head; conditioning quality is limited.",
          ]}
          license="Research-only license. Synthesized faces must not impersonate real individuals."
        />
      ),
    },
    {
      id: "qi",
      title: "Qi",
      icon: Mic,
      render: () => (
        <ModelCard
          title="Qi"
          tagline="Voice in, voice out. Same architecture powers both speech synthesis (Qi-Voice) and speech recognition (Qi-Ear). 52M parameters — smaller than every competitor while targeting equal quality."
          stats={[
            { label: "Parameters", value: "52M" },
            { label: "Sample rate", value: "24 kHz" },
            { label: "TTS", value: "Training" },
            { label: "ASR", value: "Research" },
          ]}
          intendedUse={[
            "Research into unified architectures for speech synthesis and recognition.",
            "Baseline for laptop-scale voice model deployments.",
            "Comparison with Kokoro-class TTS at similar parameter counts.",
          ]}
          limitations={[
            "TTS still in training — quality varies run to run.",
            "ASR research phase — not production-grade word error rates.",
            "Single-speaker at this checkpoint; multi-speaker conditioning is future work.",
          ]}
          license="Research-only license. Voice cloning without explicit speaker consent is prohibited."
        />
      ),
    },
  ],
};

// ─── Policies ────────────────────────────────────────────────────────────────

const policies: DocsSection = {
  id: "policies",
  title: "Policies",
  pages: [
    {
      id: "responsible-use",
      title: "Responsible use",
      icon: ShieldAlert,
      render: () => (
        <>
          <H1>Responsible use</H1>
          <P>
            Research models have sharp edges. Aperture publishes limitations honestly and expects
            users to honor them.
          </P>
          <H2>Not permitted</H2>
          <UL>
            <LI>Generating content that impersonates real individuals without explicit consent.</LI>
            <LI>Producing harassment, targeted hate speech, or sexualized content involving real people.</LI>
            <LI>Using Dantian outputs to deceive — synthesized faces must be disclosed as synthetic where context demands it.</LI>
            <LI>Voice cloning with Qi without the speaker's explicit, recorded consent.</LI>
          </UL>
          <H2>Disclosure expectations</H2>
          <UL>
            <LI>Clearly label generated media in contexts where authenticity matters (journalism, evidence, identification).</LI>
            <LI>Cite Aperture when model output appears in published research.</LI>
            <LI>Report harmful behaviors through the contact channels listed on the About page.</LI>
          </UL>
        </>
      ),
    },
    {
      id: "licensing",
      title: "Licensing",
      icon: Scale,
      render: () => (
        <>
          <H1>Licensing</H1>
          <P>
            All Aperture models are currently released under a research-only license. Commercial
            deployment, redistribution of weights, and derivative model training require written
            agreement.
          </P>
          <H2>What the research license permits</H2>
          <UL>
            <LI>Non-commercial academic research.</LI>
            <LI>Benchmarking and comparison against other models in published work.</LI>
            <LI>Local inference and experimentation via the playground.</LI>
          </UL>
          <H2>What it does not permit</H2>
          <UL>
            <LI>Redistribution of model weights or derivatives.</LI>
            <LI>Hosting a public inference endpoint backed by Aperture weights.</LI>
            <LI>Training a new model using Aperture outputs without separate agreement.</LI>
          </UL>
          <Note>
            Commercial inquiries should reach out through the contact channel on the About page.
            Meridian-class on-premise deployments are available under separate enterprise terms.
          </Note>
        </>
      ),
    },
  ],
};

export const DOCS_SECTIONS: readonly DocsSection[] = [gettingStarted, models, policies];

export function findPage(pageId: string | null): { section: DocsSection; page: DocsPage } | null {
  if (!pageId) return null;
  for (const section of DOCS_SECTIONS) {
    for (const page of section.pages) {
      if (page.id === pageId) return { section, page };
    }
  }
  return null;
}

export const DEFAULT_PAGE_ID = "overview";
