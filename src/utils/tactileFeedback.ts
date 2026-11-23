/**
 * Cloudline & Cedar — Tactile Feedback & Optional Procedural Audio Engine
 *
 * Principles:
 * 1. Capability-detected mobile vibration only (never promises iOS Safari vibration).
 * 2. Procedural Web Audio chime is strictly OPT-IN (default OFF) and NEVER autoplays.
 * 3. Respects `prefers-reduced-motion: reduce` automatically.
 */

import {
  isTactileSoundEnabled as isMotionSoundEnabled,
  setTactileSoundEnabled as setMotionSoundEnabled
} from '../components/motion/TactileFeedback';

const AUDIO_PREF_KEY = 'mte_tactile_audio_v1';

let sharedAudioCtx: AudioContext | null = null;

export function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isTactileAudioEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUDIO_PREF_KEY) === 'on' || isMotionSoundEnabled();
  } catch {
    return false;
  }
}

export function setTactileAudioEnabled(enabled: boolean): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(AUDIO_PREF_KEY, enabled ? 'on' : 'off');
  } catch {
    // storage restricted
  }
  setMotionSoundEnabled(enabled);
  if (enabled) {
    playSubtleChime('confirm');
  }
  return enabled;
}

export function supportsHapticVibration(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

function playSubtleChime(tone: 'light' | 'confirm'): void {
  if (typeof window === 'undefined' || isReducedMotionPreferred()) return;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return;

  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtor();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }

    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();

    // Soft Himalayan brass singing-bowl harmonic (very quiet, non-intrusive)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(tone === 'confirm' ? 528 : 396, now);
    osc.frequency.exponentialRampToValueAtTime(tone === 'confirm' ? 660 : 440, now + 0.08);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } catch {
    // AudioContext unavailable or blocked by browser policy
  }
}

export function triggerTactileFeedback(kind: 'light' | 'confirm' = 'light'): void {
  if (isReducedMotionPreferred()) return;

  // Capability-detected vibration (Android Chrome / supported browsers only)
  if (supportsHapticVibration()) {
    try {
      navigator.vibrate(kind === 'confirm' ? [10, 24, 10] : 7);
    } catch {
      // ignore unsupported vibration
    }
  }

  // Strictly opt-in procedural audio (default OFF, zero autoplay)
  if (isTactileAudioEnabled()) {
    playSubtleChime(kind);
  }
}
