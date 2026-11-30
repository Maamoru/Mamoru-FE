export type SfxKey =
  | "countdown"
  | "start"
  | "success"
  | "wrong"
  | "pour"
  | "eat"
  | "eat-meat"
  | "eat-water"
  | "eat-banana"
  | "eat-leaf"
  | "train"
  | "train-horn"
  | "victory";

export type VoiceoverKey =
  | "teaji-1"
  | "teaji-2"
  | "teaji-3"
  | "feed-1"
  | "feed-2"
  | "feed-3"
  | "train-1"
  | "train-2"
  | "train-3";

let currentVoiceover: HTMLAudioElement | null = null;
let pourLoopAudio: HTMLAudioElement | null = null;
let trainIdleLoopAudio: HTMLAudioElement | null = null;

export function playSfx(key: SfxKey, enabled = true, volume = 0.72) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const audio = new Audio(`/audio/sfx-${key}.mp3`);
    audio.volume = volume;
    void audio.play().catch(() => undefined);
  } catch {
    return;
  }
}

export function startPourSfx(enabled = true) {
  if (!enabled || typeof window === "undefined") return;
  try {
    if (!pourLoopAudio) {
      pourLoopAudio = new Audio("/audio/sfx-pour.mp3");
      pourLoopAudio.loop = true;
      pourLoopAudio.volume = 0.82;
    }
    pourLoopAudio.currentTime = 0;
    void pourLoopAudio.play().catch(() => undefined);
  } catch {
    return;
  }
}

export function stopPourSfx() {
  if (!pourLoopAudio) return;
  try {
    pourLoopAudio.pause();
    pourLoopAudio.currentTime = 0;
  } catch {
    return;
  }
}

export function startTrainIdleSfx(enabled = true) {
  if (!enabled || typeof window === "undefined") return;
  try {
    if (!trainIdleLoopAudio) {
      trainIdleLoopAudio = new Audio("/audio/sfx-train-chug.mp3");
      trainIdleLoopAudio.loop = true;
      trainIdleLoopAudio.volume = 0.24;
    }
    void trainIdleLoopAudio.play().catch(() => undefined);
  } catch {
    return;
  }
}

export function stopTrainIdleSfx() {
  if (!trainIdleLoopAudio) return;
  try {
    trainIdleLoopAudio.pause();
    trainIdleLoopAudio.currentTime = 0;
  } catch {
    return;
  }
}

export function stopVoiceover() {
  if (currentVoiceover) {
    try {
      currentVoiceover.pause();
      currentVoiceover.currentTime = 0;
    } catch {
      // ignore
    }
    currentVoiceover = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function playVoiceover(key: VoiceoverKey, enabled = true) {
  stopVoiceover();
  if (!enabled || typeof window === "undefined") return;
  try {
    const audio = new Audio(`/audio/vo-${key}.mp3`);
    audio.volume = 0.95;
    currentVoiceover = audio;
    void audio.play().catch(() => undefined);
  } catch {
    return;
  }
}
