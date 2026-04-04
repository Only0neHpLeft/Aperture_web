import { createContext, useContext, useState, useEffect, useCallback } from "react";

export type Theme = "dark" | "light" | "midnight";

const THEME_CYCLE: readonly Theme[] = ["dark", "midnight", "light"];

interface ThemeContextValue {
  readonly theme: Theme;
  readonly toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

function isValidTheme(value: string): value is Theme {
  return value === "dark" || value === "light" || value === "midnight";
}

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const stored = localStorage.getItem("aperture-theme");
  if (stored && isValidTheme(stored)) return stored;
  return "dark";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light", "midnight");
    root.classList.add(theme);
    // midnight uses dark mode CSS variables as base
    if (theme === "midnight") root.classList.add("dark");
    localStorage.setItem("aperture-theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const idx = THEME_CYCLE.indexOf(prev);
      return THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    });
  }, []);

  return (
    <ThemeContext value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext>
  );
}
