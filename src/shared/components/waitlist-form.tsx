import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, AlertCircle, Loader2 } from "lucide-react";
import { useWaitlist } from "@/shared/lib/waitlist";

interface WaitlistFormProps {
  readonly placeholder?: string;
  readonly submitLabel?: string;
}

export function WaitlistForm({
  placeholder = "your@email.com",
  submitLabel = "Notify me",
}: WaitlistFormProps) {
  const { status, error, submit } = useWaitlist();
  const [email, setEmail] = useState("");

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!email.trim() || status === "submitting") return;
    await submit(email);
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-2 rounded-full border border-foreground/10 bg-foreground/[0.03] px-6 py-3"
      >
        <Check className="h-4 w-4 text-emerald-400/70" />
        <span className="text-sm text-foreground/50">You're on the list.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          disabled={status === "submitting"}
          aria-label="Email address"
          aria-invalid={status === "error"}
          className="flex-1 rounded-full border border-foreground/10 bg-foreground/[0.03] px-5 py-3 text-sm text-foreground placeholder:text-foreground/25 transition-colors focus:border-foreground/20 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={status === "submitting" || !email.trim()}
          className="flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90 hover:shadow-lg hover:shadow-foreground/10 disabled:opacity-60 disabled:pointer-events-none"
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Sending
            </>
          ) : (
            <>
              {submitLabel}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
      {status === "error" && error && (
        <p role="alert" className="flex items-center gap-1.5 px-2 text-xs text-rose-400/80">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
    </form>
  );
}
