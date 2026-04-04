import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

interface LegalSection {
  readonly title: string;
  readonly content: string;
}

interface LegalPageProps {
  readonly title: string;
  readonly lastUpdated: string;
  readonly sections: readonly LegalSection[];
}

export function LegalPage({ title, lastUpdated, sections }: LegalPageProps) {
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
          {title}
        </h1>
        <p className="mb-12 text-sm text-foreground/25">
          Last updated: {lastUpdated}
        </p>

        <div className="flex flex-col gap-10">
          {sections.map((section, i) => (
            <div key={i}>
              <h2 className="mb-3 text-lg font-semibold text-foreground/80">
                {section.title}
              </h2>
              <p className="text-sm leading-relaxed text-foreground/40 whitespace-pre-line">
                {section.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
