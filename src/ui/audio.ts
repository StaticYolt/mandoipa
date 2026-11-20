import type { Vowel } from '../data/vowels';

// Plays audio/<id>.mp3 when it exists. Until real recordings are added, a placeholder
// vowel is synthesized: a buzz filtered through rough formants, so front/back and high/low
// vowels at least sound different. Dropping an mp3 into public/audio/ replaces it.

const F1 = [280, 330, 400, 500, 600, 720, 820]; // by height 0 (close) … 6 (open)
const F2 = [2300, 2000, 1500, 1150, 900]; // by backness 0 (front) … 4 (back)

const SPECIAL: Record<string, { f: [number, number, number]; dur: number }> = {
  'apical-vowel': { f: [360, 1500, 2700], dur: 0.6 },
  'rhotacized-mid-central': { f: [500, 1300, 1650], dur: 0.6 },
  'palatal-glide': { f: [280, 2300, 3000], dur: 0.3 },
  'labial-velar-glide': { f: [300, 700, 2300], dur: 0.3 },
  'labial-palatal-glide': { f: [280, 1850, 2400], dur: 0.3 },
};

function formants(v: Vowel): { f: [number, number, number]; dur: number } {
  if (SPECIAL[v.id]) return SPECIAL[v.id];
  let f2 = F2[v.backness];
  if (v.rounded) f2 *= v.backness >= 3 ? 0.82 : 0.8;
  return { f: [F1[v.height], f2, 2700], dur: 0.6 };
}

let ctx: AudioContext | null = null;
const missing = new Set<string>();
let current: HTMLAudioElement | null = null;

export type AudioKind = 'recording' | 'placeholder';

export function play(v: Vowel): Promise<AudioKind> {
  current?.pause();
  if (missing.has(v.id)) {
    synth(v);
    return Promise.resolve('placeholder');
  }
  return new Promise((resolve) => {
    const a = new Audio(`audio/${v.id}.mp3`);
    current = a;
    let done = false;
    const fallback = () => {
      if (done) return;
      done = true;
      missing.add(v.id);
      synth(v);
      resolve('placeholder');
    };
    a.addEventListener('error', fallback, { once: true });
    a.play().then(() => {
      done = true;
      resolve('recording');
    }, fallback);
  });
}

function synth(v: Vowel): void {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx ??= new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  const { f, dur } = formants(v);
  const t0 = ctx.currentTime + 0.01;

  const src = ctx.createOscillator();
  src.type = 'sawtooth';
  src.frequency.setValueAtTime(140, t0);
  src.frequency.linearRampToValueAtTime(118, t0 + dur); // a gentle falling pitch

  const out = ctx.createGain();
  out.gain.setValueAtTime(0, t0);
  out.gain.linearRampToValueAtTime(0.5, t0 + 0.04);
  out.gain.setValueAtTime(0.5, t0 + dur - 0.12);
  out.gain.linearRampToValueAtTime(0, t0 + dur);
  out.connect(ctx.destination);

  f.forEach((freq, i) => {
    const bp = ctx!.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = freq / (i === 0 ? 90 : 120);
    const g = ctx!.createGain();
    g.gain.value = [1.4, 0.9, 0.35][i];
    src.connect(bp).connect(g).connect(out);
  });
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}
