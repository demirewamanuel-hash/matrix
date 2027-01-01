"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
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

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/dashboard"
      onClick={onClick}
      className="inline-flex w-fit items-center gap-2.5 rounded-lg text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <GraduationCap aria-hidden="true" className="size-5" />
      </span>

      <span className="text-base font-semibold tracking-tight">
        Matric Prep
      </span>
    </Link>
  );
}

function NavList({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <ul className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActivePath(pathname, item.href);

        return (
          <Fragment key={item.href}>
            {item.href === "/settings" && (
              <li aria-hidden="true" className="my-3 border-t border-border" />
            )}

            <li>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                  "transition-colors duration-150",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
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

                <Icon
                  aria-hidden="true"
                  className={cn(
                    "size-[18px] shrink-0 transition-colors",
                    active
                      ? "text-primary"
                      : "text-muted group-hover:text-foreground",
                  )}
                />

                <span>{item.label}</span>
              </Link>
            </li>
          </Fragment>
        );
      })}
    </ul>
  );
}

export function AppNav() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsMenuOpen(false);
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  useEffect(() => {
    if (!isMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <>
      {/* Mobile navigation */}
      <div className="relative z-30 lg:hidden">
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
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            )}
          >
            {isMenuOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </header>

        {isMenuOpen ? (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={closeMenu}
            className="fixed inset-0 top-16 z-0 cursor-default bg-foreground/30"
          />
        ) : null}

        <nav
          id="mobile-navigation"
          aria-label="Main navigation"
          hidden={!isMenuOpen}
          className="absolute inset-x-0 top-full z-10 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-surface p-4 shadow-lg"
        >
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Navigation
          </p>

          <NavList pathname={pathname} onNavigate={closeMenu} />
        </nav>
      </div>

      {/* Desktop sidebar: the column fills the full page height while its content sticks to the viewport */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">
        <div className="sticky top-0 flex h-dvh flex-col gap-8 overflow-y-auto p-5">
          <Brand />

          <nav aria-label="Main navigation">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
              Navigation
            </p>

            <NavList pathname={pathname} />
          </nav>
        </div>
      </aside>
    </>
  );
}
