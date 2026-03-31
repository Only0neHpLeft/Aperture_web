import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Loader2, Eye, EyeOff } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { GlowCard } from "@/components/glow-card";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/signin")({
  component: SignIn,
});

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

type Mode = "signin" | "register";

function SignIn() {
  const { data: session, isPending } = authClient.useSession();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-foreground/30" />
      </div>
    );
  }

  if (session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6">
        <BlurFade delay={0.1}>
          <div className="text-center">
            <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground">
              Already signed in
            </h1>
            <p className="mb-6 text-sm text-foreground/30">
              as {session.user.name ?? session.user.email ?? "User"}
            </p>
            <div className="flex justify-center gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/[0.08] px-5 py-2.5 text-sm text-foreground/50 transition-all hover:border-foreground/15 hover:text-foreground/70"
              >
                <ArrowLeft className="h-4 w-4" />
                Home
              </Link>
              <button
                onClick={async () => {
                  await authClient.signOut();
                  navigate({ to: "/" });
                }}
                className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-all hover:bg-foreground/90"
              >
                Sign Out
              </button>
            </div>
          </div>
        </BlurFade>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        const result = await authClient.signUp.email({
          email,
          password,
          name: name || "User",
        });
        if (result.error) {
          setError(result.error.message ?? "Registration failed");
        }
      } else {
        const result = await authClient.signIn.email({
          email,
          password,
        });
        if (result.error) {
          setError(result.error.message ?? "Invalid credentials");
        }
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <BlurFade delay={0.1}>
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-3xl font-bold tracking-tight text-foreground">
              {mode === "signin" ? "Sign in" : "Create account"}
            </h1>
            <p className="text-sm text-foreground/30">
              {mode === "signin"
                ? "Welcome back."
                : "Get started with Aperture."}
            </p>
          </div>
        </BlurFade>

        <BlurFade delay={0.15}>
          <GlowCard>
            <div className="p-6">
              {/* GitHub OAuth */}
              <motion.button
                onClick={() =>
                  authClient.signIn.social({
                    provider: "github",
                    callbackURL: "/",
                  })
                }
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-foreground/[0.06] bg-foreground/[0.03] px-4 py-3 text-sm font-medium text-foreground transition-all hover:border-foreground/[0.12] hover:bg-foreground/[0.06]"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                <GithubIcon className="h-5 w-5" />
                Continue with GitHub
              </motion.button>

              {/* Divider */}
              <div className="flex items-center gap-3 py-4">
                <div className="h-px flex-1 bg-foreground/[0.06]" />
                <span className="text-[11px] uppercase tracking-wider text-foreground/20">
                  or
                </span>
                <div className="h-px flex-1 bg-foreground/[0.06]" />
              </div>

              {/* Email/Password Form */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                {mode === "register" && (
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    className="w-full rounded-xl border border-foreground/[0.06] bg-foreground/[0.03] px-4 py-3 text-sm text-foreground placeholder:text-foreground/20 focus:border-foreground/15 focus:outline-none"
                  />
                )}

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="w-full rounded-xl border border-foreground/[0.06] bg-foreground/[0.03] px-4 py-3 text-sm text-foreground placeholder:text-foreground/20 focus:border-foreground/15 focus:outline-none"
                />

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                    minLength={8}
                    className="w-full rounded-xl border border-foreground/[0.06] bg-foreground/[0.03] px-4 py-3 pr-10 text-sm text-foreground placeholder:text-foreground/20 focus:border-foreground/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/20 hover:text-foreground/40"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {error && (
                  <p className="text-xs text-red-400">{error}</p>
                )}

                <motion.button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-foreground px-4 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90 disabled:opacity-50"
                  whileHover={loading ? {} : { y: -1 }}
                  whileTap={loading ? {} : { scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === "signin" ? "Sign In" : "Create Account"}
                </motion.button>
              </form>

              {/* Toggle mode */}
              <p className="mt-4 text-center text-xs text-foreground/25">
                {mode === "signin" ? (
                  <>
                    No account?{" "}
                    <button
                      onClick={() => { setMode("register"); setError(""); }}
                      className="text-foreground/50 underline underline-offset-2 hover:text-foreground/70"
                    >
                      Create one
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      onClick={() => { setMode("signin"); setError(""); }}
                      className="text-foreground/50 underline underline-offset-2 hover:text-foreground/70"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </div>
          </GlowCard>
        </BlurFade>

        <BlurFade delay={0.2}>
          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-foreground/25 transition-colors hover:text-foreground/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
          </div>
        </BlurFade>
      </div>
    </div>
  );
}
