/**
 * Sound engine (PRD §7.10). Off by default; nothing is created until the visitor turns it on.
 * ⚑ The tones are synthesized placeholders. Swap `play()` internals for a licensed sprite
 * (≤ 150 KB) once the sound source is decided (PRD OQ7). Sound never carries information alone.
 */
export type Cue = "hover" | "press" | "wipe" | "on" | "off";
const KEY = "cn-sound";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let pad: { stop: () => void } | null = null;

export const soundEnabled = () => { try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; } };

function ensure() {
  if (ctx) return ctx;
  const A = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!A) return null;
  ctx = new A();
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  return ctx;
}

const freq: Record<Cue, [number, number, number]> = {
  hover: [660, 0.75, 0.22],
  press: [440, 0.7, 0.16],
  wipe: [220, 1.5, 0.42],
  on: [523, 1.5, 0.3],
  off: [523, 0.66, 0.3],
};

export function play(cue: Cue) {
  if (!soundEnabled() && cue !== "off") return;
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

/** Very quiet ambient pad breathing on the 4 s cycle. */
function startPad() {
  const c = ensure(); if (!c || !master || pad) return;
  const g = c.createGain(); g.gain.value = 0.0001; g.connect(master);
  const lfo = c.createOscillator(), lfoGain = c.createGain();
  lfo.frequency.value = 0.25; lfoGain.gain.value = 0.006; lfo.connect(lfoGain).connect(g.gain);
  const oscs = [110, 164.81, 220.5].map((hz) => { const o = c.createOscillator(); o.type = "sine"; o.frequency.value = hz; o.connect(g); o.start(); return o; });
  lfo.start();
  g.gain.exponentialRampToValueAtTime(0.009, c.currentTime + 2.5);
  pad = { stop: () => { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); setTimeout(() => { oscs.forEach((o) => o.stop()); lfo.stop(); g.disconnect(); }, 700); } };
}

export function setSound(on: boolean) {
  try { sessionStorage.setItem(KEY, on ? "1" : "0"); } catch {}
  if (on) { ensure(); ctx?.resume(); play("on"); startPad(); }
  else { play("off"); pad?.stop(); pad = null; }
  window.dispatchEvent(new CustomEvent("cn:sound", { detail: on }));
}
