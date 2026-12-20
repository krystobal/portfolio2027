/**
 * Interaction sounds (PRD §7.10). On by default; the visitor’s choice is remembered.
 * No ambient sound: only short cues on hover, click and transitions.
 *
 * Browsers block audio until the visitor first clicks or presses a key, so the first hovers
 * of a visit are silent. Nothing audio-related is created before that first interaction.
 * ⚑ The tones are synthesized placeholders; swap `play()` internals for a licensed sprite
 * once the sound source is decided (PRD OQ7). Sound never carries information alone.
 */
export type Cue = "hover" | "press" | "wipe" | "on" | "off";
const KEY = "cn-sound";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let activated = false;

if (typeof window !== "undefined") {
  const unlock = () => { activated = true; };
  window.addEventListener("pointerdown", unlock, { capture: true, once: true });
  window.addEventListener("keydown", unlock, { capture: true, once: true });
}
const hasActivation = () =>
  activated || !!(navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive;

/** On unless the visitor turned it off. */
export const soundEnabled = () => { try { return localStorage.getItem(KEY) !== "0"; } catch { return true; } };

function ensure() {
  if (ctx) return ctx;
  if (!hasActivation()) return null;
  const A = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!A) return null;
  ctx = new A();
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  return ctx;
}

const freq: Record<Cue, [number, number, number]> = {
  // start Hz, end ratio, duration s
  hover: [660, 0.75, 0.22],
  press: [440, 0.7, 0.16],
  wipe: [220, 1.5, 0.42],
  on: [523, 1.5, 0.3],
  off: [523, 0.66, 0.3],
};

export function play(cue: Cue, force = false) {
  if (!force && !soundEnabled()) return;
  const c = ensure(); if (!c || !master) return;
  if (c.state === "suspended") c.resume();
  const [f, r, d] = freq[cue];
  const o = c.createOscillator(), g = c.createGain(), n = c.currentTime;
  o.type = cue === "wipe" ? "triangle" : "sine";
  o.frequency.setValueAtTime(f, n);
  o.frequency.exponentialRampToValueAtTime(f * r, n + d * 0.85);
  g.gain.setValueAtTime(0.0001, n);
  g.gain.exponentialRampToValueAtTime(cue === "wipe" ? 0.025 : 0.045, n + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, n + d);
  o.connect(g).connect(master);
  o.start(n); o.stop(n + d + 0.02);
}

export function setSound(on: boolean) {
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch {}
  play(on ? "on" : "off", true);
  window.dispatchEvent(new CustomEvent("cn:sound", { detail: on }));
}
