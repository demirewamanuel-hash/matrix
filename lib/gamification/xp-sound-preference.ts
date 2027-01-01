import { z } from "zod";

/*
 * Mirrors the XP notification preference: one versioned localStorage key,
 * validated on read so missing or damaged records fall back to the default.
 */
const STORAGE_KEY = "matric-prep:xp-sound:v1";

export const DEFAULT_XP_SOUND_ENABLED = true;

const xpSoundPreferenceSchema = z.boolean();

export class XpSoundPreferenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "XpSoundPreferenceError";
  }
}

export function loadXpSoundPreference(): boolean {
  if (typeof window === "undefined") return DEFAULT_XP_SOUND_ENABLED;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_XP_SOUND_ENABLED;

    const parsed = xpSoundPreferenceSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_XP_SOUND_ENABLED;
  } catch {
    return DEFAULT_XP_SOUND_ENABLED;
  }
}

export function saveXpSoundPreference(enabled: boolean): boolean {
  const parsed = xpSoundPreferenceSchema.safeParse(enabled);
  if (!parsed.success) {
    throw new XpSoundPreferenceError("That sound setting is not valid.");
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
  } catch {
    throw new XpSoundPreferenceError(
      "Your sound preference could not be saved. Check that browser storage is available.",
    );
  }

  return parsed.data;
}
