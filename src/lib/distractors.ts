import { SYLLABLE_SET } from '../data/syllables';
import { formatIpa, wordToIpa, type IpaSyllable, type WordIpa } from './convert';
import { formatPinyin, markSyllable, type Syl, type Tone } from './pinyin';

type Rng = () => number;

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Seg = Pick<IpaSyllable, 'onset' | 'glide' | 'rime' | 'value'>;
interface Candidate {
  text: string;
  kind: string;
}

const ASPIRATION: Record<string, string> = {
  p: 'pʰ', pʰ: 'p', t: 'tʰ', tʰ: 't', k: 'kʰ', kʰ: 'k',
  ts: 'tsʰ', tsʰ: 'ts', tʂ: 'tʂʰ', tʂʰ: 'tʂ', tɕ: 'tɕʰ', tɕʰ: 'tɕ',
};
const PLACE: Record<string, string> = {
  ɕ: 'ʂ', ʂ: 'ɕ', tɕ: 'tʂ', tʂ: 'tɕ', tɕʰ: 'tʂʰ', tʂʰ: 'tɕʰ', s: 'ʂ', ts: 'tʂ', tsʰ: 'tʂʰ', x: 'h', ɹ: 'ʐ',
};
const VOWEL_SWAPS: [RegExp, string][] = [
  [/ɤ/, 'ə'], [/ə(?!ɹ)/, 'ɤ'], [/ɑ/, 'a'], [/a(?!i)/, 'ɑ'], [/ɛ/, 'a'], [/ɹ̩/, 'i'], [/^y/, 'u'], [/^u(?!ŋ)/, 'y'], [/^e/, 'ɛ'],
];
const TONE_ERRORS: Record<string, string[]> = {
  '53': ['51'], '21': ['214'], '214': ['21', '35'], '51': ['53'], '35': ['214', '55'], '55': ['35'],
  '1': ['51', '2'], '2': ['55', '3'], '3': ['35', '2'], '4': ['214', '3'],
};

/** Three wrong IPA answers, each with one realistic error. */
export function ipaDistractors(word: WordIpa, rng: Rng = Math.random, count = 3): string[] {
  const base = word.syllables;
  const cands: Candidate[] = [];
  const push = (i: number, change: Partial<Seg>, kind: string) => {
    const next = base.map((s, j) => (j === i ? { ...s, ...change } : s));
    cands.push({ text: formatIpa(next), kind });
  };
  base.forEach((s, i) => {
    if (ASPIRATION[s.onset]) push(i, { onset: ASPIRATION[s.onset] }, 'aspiration');
    if (PLACE[s.onset]) push(i, { onset: PLACE[s.onset] }, 'place');
    for (const [re, rep] of VOWEL_SWAPS) if (re.test(s.rime)) push(i, { rime: s.rime.replace(re, rep) }, 'vowel');
    if (s.glide) push(i, { glide: '' }, 'glide');
    if (s.glide === 'ɥ') push(i, { glide: 'w' }, 'glide');
    for (const v of TONE_ERRORS[s.value] ?? []) push(i, { value: v }, 'tone');
  });
  // Fallback for short syllables with few realistic slips (e.g. [mu]55): any other tone value.
  const ALL_VALUES = ['55', '35', '214', '51', '21', '53'];
  base.forEach((s, i) => {
    for (const v of ALL_VALUES) if (v !== s.value) push(i, { value: v }, 'tone-other');
  });
  return pick(cands, word.text, rng, count);
}

function pick(cands: Candidate[], correct: string, rng: Rng, count: number): string[] {
  const seen = new Set([correct]);
  const unique = shuffle(cands, rng).filter((c) => !seen.has(c.text) && seen.add(c.text));
  // Prefer different kinds of realistic error first; fallbacks only fill gaps.
  const out: string[] = [];
  const kinds = new Set<string>();
  const real = unique.filter((c) => c.kind !== 'tone-other');
  for (const c of real) if (out.length < count && !kinds.has(c.kind)) (out.push(c.text), kinds.add(c.kind));
  for (const c of [...real, ...unique]) if (out.length < count && !out.includes(c.text)) out.push(c.text);
  return out;
}

const P_ASPIRATION: Record<string, string> = { b: 'p', p: 'b', d: 't', t: 'd', g: 'k', k: 'g', z: 'c', c: 'z', zh: 'ch', ch: 'zh', j: 'q', q: 'j' };
const P_PLACE: Record<string, string> = { j: 'zh', zh: 'j', q: 'ch', ch: 'q', x: 'sh', sh: 'x', z: 'zh', c: 'ch', s: 'sh', h: 'x' };
// Common spelling slips against Lin's conventions (§6.2). These are not valid pinyin.
const SPELLING_SLIPS: [RegExp, string][] = [
  [/^([jqx])u/, '$1ü'], // Convention 1
  [/^([bpmf])o$/, '$1uo'], // Convention 2
  [/iu$/, 'iou'], [/ui$/, 'uei'], [/^([^jqxy]+)un$/, '$1uen'], // Convention 3
  [/^yi/, 'i'], [/^wu$/, 'u'], [/^yu/, 'ü'], [/^y(?=[aeo])/, 'i'], [/^w(?=[aeo])/, 'u'], // Conventions 4–5
];
const INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's'];

function splitInitial(base: string): [string, string] {
  const i = INITIALS.find((x) => base.startsWith(x) && base.length > x.length) ?? '';
  return [i, base.slice(i.length)];
}

/** Three wrong pinyin answers for an IPA prompt. None has the same IPA as the right answer. */
export function pinyinDistractors(word: WordIpa, chars: string | undefined, rng: Rng = Math.random, count = 3): string[] {
  const syls = word.written;
  const correct = formatPinyin(syls);
  const cands: Candidate[] = [];
  const ipaOf = (s: Syl[]) => {
    try {
      return wordToIpa(s, chars).text;
    } catch {
      return null;
    }
  };
  const tryValid = (i: number, change: Partial<Syl>, kind: string) => {
    const next = syls.map((s, j) => (j === i ? { ...s, ...change } : s));
    if (!SYLLABLE_SET.has(next[i].base)) return;
    const ipa = ipaOf(next);
    if (ipa && ipa !== word.text) cands.push({ text: formatPinyin(next), kind });
  };
  syls.forEach((s, i) => {
    const [ini, fin] = splitInitial(s.base);
    if (P_ASPIRATION[ini]) tryValid(i, { base: P_ASPIRATION[ini] + fin }, 'aspiration');
    if (P_PLACE[ini]) tryValid(i, { base: P_PLACE[ini] + fin }, 'place');
    if (/^[nl]ü/.test(s.base)) tryValid(i, { base: s.base.replace('ü', 'u') }, 'vowel');
    if (/^[nl]u/.test(s.base)) tryValid(i, { base: s.base.replace('u', 'ü') }, 'vowel');
    for (const t of [1, 2, 3, 4] as Tone[]) if (t !== s.tone && s.tone !== 0) tryValid(i, { tone: t }, 'tone');
    for (const [re, rep] of SPELLING_SLIPS) {
      if (re.test(s.base)) {
        const slip = s.base.replace(re, rep);
        if (slip !== s.base && !SYLLABLE_SET.has(slip)) {
          const parts = syls.map((x, j) => (j === i ? markSyllable(slip, x.tone) : markSyllable(x.base, x.tone)));
          cands.push({ text: parts.join(''), kind: 'spelling' });
        }
      }
    }
  });
  return pick(cands, correct, rng, count);
}
