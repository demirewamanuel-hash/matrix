"use client";

import { useEffect, useId, useRef } from "react";
import { Award, X, Zap } from "lucide-react";

import { Meter } from "@/components/dashboard/meter";
import { buttonClasses } from "@/components/ui/button";
import type { XpAwardNotice } from "@/lib/gamification/xp-award";

type XpRewardDialogProps = {
  notice: XpAwardNotice;
  onDismiss: () => void;
};

function formatXp(value: number): string {
  return value.toLocaleString("en-GB");
}

export function XpRewardDialog({ notice, onDismiss }: XpRewardDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  const nextLevel = notice.level.level + 1;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onDismiss();
        }
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-foreground/40 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-5 sm:p-6">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close XP notification"
          className="absolute right-3 top-3 inline-flex size-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <X aria-hidden="true" className="size-5" />
        </button>

        {/* Reward heading */}
        <div className="flex items-center gap-2.5 pr-12">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <Zap aria-hidden="true" className="size-5" />
          </span>

          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            XP earned
          </p>
        </div>

        {/* XP amount */}
        <p className="mt-5 flex items-baseline gap-1.5">
          <span className="text-5xl font-semibold leading-none tracking-tight tabular-nums text-accent">
            +{formatXp(notice.amount)}
          </span>
          <span className="text-lg font-semibold text-foreground">XP</span>
        </p>

        <div className="mt-4 space-y-1">
          <h2 id={titleId} className="text-lg font-semibold text-foreground">
            {notice.title}
            <span className="sr-only">
              . You earned {formatXp(notice.amount)} experience points.
            </span>
          </h2>

          <p id={descriptionId} className="text-pretty text-sm leading-6 text-muted">
            {notice.context}
          </p>
        </div>

        {/* Breakdown for combined awards */}
        {notice.lines.length > 1 ? (
          <ul className="mt-5 divide-y divide-border rounded-xl border border-border bg-background px-4">
            {notice.lines.map((line) => (
              <li
                key={line.kind}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <span className="text-muted">{line.label}</span>
                <span className="font-semibold tabular-nums text-foreground">
                  +{formatXp(line.amount)} XP
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        {/* Level up notice */}
        {notice.leveledUp ? (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-accent/30 bg-accent/10 p-3.5">
            <Award aria-hidden="true" className="size-5 shrink-0 text-accent" />
            <p className="text-sm font-semibold leading-5 text-foreground">
              Level up! You reached Level {notice.level.level}
              <span className="font-normal text-muted">
                {" "}
                · {notice.level.title}
              </span>
            </p>
          </div>
        ) : null}

        {/* Level progress */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-foreground">
              Level {notice.level.level} · {notice.level.title}
            </span>

            <span className="tabular-nums text-muted">
              {formatXp(notice.level.xpIntoLevel)} /{" "}
              {formatXp(notice.level.xpForNextLevel)} XP
            </span>
          </div>

          <Meter
            value={notice.level.progressPercent}
            label={`Progress to level ${nextLevel}`}
            valueText={`${notice.level.xpIntoLevel} of ${notice.level.xpForNextLevel} XP toward level ${nextLevel}`}
          />

          <p className="text-xs leading-5 text-muted">
            {formatXp(notice.level.xpToNextLevel)} XP to level {nextLevel}
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          autoFocus
          className={buttonClasses("primary", "mt-6 w-full")}
        >
          Continue
        </button>
      </div>
    </dialog>
  );
}
