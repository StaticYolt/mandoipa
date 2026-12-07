// The IPA vowel chart (28 symbols) plus the Putonghua sounds the trapezoid can't place.
// height: 0 close … 6 open. backness: 0 front … 4 back.

export interface Example {
  pinyin: string;
  ipa: string;
  gloss: string;
  ref: string;
}

export interface Vowel {
  id: string; // audio file name: audio/<id>.wav
  symbol: string;
  name: string;
  height: number;
  backness: number;
  rounded: boolean;
  putonghua: boolean;
  pinyin?: string; // which pinyin letters map to it (Lin)
  examples?: Example[];
}

const v = (symbol: string, height: number, backness: number, rounded: boolean, name: string, extra: Partial<Vowel> = {}): Vowel => ({
  id: name.replace(/\s+/g, '-'),
  symbol,
  name,
  height,
  backness,
  rounded,
  putonghua: false,
  ...extra,
});

const ex = (pinyin: string, ipa: string, gloss: string, ref: string): Example => ({ pinyin, ipa, gloss, ref });

export const VOWELS: Vowel[] = [
  v('i', 0, 0, false, 'close front unrounded', {
    putonghua: true,
    pinyin: 'i as the only vowel, except after z, c, s, zh, ch, sh, r (also the second half of ai, ei)',
    examples: [ex('bǐ', '[pi]214', 'pen', '(11a)'), ex('xīn', '[ɕin]55', 'new', '(11a)')],
  }),
  v('y', 0, 0, true, 'close front rounded', {
    putonghua: true,
    pinyin: 'ü after n, l; u after j, q, x and y',
    examples: [ex('lǜ', '[ly]51', 'green', '(11c)'), ex('qù', '[tɕʰy]51', 'go', '(11b)')],
  }),
  v('ɨ', 0, 2, false, 'close central unrounded'),
  v('ʉ', 0, 2, true, 'close central rounded'),
  v('ɯ', 0, 4, false, 'close back unrounded'),
  v('u', 0, 4, true, 'close back rounded', {
    putonghua: true,
    pinyin: 'u as the only vowel in a syllable with no ending; o before ng (ong) (also the second half of ou, ao, iao)',
    examples: [ex('kū', '[kʰu]55', 'cry', '(11b)'), ex('dōng', '[tuŋ]55', 'east', '(12b)')],
  }),
  v('ɪ', 1, 1, false, 'near-close near-front unrounded'),
  v('ʏ', 1, 1, true, 'near-close near-front rounded'),
  v('ʊ', 1, 3, true, 'near-close near-back rounded'),
  v('e', 2, 0, false, 'close-mid front unrounded', {
    putonghua: true,
    pinyin: 'e next to i (ei, ie) and after ü (üe, ue after j, q, x)',
    examples: [ex('lèi', '[lei]51', 'tired', '(12a)'), ex('xué', '[ɕɥe]35', 'to learn', '(12a)')],
  }),
  v('ø', 2, 0, true, 'close-mid front rounded'),
  v('ɘ', 2, 2, false, 'close-mid central unrounded'),
  v('ɵ', 2, 2, true, 'close-mid central rounded'),
  v('ɤ', 2, 4, false, 'close-mid back unrounded', {
    putonghua: true,
    pinyin: 'e as the only vowel (ge, he, e)',
    examples: [ex('gē', '[kɤ]55', 'song', '(12a)')],
  }),
  v('o', 2, 4, true, 'close-mid back rounded', {
    putonghua: true,
    pinyin: 'o next to u or w (ou, uo, wo, and o after b, p, m, f)',
    examples: [ex('gǒu', '[kou]214', 'dog', '(12b)'), ex('bō', '[pwo]55', 'wave', '(12b)')],
  }),
  v('ə', 3, 2, false, 'mid central', {
    putonghua: true,
    pinyin: 'e before n, ng, r (en, eng, er); also the schwa in ing [jəŋ] and un [wən]',
    examples: [ex('bèn', '[pən]51', 'stupid', '(12a)'), ex('lěng', '[ləŋ]214', 'cold', '(12a)')],
  }),
  v('ɛ', 4, 0, false, 'open-mid front unrounded', {
    putonghua: true,
    pinyin: 'a between i or ü and n (ian, üan)',
    examples: [ex('liǎn', '[ljɛn]214', 'face', '(12c)'), ex('xuǎn', '[ɕɥɛn]214', 'choose', '(12c)')],
  }),
  v('œ', 4, 0, true, 'open-mid front rounded'),
  v('ɜ', 4, 2, false, 'open-mid central unrounded'),
  v('ɞ', 4, 2, true, 'open-mid central rounded'),
  v('ʌ', 4, 4, false, 'open-mid back unrounded'),
  v('ɔ', 4, 4, true, 'open-mid back rounded'),
  v('æ', 5, 0, false, 'near-open front unrounded'),
  v('ɐ', 5, 2, false, 'near-open central'),
  v('a', 6, 0, false, 'open front unrounded', {
    putonghua: true,
    pinyin: 'a at the end of a syllable or before n, i (a, an, ai)',
    examples: [ex('dà', '[ta]51', 'big', '(12c)'), ex('gān', '[kan]55', 'dry', '(12c)')],
  }),
  v('ɶ', 6, 0, true, 'open front rounded'),
  v('ɑ', 6, 4, false, 'open back unrounded', {
    putonghua: true,
    pinyin: 'a before ng or o (ang, ao)',
    examples: [ex('làng', '[lɑŋ]51', 'wave', '(12c)'), ex('lǎo', '[lɑu]214', 'old', '(12c)')],
  }),
  v('ɒ', 6, 4, true, 'open back rounded'),
];

/** Putonghua sounds with no place on the trapezoid: apical and rhotacized vowels, glides. */
export const TRAY: Vowel[] = [
  {
    id: 'apical-vowel',
    symbol: 'ɹ̩',
    name: 'apical (syllabic) vowel',
    height: 0,
    backness: 2,
    rounded: false,
    putonghua: true,
    pinyin: 'i after z, c, s, zh, ch, sh, r — Lin uses this one symbol for both groups',
    examples: [ex('zǐ', '[tsɹ̩]214', 'purple', '(11a)'), ex('shí', '[ʂɹ̩]35', 'ten', '(11a)')],
  },
  {
    id: 'rhotacized-mid-central',
    symbol: 'əɹ',
    name: 'rhotacized mid central vowel',
    height: 3,
    backness: 2,
    rounded: false,
    putonghua: true,
    pinyin: 'er',
    examples: [ex('èr', '[əɹ]51', 'two', '(12a)')],
  },
  {
    id: 'palatal-glide',
    symbol: 'j',
    name: 'palatal glide',
    height: 0,
    backness: 0,
    rounded: false,
    putonghua: true,
    pinyin: 'i before a vowel; y at the start of a syllable',
    examples: [ex('xiā', '[ɕja]55', 'shrimp', '(9a)'), ex('yā', '[ja]55', 'duck', '(13a)')],
  },
  {
    id: 'labial-velar-glide',
    symbol: 'w',
    name: 'labial-velar glide',
    height: 0,
    backness: 4,
    rounded: true,
    putonghua: true,
    pinyin: 'u before a vowel; w at the start of a syllable',
    examples: [ex('huài', '[xwai]51', 'bad, broken', '(9b)'), ex('wàn', '[wan]51', 'ten thousand', '(13b)')],
  },
  {
    id: 'labial-palatal-glide',
    symbol: 'ɥ',
    name: 'labial-palatal glide',
    height: 0,
    backness: 0,
    rounded: true,
    putonghua: true,
    pinyin: 'ü (u after j, q, x) before a vowel; yu at the start of a syllable',
    examples: [ex('xuě', '[ɕɥe]214', 'snow', '(9c)'), ex('yuè', '[ɥe]51', 'moon, month', '(13c)')],
  },
];
