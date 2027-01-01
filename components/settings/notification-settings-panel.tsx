"use client";

import { useState } from "react";
import { Bell, BellOff, Check, Volume2 } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import {
  persistXpNotificationPreference,
  useXpNotificationPreference,
} from "@/hooks/use-xp-notification-preference";
import {
  persistXpSoundPreference,
  useXpSoundPreference,
} from "@/hooks/use-xp-sound-preference";
import {
  DEFAULT_XP_NOTIFICATION_STYLE,
  type XpNotificationStyle,
} from "@/lib/gamification/xp-notification-preference";
import { DEFAULT_XP_SOUND_ENABLED } from "@/lib/gamification/xp-sound-preference";
import { playXpSound } from "@/lib/gamification/xp-sound";
import { cn } from "@/lib/utils/cn";

const OPTIONS: {
  value: XpNotificationStyle;
  title: string;
  description: string;
  icon: typeof Bell;
  savedMessage: string;
}[] = [
  {
    value: "modal",
    title: "Modal pop-up",
    description:
      "Show a dialog whenever you earn XP, with the amount and your level progress.",
    icon: Bell,
    savedMessage: "Modal pop-ups are on.",
  },
  {
    value: "silent",
    title: "Silent",
    description:
      "Record XP without interrupting you. Your total still updates on the dashboard.",
    icon: BellOff,
    savedMessage: "Silent mode is on. XP is still recorded.",
  },
];

type StatusMessage = {
  tone: "saved" | "error";
  text: string;
};

export function NotificationSettingsPanel() {
  const { data } = useXpNotificationPreference();
  const selected = data ?? DEFAULT_XP_NOTIFICATION_STYLE;

  const { data: soundData } = useXpSoundPreference();
  const soundEnabled = soundData ?? DEFAULT_XP_SOUND_ENABLED;
  const isModal = selected === "modal";
  const canPlaySound = isModal && soundEnabled;

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<StatusMessage | null>(null);

  async function handleChange(next: XpNotificationStyle) {
    if (next === selected || isSaving) return;

    const option = OPTIONS.find((item) => item.value === next);

    setIsSaving(true);
    setMessage(null);

    try {
      await persistXpNotificationPreference(next);
      setMessage({
        tone: "saved",
        text: option?.savedMessage ?? "Notification style saved.",
      });
    } catch {
      setMessage({
        tone: "error",
        text: "Your notification preference could not be saved. Check that browser storage is available.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSoundChange(next: boolean) {
    if (next === soundEnabled || isSaving) return;

    setIsSaving(true);
    setMessage(null);

    try {
      await persistXpSoundPreference(next);
      setMessage({
        tone: "saved",
        text: next
          ? "Reward sounds are on."
          : "Reward sounds are off. XP is still recorded.",
      });
    } catch {
      setMessage({
        tone: "error",
        text: "Your sound preference could not be saved. Check that browser storage is available.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section
      aria-labelledby="notifications-heading"
      className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Bell aria-hidden="true" className="size-5" />
        </span>

        <div className="space-y-1">
          <h2
            id="notifications-heading"
            className="text-lg font-semibold text-foreground"
          >
            XP notifications
          </h2>

          <p className="text-pretty leading-7 text-muted">
            Choose how the app tells you when you earn experience points.
          </p>
        </div>
      </div>

      <fieldset disabled={isSaving} className="space-y-2">
        <legend className="sr-only">XP notification style</legend>

        <div className="grid gap-3 sm:grid-cols-2">
          {OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = selected === option.value;

            return (
              <label key={option.value} className="relative block cursor-pointer">
                <input
                  type="radio"
                  name="xp-notification-style"
                  value={option.value}
                  checked={isSelected}
                  onChange={() => void handleChange(option.value)}
                  className="peer sr-only"
                />

                <span
                  className={cn(
                    "flex h-full flex-col gap-3 rounded-xl border p-4 transition-colors",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background hover:border-muted",
                  )}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "flex size-9 items-center justify-center rounded-lg",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-surface text-muted",
                      )}
                    >
                      <Icon aria-hidden="true" className="size-4" />
                    </span>

                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-5 items-center justify-center rounded-full border",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border",
                      )}
                    >
                      {isSelected ? (
                        <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                      ) : null}
                    </span>
                  </span>

                  <span className="space-y-1">
                    <span className="block text-sm font-semibold text-foreground">
                      {option.title}
                    </span>

                    <span className="block text-xs leading-5 text-muted">
                      {option.description}
                    </span>
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-muted">
            <Volume2 aria-hidden="true" className="size-5" />
          </span>

          <div className="space-y-1">
            <p id="xp-sound-label" className="text-sm font-semibold text-foreground">
              Reward sound
            </p>

            <p id="xp-sound-hint" className="text-pretty text-xs leading-5 text-muted">
              {isModal
                ? "Play a short chime when the reward dialog opens."
                : "Silent mode never plays sounds. Switch to Modal pop-up to use reward sounds."}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => void playXpSound("reward")}
            disabled={!canPlaySound || isSaving}
            className={buttonClasses("ghost")}
          >
            <Volume2 aria-hidden="true" className="size-4" />
            Preview
            <span className="sr-only"> reward sound</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-labelledby="xp-sound-label"
            aria-describedby="xp-sound-hint"
            disabled={isSaving}
            onClick={() => void handleSoundChange(!soundEnabled)}
            className={cn(
              "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              "disabled:cursor-not-allowed disabled:opacity-50",
              soundEnabled ? "border-primary bg-primary" : "border-border bg-border/60",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "inline-block size-5 rounded-full shadow-sm transition-transform duration-200 motion-reduce:transition-none",
                soundEnabled
                  ? "translate-x-6 bg-primary-foreground"
                  : "translate-x-1 bg-surface",
              )}
            />
          </button>
        </div>
      </div>

      {isSaving ? (
        <p role="status" className="text-sm text-muted">
          Saving...
        </p>
      ) : message ? (
        <p
          role={message.tone === "error" ? "alert" : "status"}
          className={cn(
            "text-sm",
            message.tone === "error" ? "text-danger" : "text-muted",
          )}
        >
          {message.text}
        </p>
      ) : null}
    </section>
  );
}
