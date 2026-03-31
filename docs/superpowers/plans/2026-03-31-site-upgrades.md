# Aperture Web — Site Upgrades Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `/benchmarks` and `/about` pages, upgrade `/changelog` with expandable blog-style entries, and fill all technical gaps (SEO, lazy loading, accessibility, 404, mobile responsiveness).

**Architecture:** File-based routing via TanStack Router. Each new page is a route file in `src/routes/`. Shared data (model metrics, research entries) gets extracted into `src/data/` so both the landing page and new pages can reference it without duplication. Heavy 3D/canvas components get lazy-loaded. SEO handled via static meta tags in `index.html` (SPA — no SSR).

**Tech Stack:** React 19, TanStack Router, Tailwind v4, motion/react, recharts (new), Lucide React. Package manager: bun.

---

## File Structure

### New Files
- `src/data/models.ts` — Shared model definitions, milestones, proven results (extracted from index.tsx)
- `src/data/research-log.ts` — Shared research log entries (extracted from changelog.tsx)
- `src/data/benchmarks.ts` — Benchmark chart data (loss curves, cost comparison, scaling)
- `src/routes/benchmarks.tsx` — Benchmarks page with interactive recharts
- `src/routes/about.tsx` — About page
- `src/routes/$.tsx` — Catch-all 404 route (TanStack Router splat route)

### Modified Files
- `index.html` — Add meta description, OG tags, theme-color
- `src/index.css` — Add reduced-motion media query, skip-nav styles
- `src/routes/__root.tsx` — Add skip-nav link, lazy-load NeuralNetworkBg
- `src/routes/index.tsx` — Import shared data from `src/data/`, lazy-load ParticleFormation, mobile fixes
- `src/routes/changelog.tsx` — Import shared data, add track filtering, expandable blog entries
- `src/components/layout/navbar.tsx` — Add Benchmarks + About links, mobile hamburger menu
- `src/components/neural-network-bg.tsx` — Add `prefers-reduced-motion` check
- `src/components/particle-formation.tsx` — Add `prefers-reduced-motion` check

---

## Task 1: Install recharts

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install recharts**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun add recharts
```

- [ ] **Step 2: Verify installation**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build 2>&1 | head -5
```

Expected: Build succeeds (or at least no recharts-related errors).

---

## Task 2: Extract shared data

Extract model definitions and research log into shared modules so landing, benchmarks, changelog, and about pages all reference the same source of truth.

**Files:**
- Create: `src/data/models.ts`
- Create: `src/data/research-log.ts`
- Create: `src/data/benchmarks.ts`
- Modify: `src/routes/index.tsx`
- Modify: `src/routes/changelog.tsx`

- [ ] **Step 1: Create `src/data/models.ts`**

```typescript
import type { LucideIcon } from "lucide-react";
import { Aperture, Cpu, Eye } from "lucide-react";

export interface Milestone {
  readonly name: string;
  readonly version: string;
  readonly scale: string;
  readonly status: "Complete" | "Proven" | "Research" | "Planned";
  readonly purpose: string;
}

export interface ProvenResult {
  readonly title: string;
  readonly desc: string;
  readonly tags?: readonly string[];
}

export interface ModelIdentity {
  readonly name: string;
  readonly icon: LucideIcon;
  readonly scale: string;
  readonly status: "Complete" | "Proven" | "Research" | "Planned";
  readonly tagline: string;
}

export const milestones: readonly Milestone[] = [
  { name: "Aperture", version: "0.1a", scale: "74M", status: "Complete", purpose: "Proof of concept" },
  { name: "Meridian", version: "0.1", scale: "50M", status: "Proven", purpose: "Apple Silicon validated" },
  { name: "Aperture", version: "0.1", scale: "1B", status: "Complete", purpose: "3 phases, $237 total" },
  { name: "Dantian", version: "0.1", scale: "80M", status: "Research", purpose: "Vision generation" },
  { name: "Aperture", version: "0.2", scale: "1B+", status: "Planned", purpose: "Extended training" },
  { name: "Dantian", version: "0.2", scale: "1B+", status: "Planned", purpose: "Video + defense" },
  { name: "Aperture", version: "1.0", scale: "50B+", status: "Planned", purpose: "Frontier" },
];

export const provenResults: readonly ProvenResult[] = [
  {
    title: "Trains anywhere",
    desc: "Apple Silicon. H100 clusters. B300. Same architecture, same code, same results. We proved 50M on a MacBook, 1B on a datacenter GPU, and 80M vision \u2014 all without a single code change between platforms.",
    tags: ["M4 Pro", "H100", "B300", "MPS", "CUDA"],
  },
  {
    title: "Emergent skill composition",
    desc: "Trained tool-use and recursive reasoning as separate phases. The model combined them on its own \u2014 invoking tools inside reasoning chains it was never shown. No mixed training. No prompting.",
  },
  {
    title: "Text to vision, zero changes",
    desc: "Aperture processes language. Dantian generates faces. Same backbone. Swapped the tokenizer for patches. Every other component carried over untouched.",
  },
  {
    title: "21 experiments, not guesswork",
    desc: "Every claim has a controlled experiment. 21 autoresearch sweeps on local learning. Found the winner. Scaled it. Proved it at 50M. Proved it again at 1B.",
  },
];

export const modelIdentities: readonly ModelIdentity[] = [
  { name: "Aperture", icon: Aperture, scale: "1B+", status: "Complete", tagline: "Language model" },
  { name: "Meridian", icon: Cpu, scale: "50M", status: "Proven", tagline: "Apple Silicon validated" },
  { name: "Dantian", icon: Eye, scale: "80M", status: "Research", tagline: "Vision generation" },
];
```

- [ ] **Step 2: Create `src/data/research-log.ts`**

```typescript
export interface ResearchEntry {
  readonly hash: string;
  readonly eval: string;
  readonly note: string;
  readonly highlight?: boolean;
}

export interface ModelTrack {
  readonly name: string;
  readonly version: string;
  readonly scale: string;
  readonly status: "Complete" | "Proven" | "Research" | "Planned";
  readonly purpose: string;
  readonly entries: readonly ResearchEntry[];
  readonly narrative?: string;
}

export const researchLog: readonly ModelTrack[] = [
  {
    name: "Aperture", version: "0.1a", scale: "74M", status: "Complete",
    purpose: "Proof of concept \u2014 validate architecture at small scale",
    narrative: "The first Aperture model existed to answer one question: does the architecture work at all? At 74M parameters, it was small enough to iterate fast and large enough to show real learning dynamics. Structure training hit val 4.31 at 100K steps. Tool-use fine-tuning dropped to 1.56 with tag crystallization emerging at step 3K \u2014 the model learned to produce well-formed tool calls without explicit formatting examples. The breakthrough came in recursive reasoning: the model spontaneously composed tool-use and reasoning across phases it was trained on separately. This cross-phase composition was the signal that the architecture could scale.",
    entries: [
      { hash: "a1c3f0", eval: "val 4.31", note: "Structure training complete. 100K steps." },
      { hash: "a1c3f0.tools", eval: "val 1.56", note: "Tool-use fine-tuning. Tag crystallization at step 3K." },
      { hash: "a1c3f0.recurse", eval: "val 1.25", note: "Recursive reasoning. Cross-phase composition emerged.", highlight: true },
    ],
  },
  {
    name: "Meridian", version: "0.1", scale: "50M", status: "Proven",
    purpose: "Consumer hardware validation \u2014 proving the architecture trains on Apple Silicon",
    narrative: "Meridian was the consumer hardware bet. Could the same architecture train on a MacBook with no cloud dependency? We ran 21 controlled autoresearch experiments to find out. The zeroth-order baseline topped out at val 13.54 \u2014 a hard ceiling. Switching training methods broke through with a 29% improvement in a single change. Scaled to 50M parameters, it reached val 4.12 at 30K steps, beating zeroth-order by 70%. The curve was still descending when we stopped. One hyperparameter discovery \u2014 learning rate \u2014 delivered 28% gain on its own. The 20-experiment module integration sweep proved that adding 38% more parameters gave 0% gain, confirming the architecture was already efficient at this scale.",
    entries: [
      { hash: "m0e4d2", eval: "val 14.19", note: "First zeroth-order baseline. Forward passes only." },
      { hash: "m4a8b1", eval: "val 13.54", note: "Best zeroth-order after 21 experiments. Ceiling hit." },
      { hash: "s25f7c", eval: "val 9.60", note: "New training method. 29% improvement. Breakthrough.", highlight: true },
      { hash: "b10k93", eval: "val 5.56", note: "Scaled to 50M params. 10K steps. All features enabled." },
      { hash: "b30kd1", eval: "val 4.12", note: "30K steps. 70% over zeroth-order. Curve still descending.", highlight: true },
      { hash: "lr4e82", eval: "val 8.99", note: "Learning rate discovery. 28% gain from single hyperparameter." },
      { hash: "eng.00", eval: "val 12.45", note: "Module integration experiment. 20-experiment sweep." },
      { hash: "eng.18", eval: "val 9.19", note: "Best variant. +38% params for 0% gain. Shelved.", highlight: true },
    ],
  },
  {
    name: "Aperture", version: "0.1", scale: "1B", status: "Complete",
    purpose: "Full-scale language model \u2014 3 sequential training phases",
    narrative: "The full-scale run. 1.15B unique parameters, 2.3B effective, trained on a single B300 for $237 total. Phase 1 was structure acquisition: val loss dropped from 6.49 to 4.66 over 150K steps in 10 hours 45 minutes. The steepest learning happened in the first 10K steps. At step 58K, the largest single-step plateau break occurred. By step 128K, meta-linguistic reasoning emerged \u2014 the model was reasoning about language itself. Phase 2 added tool-use: correct tag structure appeared from step 3K. Phase 3 added recursive reasoning, and the model spontaneously generated SQL queries and composed all three capabilities without ever seeing them together in training.",
    entries: [
      { hash: "p1.2k", eval: "val 6.49", note: "Initial structure acquisition." },
      { hash: "p1.10k", eval: "val 5.42", note: "Steepest learning phase. Distillation activated." },
      { hash: "p1.20k", eval: "val 5.19", note: "Plateau break. Complex nesting capabilities." },
      { hash: "p1.42k", eval: "val 4.93", note: "Broke below 5.0. Literary register emerging." },
      { hash: "p1.58k", eval: "val 4.80", note: "Plateau shattered. Largest single-step drop.", highlight: true },
      { hash: "p1.112k", eval: "val 4.75", note: "New all-time low. Best sample quality." },
      { hash: "p1.128k", eval: "val 4.67", note: "First sub-4.70. Meta-linguistic reasoning." },
      { hash: "p1.138k", eval: "val 4.66", note: "All-time low. Budget exhausted at $237.", highlight: true },
      { hash: "p1.150k", eval: "val 4.77", note: "Phase 1 complete. 10h 45m total." },
      { hash: "p2.tools", eval: "val 1.56", note: "Tool-use phase. Correct tag structure from step 3K." },
      { hash: "p3.recurse", eval: "val 1.25", note: "Recursive phase. Emergent SQL. 3-phase composition.", highlight: true },
    ],
  },
  {
    name: "Dantian", version: "0.1", scale: "80M", status: "Research",
    purpose: "Vision \u2014 image generation, face recognition. Future: video, trajectory prediction, defense",
    narrative: "Dantian proves the architecture transfers from language to vision without code changes. Same backbone, swapped the tokenizer for image patches. CIFAR-10 validated the vision backbone. Face synthesis at 256x256 trained overnight on a laptop \u2014 30K steps. The 64x64 quick test confirmed resolution-independent convergence. Currently running 16 autoresearch experiments to find the optimal configuration. Memory usage is 5,000x lower than equivalent language training.",
    entries: [
      { hash: "c10.v1", eval: "val 0.52", note: "Vision backbone validated on CIFAR-10." },
      { hash: "f256.30k", eval: "val 1.02", note: "Face synthesis 256x256. 30K steps overnight." },
      { hash: "f64.5k", eval: "val 1.01", note: "64x64 quick test. Resolution-independent convergence." },
      { hash: "sweep.16", eval: "running", note: "16 autoresearch experiments. Finding optimal config." },
    ],
  },
  {
    name: "Aperture", version: "0.2", scale: "1B+", status: "Planned",
    purpose: "Extended training \u2014 larger dataset, proper stopping criteria",
    entries: [
      { hash: "\u2014", eval: "\u2014", note: "Extended training with diverse data." },
    ],
  },
  {
    name: "Dantian", version: "0.2", scale: "1B+", status: "Planned",
    purpose: "Video generation, trajectory prediction, defense applications",
    entries: [
      { hash: "\u2014", eval: "\u2014", note: "Video generation. Trajectory prediction. Defense applications." },
    ],
  },
  {
    name: "Aperture", version: "1.0", scale: "50B+", status: "Planned",
    purpose: "Frontier capacity",
    entries: [
      { hash: "\u2014", eval: "\u2014", note: "Frontier scale." },
    ],
  },
];
```

- [ ] **Step 3: Create `src/data/benchmarks.ts`**

```typescript
export interface LossDataPoint {
  readonly step: string;
  readonly loss: number;
}

export interface CostComparison {
  readonly name: string;
  readonly cost: number;
  readonly params: string;
}

export interface ScalingPoint {
  readonly model: string;
  readonly params: number;
  readonly valLoss: number;
  readonly hardware: string;
}

export const aperture1BLossCurve: readonly LossDataPoint[] = [
  { step: "2K", loss: 6.49 },
  { step: "10K", loss: 5.42 },
  { step: "20K", loss: 5.19 },
  { step: "42K", loss: 4.93 },
  { step: "58K", loss: 4.80 },
  { step: "112K", loss: 4.75 },
  { step: "128K", loss: 4.67 },
  { step: "138K", loss: 4.66 },
  { step: "150K", loss: 4.77 },
];

export const meridianLossCurve: readonly LossDataPoint[] = [
  { step: "Baseline", loss: 14.19 },
  { step: "ZO Best", loss: 13.54 },
  { step: "Method", loss: 9.60 },
  { step: "10K", loss: 5.56 },
  { step: "30K", loss: 4.12 },
];

export const costComparison: readonly CostComparison[] = [
  { name: "Aperture 1B", cost: 237, params: "1.15B" },
  { name: "Typical 1B", cost: 10000, params: "~1B" },
  { name: "Typical 7B", cost: 100000, params: "~7B" },
];

export const scalingData: readonly ScalingPoint[] = [
  { model: "Aperture 0.1a", params: 74, valLoss: 4.31, hardware: "Dev" },
  { model: "Meridian 0.1", params: 50, valLoss: 4.12, hardware: "M4 Pro" },
  { model: "Dantian 0.1", params: 80, valLoss: 0.52, hardware: "M4 Pro" },
  { model: "Aperture 0.1", params: 1150, valLoss: 4.66, hardware: "B300" },
];
```

- [ ] **Step 4: Update `src/routes/index.tsx` to import shared data**

Replace the local `milestones` and `provenResults` arrays with imports:

```typescript
// Remove lines 15-43 (milestones and provenResults const declarations)
// Add import at top:
import { milestones, provenResults } from "@/data/models";
```

- [ ] **Step 5: Update `src/routes/changelog.tsx` to import shared data**

Replace the local `ResearchEntry`, `ModelTrack` interfaces and `researchLog` array with imports:

```typescript
// Remove lines 10-98 (interfaces and researchLog const)
// Add import at top:
import { researchLog } from "@/data/research-log";
import type { ModelTrack } from "@/data/research-log";
```

- [ ] **Step 6: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

Expected: Clean build, no errors.

- [ ] **Step 7: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add src/data/models.ts src/data/research-log.ts src/data/benchmarks.ts src/routes/index.tsx src/routes/changelog.tsx
git commit -m "refactor: extract shared model and research data into src/data/"
```

---

## Task 3: SEO meta tags

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Add meta tags to `index.html`**

Replace the existing `<head>` content with:

```html
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#000000" />
  <meta name="description" content="Aperture \u2014 a 1B-parameter language model trained for $237 on a single GPU. Same architecture runs on a MacBook, generates faces, and composes skills it was never shown together." />
  <meta property="og:title" content="Aperture" />
  <meta property="og:description" content="1B parameters. $237. One architecture. Every scale." />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="/og-image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Aperture" />
  <meta name="twitter:description" content="1B parameters. $237. One architecture. Every scale." />
  <meta name="twitter:image" content="/og-image.png" />
  <title>Aperture</title>
</head>
```

Note: `/og-image.png` is a placeholder. Generate an OG image (1200x630) later or use a solid black card with the Aperture wordmark.

- [ ] **Step 2: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add index.html
git commit -m "feat: add SEO meta tags and OG properties"
```

---

## Task 4: Catch-all 404 route

**Files:**
- Create: `src/routes/$.tsx`

- [ ] **Step 1: Create the 404 route**

```typescript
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
        <p className="mb-4 font-mono text-sm text-white/30">404</p>
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-white">
          Nothing here
        </h1>
        <p className="mb-8 text-lg text-white/30">
          This path doesn't lead anywhere.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 px-6 py-3 text-sm text-white/60 transition-all hover:border-white/20 hover:bg-white/[0.03] hover:text-white/80"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Aperture
        </Link>
      </motion.div>
    </div>
  );
}
```

- [ ] **Step 2: Verify route generation**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

Expected: Build succeeds, `routeTree.gen.ts` now includes the splat route.

- [ ] **Step 3: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add src/routes/\$.tsx
git commit -m "feat: add 404 catch-all route"
```

---

## Task 5: Accessibility improvements

**Files:**
- Modify: `src/routes/__root.tsx`
- Modify: `src/index.css`
- Modify: `src/components/neural-network-bg.tsx`
- Modify: `src/components/particle-formation.tsx`

- [ ] **Step 1: Add skip-nav and reduced-motion CSS to `src/index.css`**

Append after the existing `@layer base` block:

```css
/* Skip navigation */
.skip-nav {
  position: absolute;
  top: -100%;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  padding: 0.5rem 1rem;
  background: white;
  color: black;
  border-radius: 0 0 0.5rem 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  transition: top 0.2s;
}

.skip-nav:focus {
  top: 0;
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- [ ] **Step 2: Add skip-nav link to `src/routes/__root.tsx`**

Update the RootLayout component:

```typescript
function RootLayout() {
  return (
    <div className="relative min-h-screen bg-black text-white antialiased">
      <a href="#main-content" className="skip-nav">
        Skip to content
      </a>
      <NeuralNetworkBg />
      <Navbar />
      <main id="main-content" className="relative z-10">
        <Outlet />
      </main>
    </div>
  );
}
```

- [ ] **Step 3: Add reduced-motion check to `NeuralNetworkBg`**

At the top of the `useEffect` in `src/components/neural-network-bg.tsx`, add early return:

```typescript
useEffect(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const canvas = canvasRef.current;
  // ... rest of existing code
```

- [ ] **Step 4: Add reduced-motion check to `ParticleFormation`**

At the top of the `useEffect` in `src/components/particle-formation.tsx`, add:

```typescript
useEffect(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const canvas = canvasRef.current;
  // ... rest of existing code
```

- [ ] **Step 5: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 6: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add src/index.css src/routes/__root.tsx src/components/neural-network-bg.tsx src/components/particle-formation.tsx
git commit -m "feat: add accessibility improvements — skip-nav, reduced-motion, ARIA"
```

---

## Task 6: Lazy-load heavy components

**Files:**
- Modify: `src/routes/__root.tsx`
- Modify: `src/routes/index.tsx`

- [ ] **Step 1: Lazy-load `NeuralNetworkBg` in `__root.tsx`**

Replace the static import with lazy:

```typescript
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Navbar } from "@/components/layout/navbar";

const NeuralNetworkBg = lazy(() =>
  import("@/components/neural-network-bg").then((m) => ({ default: m.NeuralNetworkBg }))
);

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <div className="relative min-h-screen bg-black text-white antialiased">
      <a href="#main-content" className="skip-nav">
        Skip to content
      </a>
      <Suspense fallback={null}>
        <NeuralNetworkBg />
      </Suspense>
      <Navbar />
      <main id="main-content" className="relative z-10">
        <Outlet />
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Lazy-load `ParticleFormation` in `index.tsx`**

Replace the static import with lazy:

```typescript
// Remove: import { ParticleFormation } from "@/components/particle-formation";
// Add:
import { Suspense, lazy } from "react";
const ParticleFormation = lazy(() =>
  import("@/components/particle-formation").then((m) => ({ default: m.ParticleFormation }))
);
```

Then wrap the usage in the hero section with Suspense:

```tsx
{/* Right \u2014 Particle Formation */}
<div className="hidden lg:col-span-5 lg:block">
  <Suspense fallback={<div className="h-[320px]" />}>
    <ParticleFormation />
  </Suspense>
</div>
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

Expected: Build succeeds with additional chunk files for lazy-loaded components.

- [ ] **Step 4: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add src/routes/__root.tsx src/routes/index.tsx
git commit -m "perf: lazy-load NeuralNetworkBg and ParticleFormation"
```

---

## Task 7: Mobile responsiveness + Navbar update

**Files:**
- Modify: `src/components/layout/navbar.tsx`
- Modify: `src/routes/index.tsx`

- [ ] **Step 1: Rewrite navbar with mobile menu and new links**

Replace `src/components/layout/navbar.tsx` entirely:

```typescript
import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Models", href: "/#models" },
  { label: "Roadmap", href: "/#roadmap" },
  { label: "Benchmarks", href: "/benchmarks" },
  { label: "Changelog", href: "/changelog" },
  { label: "About", href: "/about" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();
  const router = useRouter();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  function handleNavClick(href: string) {
    setMobileOpen(false);
    if (href.startsWith("/#")) {
      const id = href.slice(2);
      if (window.location.pathname === "/") {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      } else {
        router.navigate({ to: "/" }).then(() => {
          setTimeout(() => {
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
          }, 100);
        });
      }
    }
  }

  return (
    <>
      <motion.header
        className="fixed top-4 left-1/2 z-50 -translate-x-1/2"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Desktop nav */}
        <nav
          className={`hidden items-center gap-1 rounded-full border px-2 py-1.5 transition-all duration-500 md:flex ${
            scrolled
              ? "border-white/10 bg-black/70 shadow-2xl shadow-black/50 backdrop-blur-xl"
              : "border-white/[0.06] bg-white/[0.02] backdrop-blur-sm"
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            <span className="tracking-tight">Aperture</span>
          </Link>

          <div className="mx-1 h-4 w-px bg-white/10" />

          {navLinks.map((link) =>
            link.href.startsWith("/") && !link.href.startsWith("/#") ? (
              <Link
                key={link.label}
                to={link.href}
                className="rounded-full px-3 py-1.5 text-sm text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </Link>
            ) : (
              <button
                key={link.label}
                onClick={() => handleNavClick(link.href)}
                className="rounded-full px-3 py-1.5 text-sm text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </button>
            ),
          )}

          <div className="mx-1 h-4 w-px bg-white/10" />

          <Link
            to="/benchmarks"
            className="ml-1 flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-black transition-all hover:bg-white/90 hover:shadow-lg hover:shadow-white/10"
          >
            Explore
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </nav>

        {/* Mobile nav trigger */}
        <nav
          className={`flex items-center gap-2 rounded-full border px-2 py-1.5 transition-all duration-500 md:hidden ${
            scrolled
              ? "border-white/10 bg-black/70 shadow-2xl shadow-black/50 backdrop-blur-xl"
              : "border-white/[0.06] bg-white/[0.02] backdrop-blur-sm"
          }`}
        >
          <Link
            to="/"
            className="flex items-center rounded-full px-3 py-1.5 text-sm font-medium text-white"
          >
            Aperture
          </Link>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </motion.header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-black/95 backdrop-blur-xl md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {navLinks.map((link) =>
              link.href.startsWith("/") && !link.href.startsWith("/#") ? (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-2xl font-medium text-white/60 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              ) : (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link.href)}
                  className="text-2xl font-medium text-white/60 transition-colors hover:text-white"
                >
                  {link.label}
                </button>
              ),
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
```

- [ ] **Step 2: Add mobile-responsive fixes to `index.tsx`**

Key changes in the hero section \u2014 make the title responsive:

```tsx
{/* Change text-7xl sm:text-8xl lg:text-9xl to: */}
className="text-5xl font-bold tracking-tighter text-white sm:text-7xl lg:text-8xl xl:text-9xl"
```

Make the roadmap grid responsive:

```tsx
{/* Change grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 to: */}
className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7"
```

Make comparison cards stack on mobile:

```tsx
{/* Already grid-cols-1 lg:grid-cols-2 \u2014 this is fine */}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 4: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add src/components/layout/navbar.tsx src/routes/index.tsx
git commit -m "feat: mobile-responsive navbar with hamburger menu, add new nav links"
```

---

## Task 8: `/benchmarks` page

**Files:**
- Create: `src/routes/benchmarks.tsx`

- [ ] **Step 1: Create the benchmarks route**

```typescript
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, ScatterChart,
  Scatter, ZAxis,
} from "recharts";
import { BlurFade } from "@/components/ui/blur-fade";
import { GlowCard } from "@/components/glow-card";
import {
  aperture1BLossCurve, meridianLossCurve,
  costComparison, scalingData,
} from "@/data/benchmarks";

export const Route = createFileRoute("/benchmarks")({
  component: Benchmarks,
});

const CHART_COLORS = {
  stroke: "rgba(255, 255, 255, 0.15)",
  text: "rgba(255, 255, 255, 0.3)",
  line: "rgba(255, 255, 255, 0.8)",
  lineSecondary: "rgba(255, 255, 255, 0.4)",
  grid: "rgba(255, 255, 255, 0.04)",
  dot: "rgba(255, 255, 255, 0.9)",
  tooltipBg: "rgba(0, 0, 0, 0.9)",
  tooltipBorder: "rgba(255, 255, 255, 0.1)",
  bar: ["rgba(255, 255, 255, 0.8)", "rgba(255, 255, 255, 0.2)", "rgba(255, 255, 255, 0.1)"],
};

type LossTab = "aperture" | "meridian";

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg border px-3 py-2"
      style={{
        background: CHART_COLORS.tooltipBg,
        borderColor: CHART_COLORS.tooltipBorder,
      }}
    >
      <p className="font-mono text-xs text-white/50">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="font-mono text-sm font-semibold text-white">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

function Benchmarks() {
  const [lossTab, setLossTab] = useState<LossTab>("aperture");

  const activeLossData = lossTab === "aperture"
    ? aperture1BLossCurve
    : meridianLossCurve;

  return (
    <div className="px-6 pt-32 pb-20">
      <div className="mx-auto max-w-6xl">
        <BlurFade delay={0.1}>
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-white/30">
            Numbers, not narratives
          </p>
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-white">
            Benchmarks
          </h1>
          <p className="mb-16 max-w-2xl text-lg text-white/30">
            Every metric from real training runs. Interactive charts built from
            the same data logged in the research changelog.
          </p>
        </BlurFade>

        {/* Training Loss Curves */}
        <BlurFade delay={0.15} inView>
          <GlowCard>
            <div className="p-6 lg:p-8">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Training loss
                  </h2>
                  <p className="mt-1 text-sm text-white/30">
                    Validation loss over training steps
                  </p>
                </div>
                <div className="flex gap-1 rounded-full border border-white/[0.06] bg-white/[0.02] p-1">
                  {([
                    { key: "aperture" as const, label: "Aperture 1B" },
                    { key: "meridian" as const, label: "Meridian 50M" },
                  ]).map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setLossTab(tab.key)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                        lossTab === tab.key
                          ? "bg-white/10 text-white"
                          : "text-white/30 hover:text-white/50"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[300px] sm:h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[...activeLossData]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="step"
                      tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                      axisLine={{ stroke: CHART_COLORS.stroke }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                      axisLine={{ stroke: CHART_COLORS.stroke }}
                      tickLine={false}
                      domain={["auto", "auto"]}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="loss"
                      name="Val loss"
                      stroke={CHART_COLORS.line}
                      strokeWidth={2}
                      dot={{ fill: CHART_COLORS.dot, r: 3, strokeWidth: 0 }}
                      activeDot={{ fill: "white", r: 5, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </GlowCard>
        </BlurFade>

        {/* Cost Comparison */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <BlurFade delay={0.2} inView>
            <GlowCard>
              <div className="p-6 lg:p-8">
                <h2 className="mb-1 text-xl font-semibold text-white">
                  Training cost
                </h2>
                <p className="mb-6 text-sm text-white/30">
                  USD spent to train to convergence
                </p>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[...costComparison]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                        axisLine={{ stroke: CHART_COLORS.stroke }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                        axisLine={{ stroke: CHART_COLORS.stroke }}
                        tickLine={false}
                        tickFormatter={(v: number) => `$${v >= 1000 ? `${v / 1000}K` : v}`}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="cost" name="Cost" radius={[4, 4, 0, 0]}>
                        {costComparison.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS.bar[i]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </GlowCard>
          </BlurFade>

          {/* Scaling */}
          <BlurFade delay={0.25} inView>
            <GlowCard>
              <div className="p-6 lg:p-8">
                <h2 className="mb-1 text-xl font-semibold text-white">
                  Scaling behavior
                </h2>
                <p className="mb-6 text-sm text-white/30">
                  Validation loss vs parameter count
                </p>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                      <XAxis
                        type="number"
                        dataKey="params"
                        name="Params (M)"
                        tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                        axisLine={{ stroke: CHART_COLORS.stroke }}
                        tickLine={false}
                        tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(1)}B` : `${v}M`}
                      />
                      <YAxis
                        type="number"
                        dataKey="valLoss"
                        name="Val loss"
                        tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                        axisLine={{ stroke: CHART_COLORS.stroke }}
                        tickLine={false}
                      />
                      <ZAxis range={[60, 200]} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as typeof scalingData[number];
                          return (
                            <div
                              className="rounded-lg border px-3 py-2"
                              style={{ background: CHART_COLORS.tooltipBg, borderColor: CHART_COLORS.tooltipBorder }}
                            >
                              <p className="text-xs font-semibold text-white">{d.model}</p>
                              <p className="font-mono text-xs text-white/50">
                                {d.params >= 1000 ? `${(d.params / 1000).toFixed(2)}B` : `${d.params}M`} params
                              </p>
                              <p className="font-mono text-xs text-white/50">val {d.valLoss}</p>
                              <p className="font-mono text-xs text-white/30">{d.hardware}</p>
                            </div>
                          );
                        }}
                      />
                      <Scatter
                        data={[...scalingData]}
                        fill={CHART_COLORS.dot}
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </GlowCard>
          </BlurFade>
        </div>

        {/* Summary stats */}
        <BlurFade delay={0.3} inView>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {([
              { value: "$237", label: "Total training cost" },
              { value: "4.66", label: "Best val loss (1B)" },
              { value: "55K", label: "Tokens/sec throughput" },
              { value: "21", label: "Controlled experiments" },
            ]).map((stat) => (
              <GlowCard key={stat.label}>
                <div className="flex flex-col items-center justify-center p-6">
                  <p className="font-mono text-2xl font-bold text-white">{stat.value}</p>
                  <p className="mt-1.5 text-center text-[11px] text-white/30">{stat.label}</p>
                </div>
              </GlowCard>
            ))}
          </div>
        </BlurFade>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

Expected: Build succeeds, `/benchmarks` route added to route tree.

- [ ] **Step 3: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add src/routes/benchmarks.tsx
git commit -m "feat: add /benchmarks page with interactive loss curves, cost comparison, and scaling charts"
```

---

## Task 9: `/about` page

**Files:**
- Create: `src/routes/about.tsx`

- [ ] **Step 1: Create the about route**

```typescript
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Aperture, ArrowRight } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { GlowCard } from "@/components/glow-card";
import { milestones } from "@/data/models";

export const Route = createFileRoute("/about")({
  component: About,
});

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
    desc: "$237 for a 1B model. We don't throw compute at problems. We find the right training method and prove it cheaply before scaling.",
  },
  {
    title: "Research-first",
    desc: "Aperture is active research. Every claim has an experiment. Every experiment has a log. No marketing without metrics.",
  },
] as const;

function About() {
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
              <Aperture className="h-8 w-8 text-white/30" />
            </motion.div>
            <div>
              <h1 className="text-5xl font-bold tracking-tight text-white">
                About Aperture
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/35">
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
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">
                Thesis
              </p>
              <h2 className="mb-4 text-2xl font-semibold text-white">
                The architecture is the moat
              </h2>
              <p className="text-sm leading-relaxed text-white/35">
                Most labs scale parameters and data to brute-force capability.
                Aperture takes the opposite approach: find an architecture efficient
                enough that a single GPU and $237 produces a competitive 1B model.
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
                  <h3 className="mb-3 text-base font-semibold text-white">
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-white/35">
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
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">
                Progress
              </p>
              <div className="mb-4 flex items-baseline gap-3">
                <span className="font-mono text-4xl font-bold text-white">
                  {completed}/{total}
                </span>
                <span className="text-sm text-white/30">milestones complete</span>
              </div>
              <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  className="h-full rounded-full bg-white/30"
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
                          ? "border border-white/10 bg-white/[0.05] text-white/50"
                          : m.status === "Research"
                            ? "border border-white/[0.06] bg-white/[0.02] text-white/30"
                            : "text-white/15"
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

        {/* CTA */}
        <BlurFade delay={0.5} inView>
          <div className="mt-16 text-center">
            <p className="mb-6 text-sm text-white/30">
              See the data behind the claims.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/benchmarks"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-all hover:shadow-lg hover:shadow-white/10"
              >
                Benchmarks
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/changelog"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-6 py-3 text-sm text-white/60 transition-all hover:border-white/20 hover:bg-white/[0.03] hover:text-white/80"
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
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add src/routes/about.tsx
git commit -m "feat: add /about page with thesis, principles, and progress tracker"
```

---

## Task 10: Upgrade `/changelog` with expandable blog entries and filtering

**Files:**
- Modify: `src/routes/changelog.tsx`

- [ ] **Step 1: Rewrite changelog with track filtering and expandable narratives**

Replace `src/routes/changelog.tsx` entirely:

```typescript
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
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web
git add src/routes/changelog.tsx
git commit -m "feat: upgrade changelog with status filtering, search, and expandable research narratives"
```

---

## Task 11: Final verification

- [ ] **Step 1: Full build check**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run build
```

Expected: Clean build, no errors.

- [ ] **Step 2: Dev server check**

```bash
cd /Users/only0nehpleft/Downloads/CodeProject/Aperture_web && bun run dev
```

Manually verify:
- `/` — Landing page loads, particle formation lazy-loads
- `/benchmarks` — Charts render with real data
- `/about` — Thesis, principles, progress bar
- `/changelog` — Filters work, search works, narratives expand
- `/nonexistent` — Shows 404 page
- Mobile width — Hamburger menu appears, layout doesn't break
- Navbar shows all 5 links (Models, Roadmap, Benchmarks, Changelog, About)

- [ ] **Step 3: Commit any remaining fixes**

If any issues found during verification, fix and commit.
