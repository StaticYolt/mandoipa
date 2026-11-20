// Lin (2007) Ch. 6, (1)–(5): pinyin initials and their IPA.
export interface Initial {
  pinyin: string;
  ipa: string;
  group: string; // Lin's grouping
  note: string; // one plain sentence, used in quiz feedback
}

export const INITIALS: Initial[] = [
  { pinyin: 'b', ipa: 'p', group: 'Labials (1)', note: 'Pinyin b is unaspirated [p], not voiced [b].' },
  { pinyin: 'p', ipa: 'pʰ', group: 'Labials (1)', note: 'Pinyin p is aspirated [pʰ].' },
  { pinyin: 'm', ipa: 'm', group: 'Labials (1)', note: 'Pinyin m is [m].' },
  { pinyin: 'f', ipa: 'f', group: 'Labials (1)', note: 'Pinyin f is [f].' },
  { pinyin: 'd', ipa: 't', group: 'Dental stops and lateral (2)', note: 'Pinyin d is unaspirated [t], not voiced [d].' },
  { pinyin: 't', ipa: 'tʰ', group: 'Dental stops and lateral (2)', note: 'Pinyin t is aspirated [tʰ].' },
  { pinyin: 'n', ipa: 'n', group: 'Dental stops and lateral (2)', note: 'Pinyin n is [n].' },
  { pinyin: 'l', ipa: 'l', group: 'Dental stops and lateral (2)', note: 'Pinyin l is [l].' },
  { pinyin: 'g', ipa: 'k', group: 'Velars (3)', note: 'Pinyin g is unaspirated [k], not voiced [ɡ].' },
  { pinyin: 'k', ipa: 'kʰ', group: 'Velars (3)', note: 'Pinyin k is aspirated [kʰ].' },
  { pinyin: 'h', ipa: 'x', group: 'Velars (3)', note: 'Pinyin h is the velar fricative [x], not [h].' },
  { pinyin: 'z', ipa: 'ts', group: 'Dental affricates/fricative (4)', note: 'Pinyin z is unaspirated [ts].' },
  { pinyin: 'c', ipa: 'tsʰ', group: 'Dental affricates/fricative (4)', note: 'Pinyin c is aspirated [tsʰ].' },
  { pinyin: 's', ipa: 's', group: 'Dental affricates/fricative (4)', note: 'Pinyin s is [s].' },
  { pinyin: 'zh', ipa: 'tʂ', group: 'Post-alveolars (4)', note: 'Pinyin zh is unaspirated [tʂ].' },
  { pinyin: 'ch', ipa: 'tʂʰ', group: 'Post-alveolars (4)', note: 'Pinyin ch is aspirated [tʂʰ].' },
  { pinyin: 'sh', ipa: 'ʂ', group: 'Post-alveolars (4)', note: 'Pinyin sh is [ʂ].' },
  { pinyin: 'r', ipa: 'ɹ', group: 'Post-alveolars (4)', note: 'Pinyin r is [ɹ] in Lin.' },
  { pinyin: 'j', ipa: 'tɕ', group: 'Alveolo-palatals (5)', note: 'Pinyin j is unaspirated [tɕ].' },
  { pinyin: 'q', ipa: 'tɕʰ', group: 'Alveolo-palatals (5)', note: 'Pinyin q is aspirated [tɕʰ].' },
  { pinyin: 'x', ipa: 'ɕ', group: 'Alveolo-palatals (5)', note: 'Pinyin x is [ɕ].' },
];

export const INITIAL_BY_PINYIN = new Map(INITIALS.map((i) => [i.pinyin, i]));
// Longest first, so "zh" is tried before "z".
export const INITIAL_PINYIN_ORDER = INITIALS.map((i) => i.pinyin).sort((a, b) => b.length - a.length);
// IPA onsets, longest first, for tokenizing typed IPA.
export const ONSET_IPA_ORDER = [...new Set(INITIALS.map((i) => i.ipa))].sort((a, b) => b.length - a.length);
