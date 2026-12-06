// Symbols for the "IPA symbols" section (Lin's consonants) and the quiz input palette.

/** All of Lin's consonants (1)–(5), with the pinyin letter. */
export const LIN_CONSONANTS: [string, string][] = [
  ['p', 'b'], ['pʰ', 'p'], ['m', 'm'], ['f', 'f'],
  ['t', 'd'], ['tʰ', 't'], ['n', 'n'], ['l', 'l'],
  ['k', 'g'], ['kʰ', 'k'], ['x', 'h'], ['ŋ', 'ng'],
  ['ts', 'z'], ['tsʰ', 'c'], ['s', 's'],
  ['tʂ', 'zh'], ['tʂʰ', 'ch'], ['ʂ', 'sh'], ['ɹ', 'r'],
  ['tɕ', 'j'], ['tɕʰ', 'q'], ['ɕ', 'x'],
];

/** Buttons under the typed quiz input: every symbol in Lin's set that isn't on a normal keyboard. */
export const QUIZ_PALETTE = ['ʰ', 'tɕ', 'tʂ', 'ts', 'ɕ', 'ʂ', 'x', 'ɹ', 'ŋ', 'j', 'w', 'ɥ', 'y', 'ɤ', 'ə', 'ɛ', 'ɑ', 'ɹ̩', 'əɹ'];
