import { createRootRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Navbar } from "@/components/layout/navbar";
import { CookieConsent } from "@/components/cookie-consent";

const NeuralNetworkBg = lazy(() =>
  import("@/components/neural-network-bg").then((m) => ({ default: m.NeuralNetworkBg }))
);

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isPlayground = pathname.startsWith("/playground");

  return (
    <div className="relative min-h-screen bg-background text-foreground antialiased">
      {!isPlayground && (
        <>
          <a href="#main-content" className="skip-nav">
            Skip to content
          </a>
          <Suspense fallback={null}>
            <NeuralNetworkBg />
          </Suspense>
          <Navbar />
        </>
      )}
      <main
        id={isPlayground ? undefined : "main-content"}
        className={isPlayground ? "" : "relative z-10"}
      >
        <Outlet />
      </main>
      {!isPlayground && <CookieConsent />}
    </div>
  );
}
