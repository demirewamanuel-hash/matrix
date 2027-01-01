"use client";

import katex from "katex";
import { useEffect, useRef } from "react";

type MathTextProps = {
  tex: string;
  display?: boolean;
  className?: string;
};

export function MathText({ tex, display = false, className }: MathTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    try {
      katex.render(tex, container, {
        displayMode: display,
        throwOnError: false,
        strict: "ignore",
        trust: false,
        output: "htmlAndMathml",
        maxExpand: 1000,
        maxSize: 20,
      });
    } catch {
      container.textContent = tex;
    }
  }, [tex, display]);

  return (
    <span
      ref={containerRef}
      role="math"
      aria-label={tex}
      className={[
        display
          ? "block max-w-full overflow-x-auto overflow-y-hidden py-2 text-center"
          : "inline-block max-w-full align-middle",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
