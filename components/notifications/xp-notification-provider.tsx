"use client";

import { useEffect, useState } from "react";

import { XpRewardDialog } from "@/components/notifications/xp-reward-dialog";
import {
  subscribeToXpAwards,
  type XpAwardNotice,
} from "@/lib/gamification/xp-award";
import { loadXpNotificationPreference } from "@/lib/gamification/xp-notification-preference";
import { loadXpSoundPreference } from "@/lib/gamification/xp-sound-preference";
import { playXpSound } from "@/lib/gamification/xp-sound";

type XpNotificationProviderProps = {
  children: React.ReactNode;
};

export function XpNotificationProvider({
  children,
}: XpNotificationProviderProps) {
  const [queue, setQueue] = useState<XpAwardNotice[]>([]);

  useEffect(
    () =>
      subscribeToXpAwards((notice) => {
        if (loadXpNotificationPreference() !== "modal") return;

        // Fired from the award event, not a render effect, so the chime plays once per award.
        if (loadXpSoundPreference()) {
          void playXpSound(notice.leveledUp ? "levelUp" : "reward");
        }

        setQueue((current) => [...current, notice]);
      }),
    [],
  );

  const current = queue[0] ?? null;

  function dismissCurrent() {
    setQueue((current) => current.slice(1));
  }

  return (
    <>
      {children}

      {current ? (
        <XpRewardDialog
          key={current.id}
          notice={current}
          onDismiss={dismissCurrent}
        />
      ) : null}
    </>
  );
}
