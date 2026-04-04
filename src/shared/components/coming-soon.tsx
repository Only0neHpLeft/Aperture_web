import { Link } from "@tanstack/react-router";
import { ArrowLeft, Clock } from "lucide-react";

interface ComingSoonProps {
  readonly title: string;
  readonly desc: string;
}

export function ComingSoon({ title, desc }: ComingSoonProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="text-center animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-foreground/[0.06] bg-foreground/[0.02] px-4 py-1.5">
          <Clock className="h-3.5 w-3.5 text-foreground/30" />
          <span className="text-xs font-medium text-foreground/30">Coming soon</span>
        </div>
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mx-auto mb-8 max-w-md text-lg text-foreground/30">
          {desc}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-foreground/10 px-6 py-3 text-sm text-foreground/60 transition-all hover:border-foreground/20 hover:bg-foreground/[0.03] hover:text-foreground/80"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Aperture
        </Link>
      </div>
    </div>
  );
}
