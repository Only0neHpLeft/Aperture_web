# Aperture Web

Marketing and research site for the Aperture family of Diffusion Foundation Models.

Four models, one architecture:

- **Aperture** — language model, 1B+ parameters
- **Meridian** — Apple Silicon variant of Aperture
- **Dantian** — vision generation (face + image synthesis)
- **Qi** — voice (TTS + ASR), dual pipeline

## Stack

- Vite 8 + React 19 + TypeScript
- TanStack Router (file-based routes, lazy chunks)
- Tailwind CSS v4 + shadcn/ui preset
- Framer Motion, Recharts, Lucide icons
- Clerk (lazy, scoped to `/playground` only)
- Zustand for playground state

Pure frontend. No backend. Playground runs an in-browser mock engine — swap `src/features/playground/lib/inference-client.ts` when a real inference endpoint is ready.

## Routes

| Path          | Purpose                                                |
|---------------|--------------------------------------------------------|
| `/`           | Landing — hero, models, comparison, roadmap, results   |
| `/playground` | Auth-gated chat UI, all models (mock responses today)  |
| `/benchmarks` | Loss curves, cost comparison, scaling charts           |
| `/changelog`  | Research log                                           |
| `/blog`       | Long-form technical writeups                           |
| `/docs`       | Model cards, API reference (sidebar layout)            |
| `/tiers`      | Pricing                                                |
| `/status`     | Availability                                           |
| `/about`      | Team + mission                                         |
| `/faq`        | Common questions                                       |
| `/privacy` `/terms` `/cookies` | Legal                                 |

## Development

```bash
bun install
bun run dev         # http://localhost:5173
```

Other scripts:

```bash
bun run build       # typecheck + production build
bun run preview     # serve the production build on :4173
bun run lint        # eslint
bun run test        # vitest watch
bun run test:run    # vitest single run
bun run lighthouse  # lighthouse report against the preview server
```

## Environment

Copy `.env.example` to `.env.local` and fill in:

- `VITE_CLERK_PUBLISHABLE_KEY` — required for the playground auth gate
- `VITE_WAITLIST_ENDPOINT` — POST endpoint that accepts `{ "email": string }` (Resend broadcast, Loops, ConvertKit, Formspree)

## Conventions

- Package manager: **bun** (never npm)
- Icons: **Lucide** only — no emojis anywhere
- Many small files. High cohesion, low coupling.
- Immutable data — spread, don't mutate.

## License

Proprietary. All rights reserved.
