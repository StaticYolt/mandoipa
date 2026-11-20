// Everything for the "IPA symbols" section: the pulmonic consonant chart and a palette of the rest.

export const PLACES = [
  'Bilabial', 'Labiodental', 'Dental', 'Alveolar', 'Postalveolar', 'Retroflex', 'Palatal', 'Velar', 'Uvular', 'Pharyngeal', 'Glottal',
];

export interface ConsonantCell {
  col: number; // index into PLACES
  span?: number;
  vl?: string; // voiceless (left)
  vd?: string; // voiced (right)
}

export interface ConsonantRow {
  manner: string;
  cells: ConsonantCell[];
}

// IPA pulmonic consonants. Dental/alveolar/postalveolar share one cell except for fricatives.
export const CONSONANT_ROWS: ConsonantRow[] = [
  { manner: 'Plosive', cells: [{ col: 0, vl: 'p', vd: 'b' }, { col: 1 }, { col: 2, span: 3, vl: 't', vd: 'd' }, { col: 5, vl: 'ʈ', vd: 'ɖ' }, { col: 6, vl: 'c', vd: 'ɟ' }, { col: 7, vl: 'k', vd: 'ɡ' }, { col: 8, vl: 'q', vd: 'ɢ' }, { col: 9 }, { col: 10, vl: 'ʔ' }] },
  { manner: 'Nasal', cells: [{ col: 0, vd: 'm' }, { col: 1, vd: 'ɱ' }, { col: 2, span: 3, vd: 'n' }, { col: 5, vd: 'ɳ' }, { col: 6, vd: 'ɲ' }, { col: 7, vd: 'ŋ' }, { col: 8, vd: 'ɴ' }, { col: 9 }, { col: 10 }] },
  { manner: 'Trill', cells: [{ col: 0, vd: 'ʙ' }, { col: 1 }, { col: 2, span: 3, vd: 'r' }, { col: 5 }, { col: 6 }, { col: 7 }, { col: 8, vd: 'ʀ' }, { col: 9 }, { col: 10 }] },
  { manner: 'Tap or flap', cells: [{ col: 0 }, { col: 1, vd: 'ⱱ' }, { col: 2, span: 3, vd: 'ɾ' }, { col: 5, vd: 'ɽ' }, { col: 6 }, { col: 7 }, { col: 8 }, { col: 9 }, { col: 10 }] },
  { manner: 'Fricative', cells: [{ col: 0, vl: 'ɸ', vd: 'β' }, { col: 1, vl: 'f', vd: 'v' }, { col: 2, vl: 'θ', vd: 'ð' }, { col: 3, vl: 's', vd: 'z' }, { col: 4, vl: 'ʃ', vd: 'ʒ' }, { col: 5, vl: 'ʂ', vd: 'ʐ' }, { col: 6, vl: 'ç', vd: 'ʝ' }, { col: 7, vl: 'x', vd: 'ɣ' }, { col: 8, vl: 'χ', vd: 'ʁ' }, { col: 9, vl: 'ħ', vd: 'ʕ' }, { col: 10, vl: 'h', vd: 'ɦ' }] },
  { manner: 'Lateral fricative', cells: [{ col: 0 }, { col: 1 }, { col: 2, span: 3, vl: 'ɬ', vd: 'ɮ' }, { col: 5 }, { col: 6 }, { col: 7 }, { col: 8 }, { col: 9 }, { col: 10 }] },
  { manner: 'Approximant', cells: [{ col: 0 }, { col: 1, vd: 'ʋ' }, { col: 2, span: 3, vd: 'ɹ' }, { col: 5, vd: 'ɻ' }, { col: 6, vd: 'j' }, { col: 7, vd: 'ɰ' }, { col: 8 }, { col: 9 }, { col: 10 }] },
  { manner: 'Lateral approximant', cells: [{ col: 0 }, { col: 1 }, { col: 2, span: 3, vd: 'l' }, { col: 5, vd: 'ɭ' }, { col: 6, vd: 'ʎ' }, { col: 7, vd: 'ʟ' }, { col: 8 }, { col: 9 }, { col: 10 }] },
];

/** Lin's consonants that have a cell on the pulmonic chart (highlighted there). */
export const LIN_ON_CHART = new Set(['p', 'm', 'f', 't', 'n', 'l', 'k', 'x', 'ŋ', 's', 'ʂ', 'ɹ']);

/** All of Lin's consonants (1)–(5), with the pinyin letter. Affricates and aspirates have no grid cell. */
export const LIN_CONSONANTS: [string, string][] = [
  ['p', 'b'], ['pʰ', 'p'], ['m', 'm'], ['f', 'f'],
  ['t', 'd'], ['tʰ', 't'], ['n', 'n'], ['l', 'l'],
  ['k', 'g'], ['kʰ', 'k'], ['x', 'h'], ['ŋ', 'ng'],
  ['ts', 'z'], ['tsʰ', 'c'], ['s', 's'],
  ['tʂ', 'zh'], ['tʂʰ', 'ch'], ['ʂ', 'sh'], ['ɹ', 'r'],
  ['tɕ', 'j'], ['tɕʰ', 'q'], ['ɕ', 'x'],
];

export interface PaletteSymbol {
  sym: string; // what gets copied
  label?: string; // what is shown (diacritics sit on ◌)
  name: string;
}

export interface PaletteGroup {
  title: string;
  note?: string;
  symbols: PaletteSymbol[];
}

const s = (sym: string, name: string, label?: string): PaletteSymbol => ({ sym, name, label });
const d = (sym: string, name: string): PaletteSymbol => ({ sym, name, label: `◌${sym}` });

export const PALETTE: PaletteGroup[] = [
  {
    title: 'Diacritics',
    note: 'Shown on ◌; the mark alone is copied.',
    symbols: [
      s('ʰ', 'aspirated'), d('̩', 'syllabic'), d('̯', 'non-syllabic'), d('̃', 'nasalized'),
      d('̥', 'voiceless'), d('̬', 'voiced'), s('ʷ', 'labialized'), s('ʲ', 'palatalized'),
      s('˞', 'rhoticity'), d('̚', 'no audible release'), d('̹', 'more rounded'), d('̜', 'less rounded'),
    ],
  },
  {
    title: 'Tone letters, length and stress',
    symbols: [
      s('˥', 'extra-high tone (5)'), s('˦', 'high tone (4)'), s('˧', 'mid tone (3)'), s('˨', 'low tone (2)'), s('˩', 'extra-low tone (1)'),
      s('ː', 'long'), s('ˑ', 'half-long'), s('ˈ', 'primary stress'), s('ˌ', 'secondary stress'),
    ],
  },
  {
    title: 'Brackets and boundaries',
    symbols: [s('[', 'open phonetic bracket'), s(']', 'close phonetic bracket'), s('/', 'phonemic slash'), s('.', 'syllable break'), s('|', 'minor group'), s('‖', 'major group')],
  },
  {
    title: 'Affricates',
    symbols: [s('ts', 'voiceless alveolar affricate'), s('dz', 'voiced alveolar affricate'), s('tʃ', 'voiceless postalveolar affricate'), s('dʒ', 'voiced postalveolar affricate'), s('tɕ', 'voiceless alveolo-palatal affricate'), s('dʑ', 'voiced alveolo-palatal affricate'), s('tʂ', 'voiceless retroflex affricate'), s('dʐ', 'voiced retroflex affricate')],
  },
  {
    title: 'Other consonants',
    symbols: [s('ʍ', 'voiceless labial-velar fricative'), s('w', 'labial-velar approximant'), s('ɥ', 'labial-palatal approximant'), s('ʜ', 'voiceless epiglottal fricative'), s('ʢ', 'voiced epiglottal fricative'), s('ʡ', 'epiglottal plosive'), s('ɕ', 'voiceless alveolo-palatal fricative'), s('ʑ', 'voiced alveolo-palatal fricative'), s('ɺ', 'lateral flap'), s('ɧ', 'sj-sound')],
  },
  {
    title: 'Non-pulmonic',
    symbols: [s('ʘ', 'bilabial click'), s('ǀ', 'dental click'), s('ǃ', 'postalveolar click'), s('ǂ', 'palatoalveolar click'), s('ǁ', 'alveolar lateral click'), s('ɓ', 'bilabial implosive'), s('ɗ', 'dental/alveolar implosive'), s('ʄ', 'palatal implosive'), s('ɠ', 'velar implosive'), s('ʛ', 'uvular implosive'), s('ʼ', 'ejective')],
  },
  {
    title: 'Other Mandarin notations (not Lin’s)',
    note: 'Useful for reading other sources. The quiz never accepts these.',
    symbols: [s('ɿ', 'apical vowel after z, c, s (Sinological)'), s('ʅ', 'apical vowel after zh, ch, sh (Sinological)'), s('ɻ̩', 'syllabic retroflex approximant'), s('ʈʂ', 'retroflex affricate (strict IPA)'), s('ʐ', 'voiced retroflex fricative (for r)'), s('ɚ', 'r-colored schwa (for er)')],
  },
];

/** Buttons under the typed quiz input: every symbol in Lin's set that isn't on a normal keyboard. */
export const QUIZ_PALETTE = ['ʰ', 'tɕ', 'tʂ', 'ts', 'ɕ', 'ʂ', 'x', 'ɹ', 'ŋ', 'j', 'w', 'ɥ', 'y', 'ɤ', 'ə', 'ɛ', 'ɑ', 'ɹ̩', 'əɹ'];
