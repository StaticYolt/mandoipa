import { FINAL_BY_KEY, ZERO_SPELLINGS } from '../data/finals';
import { INITIAL_BY_PINYIN, INITIAL_PINYIN_ORDER } from '../data/initials';
import { SYLLABLE_SET } from '../data/syllables';
import type { Syl, Tone } from './pinyin';

export type Slot = 'initial' | 'medial' | 'rime' | 'tone';

export interface IpaSyllable {
  onset: string; // '' for zero initial
  glide: string; // '', j, w, ɥ
  rime: string;
  value: string; // tone value: 55, 35, 214, 21, 51, 53, or a neutral 1–4
  notes: Partial<Record<Slot, string>>;
}

export interface Analysis {
  initial: string; // pinyin initial ('' for zero)
  finalKey: string;
  zero: boolean;
}

const APICAL_AFTER = new Set(['z', 'c', 's', 'zh', 'ch', 'sh', 'r']);
const LABIALS = new Set(['b', 'p', 'm', 'f']);
const PALATALS = new Set(['j', 'q', 'x']);

/** Undo pinyin's spelling conventions to find the underlying initial + final. */
export function analyze(base: string): Analysis {
  if (!SYLLABLE_SET.has(base)) throw new Error(`Not a syllable in the inventory: ${base}`);
  if (base[0] === 'y' || base[0] === 'w') {
    const key = ZERO_SPELLINGS[base];
    if (!key) throw new Error(`No zero-initial mapping for ${base}`);
    return { initial: '', finalKey: key, zero: true };
  }
  const initial = INITIAL_PINYIN_ORDER.find((i) => base.startsWith(i) && base.length > i.length) ?? '';
  let rest = base.slice(initial.length);
  if (!initial) return { initial: '', finalKey: rest, zero: true };
  if (PALATALS.has(initial)) rest = rest.replace(/^u/, 'ü'); // Spelling Convention 1
  if (rest === 'iu') rest = 'iou'; // Spelling Convention 3
  else if (rest === 'ui') rest = 'uei';
  else if (rest === 'un') rest = 'uen';
  if (rest === 'o' && LABIALS.has(initial)) rest = 'uo'; // Spelling Convention 2
  if (rest === 'i' && APICAL_AFTER.has(initial)) rest = '-i';
  if (!FINAL_BY_KEY.has(rest)) throw new Error(`Unknown final ${rest} in ${base}`);
  return { initial, finalKey: rest, zero: false };
}

const GLIDE_NOTES: Record<string, string> = {
  j: 'i before a vowel is the glide [j].',
  w: 'u before a vowel is the glide [w].',
  ɥ: 'ü (written u after j, q, x) before a vowel is the glide [ɥ].',
};

/** One syllable's segments (no tone). */
export function syllableSegments(base: string): Omit<IpaSyllable, 'value'> {
  const a = analyze(base);
  const final = FINAL_BY_KEY.get(a.finalKey)!;
  const notes: IpaSyllable['notes'] = {};
  let glide: string = final.glide;
  let rime = final.rime;
  if (a.zero && final.zero) {
    glide = final.zero.glide;
    rime = final.zero.rime;
    notes.medial = `With no initial consonant, ${final.zero.spelled} gets a glide onset [${glide}] (Spelling Convention 4).`;
  } else if (a.zero && glide) {
    const letter = base.startsWith('yu') ? 'yu' : base[0];
    notes.medial = `At the start of a syllable, ${letter} is the glide [${glide}] (Spelling Convention 5).`;
  } else if (glide) {
    notes.medial = GLIDE_NOTES[glide];
  }
  if (!a.zero && a.finalKey === 'uo' && LABIALS.has(a.initial)) {
    notes.medial = 'o after b, p, m, f is [wo]: pinyin leaves out the u (Spelling Convention 2).';
  }
  notes.rime = final.note;
  const onset = a.initial ? INITIAL_BY_PINYIN.get(a.initial)!.ipa : '';
  if (a.initial) notes.initial = INITIAL_BY_PINYIN.get(a.initial)!.note;
  else notes.initial = 'No initial consonant.';
  return { onset, glide, rime, notes };
}

export interface ToneResult {
  tone: Tone; // written tone after 一/不 changes
  value: string;
  note: string;
}

const NEUTRAL_AFTER: Record<string, string> = { '55': '2', '35': '3', '21': '4', '214': '4', '51': '1', '53': '1' };
const TONE_NAME = ['neutral tone', 'tone 1', 'tone 2', 'tone 3', 'tone 4'];

/**
 * Lin's tone rules for one word:
 * 一/不 changes (only when the characters are known), tone 3 sandhi,
 * 21 for a non-final tone 3, 53 for a non-final tone 4, and neutral values by the tone before.
 */
export function realizeTones(tones: Tone[], chars?: string): ToneResult[] {
  const t = [...tones];
  const n = t.length;
  const changeNote: string[] = new Array(n).fill('');
  if (chars && [...chars].length === n) {
    const cs = [...chars];
    for (let i = 0; i < n - 1; i++) {
      const next = t[i + 1];
      if (cs[i] === '一' && t[i] === 1 && next !== 0) {
        t[i] = next === 4 ? 2 : 4;
        changeNote[i] = next === 4 ? '一 before tone 4 changes to tone 2, and pinyin shows the change (16). ' : '一 before tones 1, 2 and 3 changes to tone 4, and pinyin shows the change (16). ';
      }
      if (cs[i] === '不' && t[i] === 4 && next === 4) {
        t[i] = 2;
        changeNote[i] = '不 before tone 4 changes to tone 2, and pinyin shows the change (16). ';
      }
    }
  }
  const sandhi = new Array(n).fill(false);
  for (let i = 0; i < n - 1; i++) if (t[i] === 3 && t[i + 1] === 3) sandhi[i] = true;

  const out: ToneResult[] = [];
  for (let i = 0; i < n; i++) {
    const last = i === n - 1;
    let value = '';
    let note = '';
    switch (t[i]) {
      case 1:
        value = '55';
        note = 'Tone 1 is 55.';
        break;
      case 2:
        value = '35';
        note = 'Tone 2 is 35.';
        break;
      case 3:
        if (sandhi[i]) {
          value = '35';
          note = 'Tone 3 before another tone 3 becomes 35 (tone 3 sandhi); pinyin keeps the tone 3 mark (15).';
        } else if (last) {
          value = '214';
          note = 'Tone 3 at the end of a word is 214.';
        } else {
          value = '21';
          note = 'Tone 3 before a tone that isn’t tone 3 is 21.';
        }
        break;
      case 4:
        value = last ? '51' : '53';
        note = last ? 'Tone 4 at the end of a word is 51.' : 'Tone 4 not at the end of a word is 53.';
        break;
      case 0: {
        const prev = out[i - 1]?.value ?? '35';
        value = NEUTRAL_AFTER[prev] ?? '3';
        const prevName = prev === '35' && t[i - 1] === 3 ? 'tone 2' : TONE_NAME[t[i - 1] ?? 2];
        note = `A neutral tone after ${prevName} is ${value} (14).`;
        break;
      }
    }
    out.push({ tone: t[i] as Tone, value, note: changeNote[i] + note });
  }
  return out;
}

export interface WordIpa {
  written: Syl[]; // syllables with tones as pinyin writes them (after 一/不)
  syllables: IpaSyllable[];
  text: string; // "[pai]35 [ɥy]51"
}

export function wordToIpa(syls: Syl[], chars?: string): WordIpa {
  const tones = realizeTones(
    syls.map((s) => s.tone),
    chars,
  );
  const syllables = syls.map((s, i) => {
    const seg = syllableSegments(s.base);
    return { ...seg, value: tones[i].value, notes: { ...seg.notes, tone: tones[i].note } };
  });
  return {
    written: syls.map((s, i) => ({ base: s.base, tone: tones[i].tone })),
    syllables,
    text: formatIpa(syllables),
  };
}

export function formatIpa(syllables: Pick<IpaSyllable, 'onset' | 'glide' | 'rime' | 'value'>[]): string {
  return syllables.map((s) => `[${s.onset}${s.glide}${s.rime}]${s.value}`).join(' ');
}
