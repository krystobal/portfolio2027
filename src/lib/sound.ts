/**
 * Sound (PRD §7.10).
 * - OFF by default. The visitor’s choice is remembered (localStorage “cn-sound”).
 * - Music: generated live in the browser (no audio files, royalty-free): slow, warm pad chords
 *   in D major through a long, airy reverb. No beat. v0.5: no chimes in the music.
 *   Fades in over 3 s, fades out when switched off, pauses while the tab is hidden.
 * - Interaction cues (mouse only): wooden tap (click), breath (page change), soft two-note chime
 *   (sound on / off). The hover chime is very quiet and rare. Keyboard and touch stay silent.
 * Browsers only allow audio after a click or key press; if sound was left on, the music
 * starts at the visitor’s first interaction. Sound never carries information alone.
 */
export type Cue = "hover" | "press" | "wipe" | "on" | "off";
const KEY = "cn-sound";
const HOVER_GAP_MS = 9000;   // v0.5b: hover chime at most once every 9 s…
const HOVER_CHANCE = 0.45;   // …and only on about half of eligible hovers

/* Mouse-only cues (v0.5b): every interface sound requires the last input to be a mouse
   (or pen). Keyboard and touch interactions stay silent. Music is unaffected. */
let lastInput: "mouse" | "key" | "touch" = "key";
if (typeof window !== "undefined") {
  const opt = { capture: true, passive: true } as const;
  window.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") lastInput = "mouse"; }, opt);
  window.addEventListener("pointerdown", (e) => { lastInput = e.pointerType === "touch" ? "touch" : "mouse"; }, opt);
  window.addEventListener("keydown", () => { lastInput = "key"; }, opt);
}
export const mouseDriven = () => lastInput === "mouse";

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let musicBus: GainNode | null = null;
let fxBus: GainNode | null = null;
let verb: ConvolverNode | null = null;
let activated = false;
let musicOn = false;
let chordTimer = 0;
let lastHover = -Infinity;
let voices: { stop: (t: number) => void }[] = [];
let chordIx = 0;

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
// D major colours: Dmaj9, Bm11, Gmaj9, Aadd9 (voiced low and open)
const CHORDS = [[50, 57, 61, 64, 66], [47, 54, 61, 62, 66], [43, 50, 57, 59, 66], [45, 52, 59, 61, 64]];

export const soundEnabled = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const hasActivation = () =>
  activated || !!(navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive;

function impulse(c: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(c.sampleRate * seconds), buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function ensure() {
  if (ctx) return ctx;
  if (!hasActivation()) return null;
  const A = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!A) return null;
  ctx = new A();
  out = ctx.createGain(); out.gain.value = 0.8;
  const comp = ctx.createDynamicsCompressor();
  out.connect(comp).connect(ctx.destination);
  verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 5, 3);
  const wet = ctx.createGain(); wet.gain.value = 0.5;
  verb.connect(wet).connect(out);
  musicBus = ctx.createGain(); musicBus.gain.value = 0.0001;
  musicBus.connect(out); musicBus.connect(verb);
  fxBus = ctx.createGain(); fxBus.gain.value = 1;
  fxBus.connect(out);
  return ctx;
}

/* ------------------------------------------------------------------ music -- */
function padChord(notes: number[]) {
  const c = ctx!, t = c.currentTime;
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 820; lp.Q.value = 0.4;
  const lfo = c.createOscillator(), lfoG = c.createGain();
  lfo.frequency.value = 0.05; lfoG.gain.value = 260; lfo.connect(lfoG).connect(lp.frequency); lfo.start();
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 5);
  lp.connect(g).connect(musicBus!);
  const oscs: OscillatorNode[] = [lfo];
  notes.forEach((n, i) => {
    for (const [type, det] of [["sine", -4], ["triangle", 5]] as const) {
      const o = c.createOscillator(); o.type = type; o.frequency.value = midi(n); o.detune.value = det + i;
      const vg = c.createGain(); vg.gain.value = type === "sine" ? 0.5 : 0.18;
      o.connect(vg).connect(lp); o.start(t); oscs.push(o);
    }
  });
  return {
    stop(at: number) {
      g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 6);
      oscs.forEach((o) => o.stop(at + 6.2));
    },
  };
}

/** A soft bell: fundamental plus two inharmonic partials. */
function chime(note: number, level: number, len: number, wet = 0.6) {
  const c = ctx!, t = c.currentTime;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  g.connect(fxBus!);
  const send = c.createGain(); send.gain.value = wet; g.connect(send).connect(verb!);
  for (const [ratio, amp] of [[1, 1], [2.76, 0.2], [5.4, 0.05]]) {
    const o = c.createOscillator(); o.type = "sine"; o.frequency.value = midi(note) * ratio;
    const a = c.createGain(); a.gain.value = amp; o.connect(a).connect(g); o.start(t); o.stop(t + len + 0.1);
  }
}

function nextChord() {
  if (!ctx || !musicOn) return;
  const t = ctx.currentTime;
  voices.forEach((v) => v.stop(t));
  voices = [padChord(CHORDS[chordIx++ % CHORDS.length])];
  chordTimer = window.setTimeout(nextChord, 11000);
}

function startMusic() {
  const c = ensure(); if (!c || musicOn || document.hidden) return;
  if (c.state === "suspended") c.resume();
  musicOn = true;
  const t = c.currentTime;
  musicBus!.gain.cancelScheduledValues(t);
  musicBus!.gain.setValueAtTime(Math.max(musicBus!.gain.value, 0.0001), t);
  musicBus!.gain.exponentialRampToValueAtTime(1, t + 3);
  nextChord();
}
function stopMusic(fade = 3) {
  if (!ctx || !musicOn) return;
  musicOn = false;
  clearTimeout(chordTimer);
  const t = ctx.currentTime;
  musicBus!.gain.cancelScheduledValues(t);
  musicBus!.gain.setValueAtTime(Math.max(musicBus!.gain.value, 0.0001), t);
  musicBus!.gain.exponentialRampToValueAtTime(0.0001, t + fade);
  const old = voices; voices = [];
  old.forEach((v) => v.stop(t + fade));
}

/* ---------------------------------------------------------------- cues ---- */
export function play(cue: Cue, force = false) {
  if (!force && !soundEnabled()) return;
  if (!mouseDriven()) return; // mouse interactions only
  if (cue === "hover") {
    const now = performance.now();
    if (now - lastHover < HOVER_GAP_MS) return;
    lastHover = now; // the gap restarts even when the dice say no, keeping chimes sparse
    if (Math.random() > HOVER_CHANCE) return;
  }
  const c = ensure(); if (!c || !fxBus) return;
  if (c.state === "suspended") c.resume();
  const t = c.currentTime;
  if (cue === "hover") { chime([74, 78, 81][Math.floor(Math.random() * 3)], 0.0035, 0.8, 0.3); return; }
  if (cue === "on") { chime(74, 0.008, 1.4, 0.4); setTimeout(() => chime(81, 0.0065, 1.6, 0.4), 160); return; }
  if (cue === "off") { chime(81, 0.0065, 1.4, 0.4); setTimeout(() => chime(74, 0.006, 1.6, 0.4), 160); return; }
  if (cue === "press") {
    // wooden tap: a quick pitch-dropping body plus a tiny filtered click
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(190, t + 0.05);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g).connect(fxBus); o.start(t); o.stop(t + 0.18);
    noise(t, 0.03, 2400, 3, 0.009, 0.002);
    return;
  }
  // wipe: a soft breath sweeping upward
  noise(t, 0.7, 500, 0.8, 0.01, 0.25, 1600);
}

function noise(t: number, dur: number, freq: number, q: number, level: number, attack: number, freqTo?: number) {
  const c = ctx!, len = Math.ceil(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(freq, t); bp.Q.value = q;
  if (freqTo) bp.frequency.exponentialRampToValueAtTime(freqTo, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bp).connect(g); g.connect(fxBus!); g.connect(verb!);
  s.start(t); s.stop(t + dur + 0.02);
}

/* ----------------------------------------------------------- lifecycle ---- */
export function setSound(on: boolean) {
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch {}
  activated = true; // called from a click
  play(on ? "on" : "off", true);
  if (on) startMusic(); else stopMusic();
  window.dispatchEvent(new CustomEvent("cn:sound", { detail: on }));
}

if (typeof window !== "undefined") {
  const unlock = () => {
    activated = true;
    if (soundEnabled()) startMusic();
  };
  window.addEventListener("pointerdown", unlock, { capture: true, once: true });
  window.addEventListener("keydown", unlock, { capture: true, once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { stopMusic(0.01); ctx?.suspend(); }
    else if (soundEnabled() && hasActivation()) startMusic();
  });
}
