"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cx } from "@/lib/format";

export type Theme = "dark" | "light";

/** Dark / light switch. The choice is stored in a cookie so the server renders the right theme (no flash). */
export function ThemeToggle({ className, label, small = false }: { className?: string; label?: boolean; small?: boolean }) {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the attribute the server rendered
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add("theme-transition");
    root.dataset.theme = next;
    root.style.colorScheme = next;
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
    setTheme(next);
    window.setTimeout(() => root.classList.remove("theme-transition"), 400);
  };

  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={cx("relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-line text-muted transition hover:text-ink", small ? "size-8" : "size-10", label && "w-auto gap-2 px-3 sm:flex", className)}
    >
      <Sun className={cx("size-4 transition duration-500", isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100")} />
      <Moon className={cx("absolute size-4 transition duration-500", isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0")} />
    </button>
  );
}
