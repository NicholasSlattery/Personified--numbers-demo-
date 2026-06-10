// Generates the game's sound effects as small 16-bit mono WAV files.
// Run: node scripts/make-sounds.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 44100;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
fs.mkdirSync(OUT, { recursive: true });

function render(seconds, fn) {
  const n = Math.round(seconds * SR);
  const buf = new Float64Array(n);
  for (let i = 0; i < n; i++) buf[i] = fn(i / SR);
  return buf;
}

function mix(...parts) {
  const n = Math.max(...parts.map((p) => p.length));
  const out = new Float64Array(n);
  for (const p of parts) for (let i = 0; i < p.length; i++) out[i] += p[i];
  return out;
}

function delayed(buf, seconds) {
  const off = Math.round(seconds * SR);
  const out = new Float64Array(buf.length + off);
  out.set(buf, off);
  return out;
}

// Percussive envelope: fast attack, exponential decay.
const env = (t, attack, decay) =>
  t < attack ? t / attack : Math.exp(-(t - attack) / decay);

const sine = (f) => (t) => Math.sin(2 * Math.PI * f * t);
const tri = (f) => (t) => (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * t));

// Sine with exponential frequency sweep (phase-correct).
function sweep(f0, f1, dur) {
  const k = Math.log(f1 / f0);
  return (t) => {
    const phase = ((2 * Math.PI * f0 * dur) / k) * (Math.exp((k * t) / dur) - 1);
    return Math.sin(phase);
  };
}

function note(freq, dur, { vol = 0.3, attack = 0.004, decay = 0.09, shimmer = 0 } = {}) {
  return render(dur, (t) => {
    let s = sine(freq)(t) + 0.35 * sine(freq * 2)(t) * Math.exp(-t / 0.05);
    if (shimmer) s += shimmer * sine(freq * 3.01)(t) * Math.exp(-t / 0.04);
    return s * env(t, attack, decay) * vol;
  });
}

function writeWav(name, samples) {
  // Normalize defensively, leave headroom.
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0.9 ? 0.9 / peak : 1;
  const fadeN = Math.round(0.008 * SR);

  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    let s = samples[i] * gain;
    const fromEnd = samples.length - 1 - i;
    if (i < fadeN) s *= i / fadeN; // de-click
    if (fromEnd < fadeN) s *= fromEnd / fadeN;
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2);
  }

  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 2, 28); // byte rate
  header.writeUInt16LE(2, 32); // block align
  header.writeUInt16LE(16, 34); // bits
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);

  fs.writeFileSync(path.join(OUT, name), Buffer.concat([header, data]));
  console.log(`wrote ${name} (${((header.length + data.length) / 1024).toFixed(1)} kB)`);
}

// --- Reel tick: soft woody click, mirrors the web game's triangle blip.
writeWav(
  'tick.wav',
  render(0.055, (t) => tri(0)(t) * 0 + sweep(220, 60, 0.055)(t) * env(t, 0.002, 0.018) * 0.4),
);

// --- Countdown tick for the last 10 seconds: tight high blip.
writeWav(
  'beep.wav',
  render(0.05, (t) => sine(1318)(t) * env(t, 0.002, 0.014) * 0.22),
);

// --- Lock-in: two-step mechanical clunk.
writeWav(
  'lock.wav',
  mix(
    render(0.09, (t) => sweep(300, 180, 0.09)(t) * env(t, 0.002, 0.03) * 0.5),
    delayed(render(0.12, (t) => sweep(520, 330, 0.12)(t) * env(t, 0.002, 0.04) * 0.45), 0.085),
  ),
);

// --- Correct: bright rising major arpeggio (C5 E5 G5 C6).
writeWav(
  'correct.wav',
  mix(
    note(523.25, 0.22, { vol: 0.26 }),
    delayed(note(659.25, 0.22, { vol: 0.26 }), 0.07),
    delayed(note(783.99, 0.26, { vol: 0.26 }), 0.14),
    delayed(note(1046.5, 0.4, { vol: 0.3, decay: 0.16, shimmer: 0.2 }), 0.21),
  ),
);

// --- Wrong: short low detuned buzz.
writeWav(
  'wrong.wav',
  render(0.19, (t) => (sine(138)(t) + sine(146)(t) + 0.4 * sine(69)(t)) * env(t, 0.004, 0.07) * 0.24),
);

// --- Time's up: stern descending three-note call.
writeWav(
  'timesup.wav',
  mix(
    note(660, 0.24, { vol: 0.28, decay: 0.1 }),
    delayed(note(494, 0.24, { vol: 0.28, decay: 0.1 }), 0.18),
    delayed(note(330, 0.42, { vol: 0.3, decay: 0.18 }), 0.36),
  ),
);

// --- Win: little fanfare with octave sparkle.
writeWav(
  'win.wav',
  mix(
    note(523.25, 0.3, { vol: 0.24 }),
    delayed(note(659.25, 0.3, { vol: 0.24 }), 0.1),
    delayed(note(783.99, 0.3, { vol: 0.24 }), 0.2),
    delayed(note(1046.5, 0.55, { vol: 0.3, decay: 0.22, shimmer: 0.25 }), 0.3),
    delayed(note(1318.5, 0.5, { vol: 0.16, decay: 0.2, shimmer: 0.3 }), 0.42),
    delayed(note(1567.98, 0.6, { vol: 0.12, decay: 0.26, shimmer: 0.3 }), 0.54),
  ),
);
