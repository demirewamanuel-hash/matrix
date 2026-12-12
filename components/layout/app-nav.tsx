"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import { BookOpen, ClipboardList, GraduationCap, History, LayoutDashboard, Menu, Settings, TrendingUp, X } from "lucide-react";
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

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-lg font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <GraduationCap aria-hidden className="size-5" />
      </span>
      <span>Matric Prep</span>
    </Link>
  );
}

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActivePath(pathname, item.href);
        return (
          <Fragment key={item.href}>
            {item.href === "/settings" ? <li aria-hidden="true" className="my-3 border-t border-border" /> : null}
            <li>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  active ? "bg-primary/10 text-primary" : "text-muted hover:bg-background hover:text-foreground",
                )}
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                {item.label}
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

  return (
    <>
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="sr-only">{isMenuOpen ? "Close menu" : "Open menu"}</span>
          {isMenuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        </button>
      </div>

      {isMenuOpen ? (
        <nav id="mobile-navigation" aria-label="Main" className="border-b border-border bg-surface p-3 lg:hidden">
          <NavList pathname={pathname} onNavigate={() => setIsMenuOpen(false)} />
        </nav>
      ) : null}

      <aside className="hidden w-64 shrink-0 flex-col gap-8 border-r border-border bg-surface p-5 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <Brand />
        <nav aria-label="Main">
          <NavList pathname={pathname} />
        </nav>
      </aside>
    </>
  );
}
