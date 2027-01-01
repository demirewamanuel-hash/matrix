"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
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

const CELEBRATION_COLORS = [
  "var(--accent)",
  "var(--primary)",
  "var(--success)",
  "var(--accent)",
] as const;

const CELEBRATION_PARTICLES = Array.from({ length: 18 }, (_, index) => {
  const angle = (index / 18) * Math.PI * 2;
  const reach = index % 2 === 0 ? 108 : 68;

  return {
    id: index,
    dx: Math.round(Math.cos(angle) * reach),
    dy: Math.round(Math.sin(angle) * reach * 0.5),
    rotation: (index % 2 === 0 ? 1 : -1) * (140 + index * 12),
    delay: (index % 3) * 40,
    color: CELEBRATION_COLORS[index % CELEBRATION_COLORS.length],
    round: index % 3 === 0,
  };
});

function LevelUpCelebration({ level, title }: { level: number; title: string }) {
  return (
    <div className="relative mt-5 overflow-hidden rounded-xl border border-accent/30 bg-accent/10">
      <div
        aria-hidden="true"
        className="xp-confetti pointer-events-none absolute inset-0"
      >
        {CELEBRATION_PARTICLES.map((particle) => {
          const width = particle.round ? 7 : 9;
          const height = particle.round ? 7 : 5 + (particle.id % 3) * 2;

          return (
            <span
              key={particle.id}
              className={`xp-confetti-piece absolute left-1/2 top-1/2 ${
                particle.round ? "rounded-full" : "rounded-[2px]"
              }`}
              style={
                {
                  width,
                  height,
                  marginLeft: -width / 2,
                  marginTop: -height / 2,
                  backgroundColor: particle.color,
                  "--xp-dx": `${particle.dx}px`,
                  "--xp-dy": `${particle.dy}px`,
                  "--xp-rotation": `${particle.rotation}deg`,
                  "--xp-delay": `${particle.delay}ms`,
                } as CSSProperties
              }
            />
          );
        })}
      </div>

      <div className="relative flex items-center gap-3.5 p-4">
        <span className="relative flex size-11 shrink-0 items-center justify-center">
          <span
            aria-hidden="true"
            className="xp-level-halo pointer-events-none absolute inset-0 rounded-full border-2 border-accent"
          />
          <span
            aria-hidden="true"
            className="xp-level-halo pointer-events-none absolute inset-0 rounded-full border-2 border-primary"
            style={{ animationDelay: "280ms" }}
          />
          <span className="xp-level-badge flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25">
            <Award aria-hidden="true" className="size-6" />
          </span>
        </span>

        <div className="min-w-0 space-y-0.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Level up
          </p>
          <p className="text-base font-semibold leading-6 text-foreground">
            Level {level}
            <span className="font-normal text-muted"> · {title}</span>
          </p>
        </div>
      </div>
    </div>
  );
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
      <div className="xp-dialog-content relative p-5 sm:p-6">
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

        {/* Level up celebration */}
        {notice.leveledUp ? (
          <LevelUpCelebration
            level={notice.level.level}
            title={notice.level.title}
          />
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
