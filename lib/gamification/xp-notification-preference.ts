import { z } from "zod";

/*
 * Mirrors the goal-targets repository: one versioned localStorage key,
 * validated on read so missing or damaged records fall back to the default.
 */
const STORAGE_KEY = "matric-prep:xp-notification-style:v1";

export const XP_NOTIFICATION_STYLES = ["modal", "silent"] as const;
export type XpNotificationStyle = (typeof XP_NOTIFICATION_STYLES)[number];

export const DEFAULT_XP_NOTIFICATION_STYLE: XpNotificationStyle = "modal";

const xpNotificationStyleSchema = z.enum(XP_NOTIFICATION_STYLES);

export class XpNotificationPreferenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "XpNotificationPreferenceError";
  }
}

export function loadXpNotificationPreference(): XpNotificationStyle {
  if (typeof window === "undefined") return DEFAULT_XP_NOTIFICATION_STYLE;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_XP_NOTIFICATION_STYLE;

    const parsed = xpNotificationStyleSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_XP_NOTIFICATION_STYLE;
  } catch {
    return DEFAULT_XP_NOTIFICATION_STYLE;
  }
}

export function saveXpNotificationPreference(
  style: XpNotificationStyle,
): XpNotificationStyle {
  const parsed = xpNotificationStyleSchema.safeParse(style);
  if (!parsed.success) {
    throw new XpNotificationPreferenceError(
      "That notification style is not valid.",
    );
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
  } catch {
    throw new XpNotificationPreferenceError(
      "Your notification preference could not be saved. Check that browser storage is available.",
    );
  }

  return parsed.data;
}
