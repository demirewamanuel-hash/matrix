"use client";

import useSWR, { mutate } from "swr";

import {
  loadXpSoundPreference,
  saveXpSoundPreference,
} from "@/lib/gamification/xp-sound-preference";

export const XP_SOUND_PREFERENCE_KEY = "matric-prep:xp-sound-preference";

export function useXpSoundPreference() {
  return useSWR(XP_SOUND_PREFERENCE_KEY, loadXpSoundPreference, {
    revalidateOnFocus: false,
  });
}

export async function persistXpSoundPreference(
  enabled: boolean,
): Promise<void> {
  const saved = saveXpSoundPreference(enabled);
  await mutate(XP_SOUND_PREFERENCE_KEY, saved, { revalidate: false });
}
