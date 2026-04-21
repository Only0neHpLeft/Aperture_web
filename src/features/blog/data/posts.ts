export interface BlogPost {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly author: string;
  readonly publishedAt: string; // ISO date
  readonly readingMinutes: number;
  readonly tags: readonly string[];
  readonly content: string; // markdown
}

const dfmPrimer: BlogPost = {
  slug: "why-diffusion-for-text",
  title: "Why diffusion for text",
  summary:
    "Autoregressive generation won the first LLM decade. Diffusion is how we spend the next one — and why Aperture bet the entire family on it.",
  author: "Aperture research",
  publishedAt: "2026-04-18",
  readingMinutes: 6,
  tags: ["architecture", "diffusion", "research"],
  content: `## The autoregressive ceiling

Every large language model you've used generates one token at a time. The model predicts the next token, commits to it, appends it to the context, and predicts the next one. This worked. It also constrains what the model can do.

The constraint is simple. An autoregressive model cannot revise a decision it has already made. Once token *n* is emitted, token *n − 1* is frozen. The only way to "think again" is to restart or search — beam search, rejection sampling, self-consistency. All of these are patches on the same wound.

## What diffusion changes

A Diffusion Foundation Model (DFM) doesn't generate left-to-right. It refines the entire sequence at once across a fixed number of denoising steps. At step zero the output is pure noise. At step *N* it's coherent text. Every position is updated every step.

The consequence is that the model can change its mind. A token at position 5 can be rewritten once the model has a clearer picture of what position 40 wants. There is no commitment until the process converges.

\`\`\`
step 0:  ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪  (noise)
step 4:  ▪▪e ▪▪s▪m▪t▪▪n▪ ▪o▪e  (partial)
step 8:  a ▪e▪son t▪ ▪n▪w th▪  (refining)
step 16: a reason to know the  (converged)
\`\`\`

## Memory behaves differently

Autoregressive inference needs a KV-cache that grows with sequence length. A 32K context at 1B parameters is a real memory problem. A diffusion model does not carry state between steps. Each denoising step is a fresh forward pass over the full sequence. The memory cost is fixed. The runtime is fixed. Whether the output is 100 tokens or 10,000, the peak memory is the same.

This is why the same architecture runs on a MacBook (Meridian) and on a datacenter GPU (Aperture 1B). Nothing about the inference loop scales with sequence length except the tokenizer's output.

## What we give up

Honest accounting matters. Diffusion is not free.

- **Latency per generation.** Producing one output requires *N* denoising steps. At *N* = 50 and our current kernel implementation, that's roughly 1.5× the wall time of a comparable autoregressive model generating the same length. The tradeoff buys revision. You pay for revision.
- **Tooling ecosystem.** Every existing optimizer, profiler, and inference stack assumes autoregressive decoding. KV-cache optimizations don't apply. Speculative decoding doesn't apply. We rebuilt most of the training and inference stack from scratch.
- **Mental model.** Engineers joining the project need to unlearn "next-token" intuitions. We've found this takes about two weeks of hands-on experiments before the new mental model locks in.

## Why we bet anyway

The bet is that the architectural advantages compound across modalities. Autoregressive approaches require specialized architectures for images (diffusion), audio (WaveNet descendants), and text (transformers). DFMs use one architecture for all three. That's why Aperture, Dantian, and Qi share the same backbone — we didn't port the code, we didn't fork it, we literally run the same training loop with a different tokenizer.

When a single codebase trains a language model, a face generator, and a voice model without touching the backbone, you stop thinking about them as separate projects. You start thinking about them as one.

## What's next

The next writeup will cover velocity field parameterization — why we chose it over score matching, what the 21 controlled experiments actually measured, and what the ablations showed at 50M scale before we committed to it at 1B. If you're interested in the raw numbers, the [changelog](/changelog) has the per-run entries.
`,
};

export const POSTS: readonly BlogPost[] = [dfmPrimer];

export function findPost(slug: string): BlogPost | null {
  return POSTS.find((p) => p.slug === slug) ?? null;
}
