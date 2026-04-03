import { useEffect, useState, type ReactNode } from "react";

interface LazyClerkProviderProps {
  children: ReactNode;
}

/**
 * Defers Clerk SDK loading so it doesn't block the initial render.
 * The app renders immediately with children; Clerk loads in the background.
 */
export function LazyClerkProvider({ children }: LazyClerkProviderProps) {
  const [clerkReady, setClerkReady] = useState(false);
  const [modules, setModules] = useState<{
    ClerkProvider: typeof import("@clerk/clerk-react")["ClerkProvider"];
    dark: typeof import("@clerk/themes")["dark"];
  } | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = () => {
      Promise.all([
        import("@clerk/clerk-react"),
        import("@clerk/themes"),
      ]).then(([clerkMod, themesMod]) => {
        if (mounted) {
          setModules({
            ClerkProvider: clerkMod.ClerkProvider,
            dark: themesMod.dark,
          });
          setClerkReady(true);
        }
      });
    };

    if ("requestIdleCallback" in window) {
      requestIdleCallback(load);
    } else {
      setTimeout(load, 100);
    }

    return () => { mounted = false; };
  }, []);

  if (!clerkReady || !modules) {
    return <>{children}</>;
  }

  const { ClerkProvider, dark } = modules;
  const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

  return (
    <ClerkProvider publishableKey={clerkKey} appearance={{ baseTheme: dark }}>
      {children}
    </ClerkProvider>
  );
}
