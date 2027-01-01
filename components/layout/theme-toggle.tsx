"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      disabled={!mounted}
      aria-label={
        mounted ? `Switch to ${isDark ? "light" : "dark"} mode` : "Toggle theme"
      }
      title={
        mounted ? `Switch to ${isDark ? "light" : "dark"} mode` : "Toggle theme"
      }
      className="
        inline-flex size-10 shrink-0 items-center justify-center
        rounded-lg border border-border
        bg-surface text-foreground
        transition-colors duration-200
        hover:bg-background
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-accent
        disabled:cursor-not-allowed
      "
    >
      {mounted ? (
        isDark ? (
          <Sun aria-hidden="true" className="size-[18px]" />
        ) : (
          <Moon aria-hidden="true" className="size-[18px]" />
        )
      ) : (
        <span className="size-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
