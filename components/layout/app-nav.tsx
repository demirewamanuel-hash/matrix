"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  History,
  LayoutDashboard,
  Menu,
  Settings,
  TrendingUp,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/study", label: "Study & Practice", icon: BookOpen },
  { href: "/exam-practice", label: "Exam Practice", icon: ClipboardList },
  { href: "/progress", label: "My Progress", icon: TrendingUp },
  { href: "/history", label: "Exam History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

type NavItem = (typeof navItems)[number];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const HOVER_INTENT_MS = 180;

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function railTooltipId(href: string): string {
  return `rail-tooltip-${href.replace(/\//g, "-")}`;
}

function subscribeNoop() {
  return () => {};
}

function Brand({
  onClick,
  expanded = true,
  className,
}: {
  onClick?: () => void;
  expanded?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/dashboard"
      onClick={onClick}
      className={cn(
        "flex w-fit min-w-0 items-center gap-2.5 rounded-lg text-foreground",
        className,
        focusRing,
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <GraduationCap aria-hidden="true" className="size-5" />
      </span>

      <span
        className={cn(
          "overflow-hidden whitespace-nowrap text-base font-semibold tracking-tight transition-opacity duration-200 ease-out motion-reduce:transition-none",
          expanded ? "opacity-100" : "w-0 opacity-0",
        )}
      >
        Matric Prep
      </span>
    </Link>
  );
}

type NavListProps = {
  pathname: string;
  variant: "rail" | "drawer";
  expanded?: boolean;
  onNavigate?: () => void;
  onRailItemEnter?: (item: NavItem, element: HTMLElement) => void;
  onRailItemLeave?: (tooltipId: string) => void;
};

function NavList({
  pathname,
  variant,
  expanded = true,
  onNavigate,
  onRailItemEnter,
  onRailItemLeave,
}: NavListProps) {
  const isRail = variant === "rail";

  return (
    <ul className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActivePath(pathname, item.href);
        const tooltipId = isRail ? railTooltipId(item.href) : undefined;

        return (
          <Fragment key={item.href}>
            {item.href === "/settings" && (
              <li
                aria-hidden="true"
                className={cn("my-3 border-t border-border", isRail && "mx-1.5")}
              />
            )}

            <li>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                aria-describedby={isRail && !expanded ? tooltipId : undefined}
                onPointerEnter={
                  isRail && onRailItemEnter
                    ? (event) => {
                        if (event.pointerType === "touch") return;
                        onRailItemEnter(item, event.currentTarget);
                      }
                    : undefined
                }
                onPointerLeave={
                  isRail && onRailItemLeave
                    ? () => onRailItemLeave(railTooltipId(item.href))
                    : undefined
                }
                className={cn(
                  "group relative flex min-h-11 items-center rounded-lg py-2.5 text-sm font-medium",
                  "transition-colors duration-150",
                  focusRing,
                  isRail ? "px-1.5" : "gap-3 px-3",
                  isRail && expanded && "gap-2.5",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted hover:bg-background hover:text-foreground",
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary"
                  />
                )}

                <span
                  className={cn(
                    "flex shrink-0 items-center justify-center",
                    isRail ? "size-9" : "size-5",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "transition-colors",
                      isRail ? "size-5" : "size-[18px]",
                      active
                        ? "text-primary"
                        : "text-muted group-hover:text-foreground",
                    )}
                  />
                </span>

                <span
                  className={cn(
                    "whitespace-nowrap transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
                    isRail
                      ? "min-w-0 flex-1 overflow-hidden"
                      : "min-w-0 flex-1",
                    isRail &&
                      (expanded
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-2 opacity-0"),
                  )}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          </Fragment>
        );
      })}
    </ul>
  );
}

type RailTooltip = {
  id: string;
  label: string;
  top: number;
  left: number;
};

export function AppNav() {
  const pathname = usePathname();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const [isRailExpanded, setIsRailExpanded] = useState(false);
  const [railTooltip, setRailTooltip] = useState<RailTooltip | null>(null);

  // Portals can only render on the client; this stays false during SSR/hydration.
  const isMounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsMenuOpen(false);
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function dismissMenu() {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  }

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearHoverTimer, [clearHoverTimer]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  function handleDrawerKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;

    const container = drawerRef.current;
    if (!container) return;

    const focusable = container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const activeElement = document.activeElement;

    if (event.shiftKey) {
      if (activeElement === first || !container.contains(activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleRailPointerEnter(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;

    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      setIsRailExpanded(true);
      setRailTooltip(null);
    }, HOVER_INTENT_MS);
  }

  function handleRailPointerLeave() {
    clearHoverTimer();

    if (railRef.current?.contains(document.activeElement)) return;
    setIsRailExpanded(false);
  }

  function handleRailFocus() {
    clearHoverTimer();
    setRailTooltip(null);
    setIsRailExpanded(true);
  }

  function handleRailBlur(event: React.FocusEvent<HTMLDivElement>) {
    const nextFocus = event.relatedTarget as Node | null;

    if (nextFocus && event.currentTarget.contains(nextFocus)) return;
    if (event.currentTarget.matches(":hover")) return;

    setIsRailExpanded(false);
  }

  function handleRailItemEnter(item: NavItem, element: HTMLElement) {
    if (isRailExpanded) return;

    const rect = element.getBoundingClientRect();

    setRailTooltip({
      id: railTooltipId(item.href),
      label: item.label,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  }

  function handleRailItemLeave(tooltipId: string) {
    setRailTooltip((current) =>
      current?.id === tooltipId ? null : current,
    );
  }

  return (
    <>
      {/* Compact header for mobile and touch devices */}
      <div className="relative z-30 desktop-rail:lg:hidden">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
          <Brand onClick={closeMenu} />

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={
              isMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className={cn(
              "inline-flex size-11 shrink-0 items-center justify-center rounded-lg",
              "border border-border bg-surface text-foreground",
              "transition-colors hover:bg-background",
              focusRing,
            )}
          >
            {isMenuOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </header>
      </div>

      {/* Mobile / touch navigation drawer */}
      <div
        inert={!isMenuOpen}
        aria-hidden={!isMenuOpen}
        className={cn(
          "fixed inset-0 z-50 desktop-rail:lg:hidden",
          isMenuOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={dismissMenu}
          className={cn(
            "absolute inset-0 cursor-default bg-foreground/40 backdrop-blur-sm",
            "transition-opacity duration-200 ease-out motion-reduce:transition-none",
            isMenuOpen ? "opacity-100" : "opacity-0",
          )}
        />

        <div
          ref={drawerRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onKeyDown={handleDrawerKeyDown}
          className={cn(
            "absolute inset-y-0 left-0 flex w-[min(20rem,calc(100vw-3rem))] flex-col",
            "border-r border-border bg-surface shadow-2xl",
            "transition-transform duration-200 ease-out motion-reduce:transition-none",
            isMenuOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
            <Brand onClick={closeMenu} />

            <button
              ref={closeButtonRef}
              type="button"
              onClick={dismissMenu}
              aria-label="Close navigation menu"
              className={cn(
                "inline-flex size-11 shrink-0 items-center justify-center rounded-lg",
                "border border-border bg-surface text-foreground",
                "transition-colors hover:bg-background",
                focusRing,
              )}
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <nav
            aria-label="Main navigation"
            className="min-h-0 flex-1 overflow-y-auto p-4"
          >
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
              Navigation
            </p>

            <NavList pathname={pathname} variant="drawer" onNavigate={closeMenu} />
          </nav>
        </div>
      </div>

      {/* Desktop icon rail: reserves 72px in the layout and expands over content on hover/focus */}
      <aside className="relative z-40 hidden w-18 shrink-0 desktop-rail:lg:block">
        <div
          ref={railRef}
          data-expanded={isRailExpanded}
          onPointerEnter={handleRailPointerEnter}
          onPointerLeave={handleRailPointerLeave}
          onFocus={handleRailFocus}
          onBlur={handleRailBlur}
          className={cn(
            "sticky top-0 flex h-dvh w-18 flex-col overflow-x-hidden overflow-y-auto",
            "border-r border-border bg-surface p-3",
            "transition-[width,box-shadow] duration-200 ease-out motion-reduce:transition-none",
            isRailExpanded && "w-60 shadow-xl shadow-foreground/10",
          )}
        >
          <div className="shrink-0">
            <Brand expanded={isRailExpanded} className="px-1.5" />
          </div>

          <nav aria-label="Main navigation" className="mt-5 min-w-0">
            <p
              className={cn(
                "mb-2 whitespace-nowrap px-1.5 text-xs font-semibold uppercase tracking-wider text-muted",
                "transition-opacity duration-200 ease-out motion-reduce:transition-none",
                isRailExpanded ? "opacity-100" : "opacity-0",
              )}
            >
              Navigation
            </p>

            <NavList
              pathname={pathname}
              variant="rail"
              expanded={isRailExpanded}
              onRailItemEnter={handleRailItemEnter}
              onRailItemLeave={handleRailItemLeave}
            />
          </nav>
        </div>
      </aside>

      {/* Tooltips are portaled so the rail's scroll container never clips them */}
      {isMounted
        ? createPortal(
            <>
              {navItems.map((item) => {
                const id = railTooltipId(item.href);
                const active =
                  !isRailExpanded && railTooltip?.id === id;

                return (
                  <div
                    key={id}
                    id={id}
                    role="tooltip"
                    style={{
                      top: active ? railTooltip.top : 0,
                      left: active ? railTooltip.left : 0,
                    }}
                    className={cn(
                      "pointer-events-none fixed z-[70] -translate-y-1/2 whitespace-nowrap rounded-md",
                      "bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-lg",
                      "transition-opacity duration-100 motion-reduce:transition-none",
                      active ? "visible opacity-100" : "invisible opacity-0",
                    )}
                  >
                    {item.label}
                  </div>
                );
              })}
            </>,
            document.body,
          )
        : null}
    </>
  );
}
