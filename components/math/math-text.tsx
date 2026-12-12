"use client";

import katex from "katex";
import { useEffect, useRef } from "react";

type MathTextProps = {
  tex: string;
  display?: boolean;
};

export function MathText({ tex, display = false }: MathTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    katex.render(tex, container, {
      displayMode: display,
      throwOnError: false,
      strict: "ignore",
    });
  }, [tex, display]);

  return (
    <span
      ref={containerRef}
      role="math"
      aria-label={tex}
      className={display ? "block max-w-full overflow-x-auto py-1 text-center" : undefined}
    />
  );
}
