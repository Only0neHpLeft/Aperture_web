import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/auth/callback")({
  component: AuthCallback,
});

function AuthCallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-foreground/30">Signing in...</p>
    </div>
  );
}
