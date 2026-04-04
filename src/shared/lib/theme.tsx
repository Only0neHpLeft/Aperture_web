import { createContext, useContext, useState, useEffect, useCallback } from "react";

export type Theme = "dark" | "light" | "cinnabar";

interface ThemeContextValue {
  readonly theme: Theme;
  readonly setTheme: (theme: Theme) => void;
  readonly toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

function isValidTheme(value: string): value is Theme {
  return value === "dark" || value === "light" || value === "cinnabar";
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
    root.classList.remove("dark", "light", "cinnabar");
    root.classList.add(theme);
    // cinnabar uses dark mode tailwind variant
    if (theme === "cinnabar") root.classList.add("dark");
    localStorage.setItem("aperture-theme", theme);
  }, [theme]);

  const setThemeValue = useCallback((t: Theme) => setTheme(t), []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return (
    <ThemeContext value={{ theme, setTheme: setThemeValue, toggleTheme }}>
      {children}
    </ThemeContext>
  );
}
