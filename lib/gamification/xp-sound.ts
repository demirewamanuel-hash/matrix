/*
 * Reward sounds are synthesised with the Web Audio API so the app ships no
 * audio files. Every entry point is fire-and-forget: blocked or unavailable
 * audio must never interrupt the XP reward flow.
 */
export type XpSoundKind = "reward" | "levelUp";

type ChimeNote = {
  frequency: number;
  start: number;
  duration: number;
  level: number;
};

/* Rising perfect fifth: bright enough to notice, short enough not to nag. */
const REWARD_CHIME: readonly ChimeNote[] = [
  { frequency: 783.99, start: 0, duration: 0.24, level: 0.16 },
  { frequency: 1046.5, start: 0.1, duration: 0.42, level: 0.14 },
];

/* Ascending C major arpeggio that lands on an octave and holds. */
const LEVEL_UP_CHIME: readonly ChimeNote[] = [
  { frequency: 523.25, start: 0, duration: 0.2, level: 0.13 },
  { frequency: 659.25, start: 0.1, duration: 0.2, level: 0.13 },
  { frequency: 783.99, start: 0.2, duration: 0.24, level: 0.14 },
  { frequency: 1046.5, start: 0.34, duration: 0.6, level: 0.16 },
  { frequency: 1567.98, start: 0.34, duration: 0.6, level: 0.05 },
];

type WebkitAudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  const audioWindow = window as WebkitAudioWindow;
  const AudioContextConstructor =
    typeof AudioContext === "undefined"
      ? audioWindow.webkitAudioContext
      : AudioContext;

  if (!AudioContextConstructor) return null;

  if (!sharedContext || sharedContext.state === "closed") {
    sharedContext = new AudioContextConstructor();
  }

  return sharedContext;
}

function scheduleNote(
  context: AudioContext,
  note: ChimeNote,
  startAt: number,
): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  const noteStart = startAt + note.start;
  const noteEnd = noteStart + note.duration;

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(note.frequency, noteStart);

  gain.gain.setValueAtTime(0, noteStart);
  gain.gain.linearRampToValueAtTime(note.level, noteStart + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);

  oscillator.connect(gain).connect(context.destination);

  oscillator.start(noteStart);
  oscillator.stop(noteEnd + 0.02);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}

export async function playXpSound(kind: XpSoundKind = "reward"): Promise<void> {
  try {
    const context = getAudioContext();
    if (!context) return;

    if (context.state === "suspended") {
      await context.resume();
    }
    if (context.state !== "running") return;

    const notes = kind === "levelUp" ? LEVEL_UP_CHIME : REWARD_CHIME;
    const startAt = context.currentTime + 0.02;

    for (const note of notes) {
      scheduleNote(context, note, startAt);
    }
  } catch {
    /* Audio is a progressive enhancement. */
  }
}
