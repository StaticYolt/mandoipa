import { ONSET_IPA_ORDER } from '../data/initials';
import { wordToIpa, type IpaSyllable, type Slot, type WordIpa } from './convert';
import { formatPinyin, numberedPinyin, parsePinyin, type Syl } from './pinyin';

const SUBSCRIPTS: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5' };

/** Clean typed IPA: NFC, subscript digits → digits, ASCII h after a stop/affricate → ʰ. */
export function normalizeIpa(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[₀-₅]/g, (d) => SUBSCRIPTS[d])
    .replace(/([ptkʂɕs])h/g, '$1ʰ')
    .replace(/ʼ/g, '');
}

export interface ParsedIpaSyllable {
  onset: string;
  glide: string;
  rime: string;
  value: string;
}

/** Split typed IPA into syllables: brackets and spaces are optional, tone digits end a syllable. */
export function parseIpa(input: string): ParsedIpaSyllable[] {
  const s = normalizeIpa(input).replace(/[[\]/\s.,]+/g, '');
  const out: ParsedIpaSyllable[] = [];
  for (const m of s.matchAll(/([^0-9]+)([0-9]*)/g)) {
    out.push({ ...decompose(m[1]), value: m[2] });
  }
  return out;
}

/** Split one syllable's segments into onset, glide and rime. */
export function decompose(seg: string): Omit<ParsedIpaSyllable, 'value'> {
  let onset = '';
  // An apical vowel ɹ̩ (ɹ + U+0329) is a rime, not the onset ɹ.
  const apicalStart = seg.startsWith('ɹ̩');
  if (!apicalStart) onset = ONSET_IPA_ORDER.find((o) => seg.startsWith(o)) ?? '';
  let rest = seg.slice(onset.length);
  let glide = '';
  if (/^[jwɥ]/.test(rest) && rest.length > 1) {
    glide = rest[0];
    rest = rest.slice(1);
  }
  return { onset, glide, rime: rest };
}

export interface SlotDiff {
  index: number; // syllable index
  slots: Slot[]; // slots that differ
}

export interface IpaGrade {
  correct: boolean;
  expected: WordIpa;
  diffs: SlotDiff[];
  countMismatch: boolean;
}

function slotDiff(exp: Pick<IpaSyllable, 'onset' | 'glide' | 'rime' | 'value'>, got?: ParsedIpaSyllable): Slot[] {
  if (!got) return ['initial', 'medial', 'rime', 'tone'];
  const d: Slot[] = [];
  if (exp.onset !== got.onset) d.push('initial');
  if (exp.glide !== got.glide) d.push('medial');
  if (exp.rime !== got.rime) d.push('rime');
  if (exp.value !== got.value) d.push('tone');
  return d;
}

/** Grade a typed IPA answer against the expected word. */
export function gradeIpa(input: string, expected: WordIpa): IpaGrade {
  const got = parseIpa(input);
  const diffs: SlotDiff[] = [];
  expected.syllables.forEach((exp, i) => {
    const slots = slotDiff(exp, got[i]);
    if (slots.length) diffs.push({ index: i, slots });
  });
  const countMismatch = got.length !== expected.syllables.length;
  return { correct: !diffs.length && !countMismatch, expected, diffs, countMismatch };
}

export interface PinyinGrade {
  correct: boolean;
  readable: boolean; // could the input be parsed as pinyin?
  sameSpelling: boolean; // matches Lin's spelling exactly
  expectedPinyin: string;
  answerIpa?: string;
  diffs: SlotDiff[];
}

/**
 * Grade a typed pinyin answer for an IPA prompt: convert the answer to Lin IPA
 * and compare. Two spellings with the same IPA (xiǎojiě / xiáojiě) both count.
 */
export function gradePinyin(input: string, expected: WordIpa): PinyinGrade {
  const expectedPinyin = formatPinyin(expected.written);
  const syls = parsePinyin(input);
  if (!syls) return { correct: false, readable: false, sameSpelling: false, expectedPinyin, diffs: [] };
  let ans: WordIpa;
  try {
    ans = wordToIpa(syls);
  } catch {
    return { correct: false, readable: false, sameSpelling: false, expectedPinyin, diffs: [] };
  }
  const diffs: SlotDiff[] = [];
  expected.syllables.forEach((exp, i) => {
    const got = ans.syllables[i];
    const slots = slotDiff(exp, got ? { onset: got.onset, glide: got.glide, rime: got.rime, value: got.value } : undefined);
    if (slots.length) diffs.push({ index: i, slots });
  });
  const correct = ans.text === expected.text;
  return {
    correct,
    readable: true,
    sameSpelling: numberedPinyin(syls) === numberedPinyin(expected.written),
    expectedPinyin,
    answerIpa: ans.text,
    diffs,
  };
}

export type { Syl };
