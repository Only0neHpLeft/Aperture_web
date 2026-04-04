import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronDown } from "lucide-react";

interface FaqItem {
  readonly q: string;
  readonly a: string;
}

const faqs: readonly FaqItem[] = [
  {
    q: "What is a Diffusion Foundation Model?",
    a: "Unlike autoregressive models that generate text left-to-right, DFMs start from noise and refine all positions simultaneously. Each denoising step sharpens the entire output, allowing the model to revise early decisions based on later context. This enables parallel generation and fixed memory per step regardless of sequence length.",
  },
  {
    q: "How is Aperture different from GPT, Llama, or other LLMs?",
    a: "Aperture uses diffusion-based generation instead of autoregressive next-token prediction. This means fundamentally different inference characteristics: no KV-cache scaling, bidirectional context at every step, and the ability to revise earlier tokens. The models are also trained from scratch — no fine-tuning of existing weights.",
  },
  {
    q: "What models are available?",
    a: "Aperture (text generation, 1B+), Meridian (Aperture on CPU/Apple Silicon), Dantian (vision and face synthesis), and Qi (text-to-speech, currently in research). All share the same core architecture with purpose-built heads for each modality.",
  },
  {
    q: "Can I run Aperture on my own hardware?",
    a: "Meridian is specifically designed for consumer hardware — it trains and runs on Apple Silicon MacBooks with no cloud dependency. The full Aperture model requires a datacenter GPU (B300/H100 class) for training, but inference requirements are lower.",
  },
  {
    q: "How much did it cost to train?",
    a: "The 1B Aperture model was trained for ~$250 total on a single GPU. This includes all three training phases (structure, tool-use, recursive reasoning). We optimize for efficiency, not brute-force compute.",
  },
  {
    q: "Is Aperture open source?",
    a: "Not currently. The architecture and training methods are proprietary. We may open-source specific components in the future, but the core technology remains closed for now.",
  },
  {
    q: "What are the tier plans?",
    a: "Free tier gives access to Dantian and Qi with limited daily usage. Pro tier unlocks all models with higher rate limits. Max tier provides unlimited access with dedicated capacity. See the Pricing page for details.",
  },
  {
    q: "Can I use Aperture for commercial purposes?",
    a: "Yes, under the Pro and Max tiers. Content you generate is yours. The underlying models and architecture remain our intellectual property. See our Terms of Service for full details.",
  },
  {
    q: "What data do you collect?",
    a: "Minimal. Anonymous analytics (page views, device type), essential cookies (theme preference), and waitlist emails if you opt in. Playground prompts are processed in-memory and not stored. See our Privacy Policy for details.",
  },
  {
    q: "How do I get in touch?",
    a: "For general inquiries, use the waitlist form on the homepage. For legal or privacy matters, see the contact emails in our Privacy Policy and Terms of Service.",
  },
];

function FaqAccordion({ item }: { readonly item: FaqItem }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-foreground/[0.04]">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-5 text-left transition-colors hover:text-foreground"
      >
        <span className="pr-4 text-base font-medium text-foreground/70">
          {item.q}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-foreground/25 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-200 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <p className="pb-5 text-sm leading-relaxed text-foreground/35">
            {item.a}
          </p>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  return (
    <div className="min-h-screen px-6 pt-32 pb-24">
      <div className="mx-auto max-w-2xl animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-foreground/30 transition-colors hover:text-foreground/60"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>

        <h1 className="mb-2 text-4xl font-bold tracking-tight text-foreground">
          FAQ
        </h1>
        <p className="mb-12 text-sm text-foreground/25">
          Frequently asked questions about Aperture and its models.
        </p>

        <div className="border-t border-foreground/[0.04]">
          {faqs.map((item) => (
            <FaqAccordion key={item.q} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
