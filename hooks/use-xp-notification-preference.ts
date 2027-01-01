"use client";

import useSWR, { mutate } from "swr";

import {
  loadXpNotificationPreference,
  saveXpNotificationPreference,
  type XpNotificationStyle,
} from "@/lib/gamification/xp-notification-preference";

export const XP_NOTIFICATION_PREFERENCE_KEY =
  "matric-prep:xp-notification-preference";

export function useXpNotificationPreference() {
  return useSWR(XP_NOTIFICATION_PREFERENCE_KEY, loadXpNotificationPreference, {
    revalidateOnFocus: false,
  });
}

export async function persistXpNotificationPreference(
  style: XpNotificationStyle,
): Promise<void> {
  const saved = saveXpNotificationPreference(style);
  await mutate(XP_NOTIFICATION_PREFERENCE_KEY, saved, { revalidate: false });
}
