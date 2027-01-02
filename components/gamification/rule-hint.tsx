"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Info } from "lucide-react";

import { cn } from "@/lib/utils/cn";

type RuleHintProps = {
  label: string;
  children: React.ReactNode;
  align?: "start" | "end";
  className?: string;
};

const PANEL_GAP = 8;
const VIEWPORT_MARGIN = 8;

/*
 * Small "why?" disclosure beside a stat. The panel is fixed-positioned so it
 * is never clipped by cards or collapsible panels, and closes on Escape,
 * outside click, scroll, or resize.
 */
export function RuleHint({
  label,
  children,
  align = "end",
  className,
}: RuleHintProps) {
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<DOMRect | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const close = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  function toggle() {
    if (isOpen) {
      close();
      return;
    }

    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;

    anchorRef.current = rect;
    setIsOpen(true);
  }

  useLayoutEffect(() => {
    if (!isOpen) return;

    const panel = panelRef.current;
    const anchor = anchorRef.current;
    if (!panel || !anchor) return;

    const width = panel.offsetWidth;
    const preferredLeft = align === "end" ? anchor.right - width : anchor.left;
    const maxLeft = Math.max(VIEWPORT_MARGIN, window.innerWidth - width - VIEWPORT_MARGIN);
    const left = Math.min(Math.max(VIEWPORT_MARGIN, preferredLeft), maxLeft);

    const height = panel.offsetHeight;
    let top = anchor.bottom + PANEL_GAP;
    if (top + height > window.innerHeight - VIEWPORT_MARGIN) {
      top = Math.max(VIEWPORT_MARGIN, anchor.top - height - PANEL_GAP);
    }

    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
  }, [isOpen, align]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close(true);
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      close();
    }

    function handleScroll(event: Event) {
      if (panelRef.current?.contains(event.target as Node)) return;
      close();
    }

    function handleResize() {
      close();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen, close]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={toggle}
        className={cn(
          "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors",
          "hover:bg-background hover:text-foreground",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          isOpen && "bg-background text-foreground",
          className,
        )}
      >
        <Info aria-hidden="true" className="size-4" />
      </button>

      {isOpen ? (
        <div
          ref={panelRef}
          id={panelId}
          role="note"
          style={{ top: 0, left: 0 }}
          className="fixed z-[60] w-72 max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-surface p-3 text-left text-xs leading-5 text-foreground shadow-xl"
        >
          {children}
        </div>
      ) : null}
    </>
  );
}
