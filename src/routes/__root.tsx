import { createRootRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Navbar } from "@/shared/layout/navbar";

const NeuralNetworkBg = lazy(() =>
  import("@/shared/components/neural-network-bg").then((m) => ({ default: m.NeuralNetworkBg }))
);

const CookieConsent = lazy(() =>
  import("@/shared/components/cookie-consent").then((m) => ({ default: m.CookieConsent }))
);

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isPlayground = pathname.startsWith("/playground");
  const isLive = pathname.startsWith("/live");
  const hideChrome = isPlayground || isLive;

  return (
    <div className="relative min-h-screen bg-background text-foreground antialiased">
      {!hideChrome && (
        <>
          <a href="#main-content" className="skip-nav">
            Skip to content
          </a>
          <Suspense fallback={null}>
            <NeuralNetworkBg />
          </Suspense>
        </>
      )}
      {!isPlayground && <Navbar />}
      <main
        id={hideChrome ? undefined : "main-content"}
        className={hideChrome ? "" : "relative z-10"}
      >
        <Outlet />
      </main>
      {!hideChrome && (
        <Suspense fallback={null}>
          <CookieConsent />
        </Suspense>
      )}
    </div>
  );
}
