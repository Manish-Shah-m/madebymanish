import { useCallback, useState } from "react";

export type Theme = "light" | "dark";
const KEY = "ms-theme";

function apply(t: Theme, animate: boolean) {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-fade");
    window.setTimeout(() => root.classList.remove("theme-fade"), 500);
  }
  root.setAttribute("data-theme", t);
  root.style.colorScheme = t;
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document === "undefined"
      ? "light"
      : ((document.documentElement.getAttribute("data-theme") as Theme) ?? "light"),
  );

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* storage unavailable */
      }
      apply(next, true);
      return next;
    });
  }, []);

  return { theme, toggle };
}
