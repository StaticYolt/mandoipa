import { SYLLABLE_SET } from '../data/syllables';

export type Tone = 0 | 1 | 2 | 3 | 4;
export interface Syl {
  base: string; // toneless, lowercase, with ü
  tone: Tone; // 0 = neutral
}

const MARKS: Record<string, [string, Tone]> = {};
const TABLE: Record<string, string> = {
  a: 'āáǎà',
  e: 'ēéěè',
  i: 'īíǐì',
  o: 'ōóǒò',
  u: 'ūúǔù',
  ü: 'ǖǘǚǜ',
};
for (const [base, marked] of Object.entries(TABLE)) {
  [...marked].forEach((ch, idx) => (MARKS[ch] = [base, (idx + 1) as Tone]));
}

/** Lowercase, NFC, and turn v / u: into ü. Keeps tone marks and digits. */
export function cleanPinyin(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/u:/g, 'ü')
    .replace(/v/g, 'ü')
    .replace(/[\u2019\u2018`]/g, "'");
}

interface Letter {
  ch: string;
  tone: Tone | null; // from a diacritic
}

/**
 * Parse a pinyin word: tone marks (qiāomén) or numbers (qiao1men2), with or
 * without spaces and apostrophes. Unmarked syllables are neutral (tone 0).
 * Returns null if it can't be split into valid syllables.
 */
export function parsePinyin(input: string): Syl[] | null {
  const chunks = cleanPinyin(input)
    .split(/[\s'\-·.,]+/)
    .filter(Boolean);
  if (!chunks.length) return null;
  const out: Syl[] = [];
  for (const chunk of chunks) {
    const parsed = parseChunk(chunk);
    if (!parsed) return null;
    out.push(...parsed);
  }
  return out;
}

function parseChunk(chunk: string): Syl[] | null {
  // Turn the chunk into letters (with any diacritic tone) and digit markers.
  const units: (Letter | { digit: number })[] = [];
  for (const ch of chunk.normalize('NFC')) {
    if (/[0-5]/.test(ch)) units.push({ digit: Number(ch) });
    else if (MARKS[ch]) units.push({ ch: MARKS[ch][0], tone: MARKS[ch][1] });
    else if (/[a-zü]/.test(ch)) units.push({ ch, tone: null });
    else return null;
  }
  const memo = new Map<number, Syl[] | null>();
  const solve = (pos: number): Syl[] | null => {
    if (pos === units.length) return [];
    if (memo.has(pos)) return memo.get(pos)!;
    let result: Syl[] | null = null;
    // Longest syllable first (6 letters max: "zhuang", "shuang").
    for (let len = Math.min(6, units.length - pos); len >= 1 && !result; len--) {
      const slice = units.slice(pos, pos + len);
      if (slice.some((u) => 'digit' in u)) continue;
      const letters = slice as Letter[];
      const base = letters.map((l) => l.ch).join('');
      if (!SYLLABLE_SET.has(base)) continue;
      const marked = letters.filter((l) => l.tone !== null);
      if (marked.length > 1) continue;
      let tone: Tone = marked.length ? (marked[0].tone as Tone) : 0;
      let next = pos + len;
      const after = units[next];
      if (after && 'digit' in after) {
        if (marked.length) continue; // both a mark and a number
        tone = (after.digit === 5 ? 0 : after.digit) as Tone;
        next++;
      }
      const rest = solve(next);
      if (rest) result = [{ base, tone }, ...rest];
    }
    memo.set(pos, result);
    return result;
  };
  return solve(0);
}

/** Put the tone mark on the right vowel: a or e first, then o in "ou", else the last vowel. */
export function markSyllable(base: string, tone: Tone): string {
  if (tone === 0) return base;
  let idx = base.indexOf('a');
  if (idx < 0) idx = base.indexOf('e');
  if (idx < 0 && base.includes('ou')) idx = base.indexOf('o');
  if (idx < 0) {
    for (let i = base.length - 1; i >= 0; i--) {
      if ('iouü'.includes(base[i])) {
        idx = i;
        break;
      }
    }
  }
  if (idx < 0) return base;
  const v = base[idx];
  const marked = TABLE[v][tone - 1];
  return base.slice(0, idx) + marked + base.slice(idx + 1);
}

/** Written pinyin for a word, with an apostrophe before a non-first syllable starting with a, o or e. */
export function formatPinyin(syls: Syl[]): string {
  return syls
    .map((s, i) => (i > 0 && /^[aoe]/.test(s.base) ? "'" : '') + markSyllable(s.base, s.tone))
    .join('');
}

/** Numbered form, used as a canonical key: "qiao1men2", neutral as 0. */
export function numberedPinyin(syls: Syl[]): string {
  return syls.map((s) => `${s.base}${s.tone}`).join(' ');
}
