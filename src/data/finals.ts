// Lin (2007) Ch. 6, (6)–(22): pinyin finals and their IPA.
// Keys are "underlying" finals: pinyin abbreviations are expanded first
// (iu → iou, ui → uei, un → uen, u after j/q/x → ü, o after b/p/m/f → uo),
// and y/w spellings are mapped back (yi → i, wu → u, yu → ü, ...).

export interface Final {
  key: string; // underlying final
  spelled: string; // how pinyin writes it after a consonant (for the reference table)
  glide: '' | 'j' | 'w' | 'ɥ';
  rime: string;
  // Zero-initial form (Lin's Spelling Conventions 4–5): glide + rime, if different.
  zero?: { glide: 'j' | 'w' | 'ɥ'; rime: string; spelled: string };
  zeroSpelled: string; // y/w spelling of the zero-initial syllable
  note: string; // plain-language rule for feedback
  source: string; // Lin's printed example
  status: 'Textbook example' | 'Inferred';
}

export const FINALS: Final[] = [
  { key: 'a', spelled: 'a', glide: '', rime: 'a', zeroSpelled: 'a', note: 'a at the end of a syllable is [a].', source: '(12c) dà [ta]51', status: 'Textbook example' },
  { key: 'e', spelled: 'e', glide: '', rime: 'ɤ', zeroSpelled: 'e', note: 'e as the only vowel is [ɤ].', source: '(12a) gē [kɤ]55', status: 'Textbook example' },
  { key: 'ai', spelled: 'ai', glide: '', rime: 'ai', zeroSpelled: 'ai', note: 'ai is [ai]: a before i stays front [a].', source: '(17b) ài [ai]51', status: 'Textbook example' },
  { key: 'ei', spelled: 'ei', glide: '', rime: 'ei', zeroSpelled: 'ei', note: 'ei is [ei]: e next to i is [e].', source: '(11a) hēi [xei]55', status: 'Textbook example' },
  { key: 'ao', spelled: 'ao', glide: '', rime: 'ɑu', zeroSpelled: 'ao', note: 'ao is [ɑu]: a before o is back [ɑ], and o here is [u].', source: '(12b) gāo [kɑu]55', status: 'Textbook example' },
  { key: 'ou', spelled: 'ou', glide: '', rime: 'ou', zeroSpelled: 'ou', note: 'ou is [ou].', source: '(12b) gǒu [kou]214', status: 'Textbook example' },
  { key: 'an', spelled: 'an', glide: '', rime: 'an', zeroSpelled: 'an', note: 'an is [an]: a before n is front [a].', source: '(12c) gān [kan]55', status: 'Textbook example' },
  { key: 'en', spelled: 'en', glide: '', rime: 'ən', zeroSpelled: 'en', note: 'e before n is [ə].', source: '(12a) bèn [pən]51', status: 'Textbook example' },
  { key: 'ang', spelled: 'ang', glide: '', rime: 'ɑŋ', zeroSpelled: 'ang', note: 'a before ng is back [ɑ].', source: '(12c) làng [lɑŋ]51', status: 'Textbook example' },
  { key: 'eng', spelled: 'eng', glide: '', rime: 'əŋ', zeroSpelled: 'eng', note: 'e before ng is [ə].', source: '(12a) lěng [ləŋ]214', status: 'Textbook example' },
  { key: 'ong', spelled: 'ong', glide: '', rime: 'uŋ', zeroSpelled: 'ong', note: 'o before ng is [u], so ong is [uŋ].', source: '(12b) dōng [tuŋ]55', status: 'Textbook example' },
  { key: 'er', spelled: 'er', glide: '', rime: 'əɹ', zeroSpelled: 'er', note: 'er is the rhotacized vowel [əɹ].', source: '(12a) èr [əɹ]51', status: 'Textbook example' },
  { key: '-i', spelled: '-i', glide: '', rime: 'ɹ̩', zeroSpelled: '', note: 'i after z, c, s, zh, ch, sh, r is the apical vowel [ɹ̩], not [i].', source: '(11a) zǐ [tsɹ̩]214, shí [ʂɹ̩]35', status: 'Textbook example' },

  { key: 'i', spelled: 'i', glide: '', rime: 'i', zero: { glide: 'j', rime: 'i', spelled: 'yi' }, zeroSpelled: 'yi', note: 'i as the only vowel is [i]; with no initial, a glide is added: yi is [ji].', source: '(11a) bǐ [pi]214, yī [ji]55', status: 'Textbook example' },
  { key: 'ia', spelled: 'ia', glide: 'j', rime: 'a', zeroSpelled: 'ya', note: 'i before a vowel is the glide [j].', source: '(11a) jiā [tɕja]55; (13a) yā [ja]55', status: 'Textbook example' },
  { key: 'ie', spelled: 'ie', glide: 'j', rime: 'e', zeroSpelled: 'ye', note: 'i before a vowel is [j], and e next to i is [e].', source: '(11a) tiē [tʰje]55; (22) yě [je]214', status: 'Textbook example' },
  { key: 'iao', spelled: 'iao', glide: 'j', rime: 'ɑu', zeroSpelled: 'yao', note: 'iao is [jɑu]: glide [j], then ao [ɑu].', source: '(12b) tiào [tʰjɑu]51; (22) yāo [jɑu]55', status: 'Textbook example' },
  { key: 'iou', spelled: 'iu', glide: 'j', rime: 'ou', zeroSpelled: 'you', note: 'iu is short for iou, so it is [jou] (Spelling Convention 3).', source: '(11a) qiú [tɕʰjou]35; (13a) yóu [jou]35', status: 'Textbook example' },
  { key: 'ian', spelled: 'ian', glide: 'j', rime: 'ɛn', zeroSpelled: 'yan', note: 'a between i and n is [ɛ], so ian is [jɛn].', source: '(12c) liǎn [ljɛn]214; (22) yán [jɛn]35', status: 'Textbook example' },
  { key: 'in', spelled: 'in', glide: '', rime: 'in', zero: { glide: 'j', rime: 'in', spelled: 'yin' }, zeroSpelled: 'yin', note: 'in is [in]; with no initial, a glide is added: yin is [jin].', source: '(11a) xīn [ɕin]55; (21) yín [jin]35', status: 'Textbook example' },
  { key: 'iang', spelled: 'iang', glide: 'j', rime: 'ɑŋ', zeroSpelled: 'yang', note: 'iang is [jɑŋ]: glide [j], a before ng is [ɑ].', source: '(22) qiáng [tɕʰjɑŋ]35, yáng [jɑŋ]35', status: 'Textbook example' },
  { key: 'ing', spelled: 'ing', glide: 'j', rime: 'əŋ', zeroSpelled: 'ying', note: 'ing is [jəŋ]: [i] can’t sit right before [ŋ], so it becomes [j] and a schwa goes in.', source: '(11a) tīng [tjəŋ]55; (21) yíng [jəŋ]35', status: 'Textbook example' },
  { key: 'iong', spelled: 'iong', glide: 'j', rime: 'uŋ', zeroSpelled: 'yong', note: 'iong is [juŋ]: glide [j], then ong [uŋ].', source: 'Ex. 2a xióng [ɕjuŋ]35 (p. 128 prints [iuŋ])', status: 'Textbook example' },

  { key: 'u', spelled: 'u', glide: '', rime: 'u', zero: { glide: 'w', rime: 'u', spelled: 'wu' }, zeroSpelled: 'wu', note: 'u as the only vowel is [u]; with no initial, a glide is added: wu is [wu].', source: '(11b) kū [kʰu]55, wǔ [wu]214', status: 'Textbook example' },
  { key: 'ua', spelled: 'ua', glide: 'w', rime: 'a', zeroSpelled: 'wa', note: 'u before a vowel is the glide [w].', source: '(11b) huā [xwa]55; (22) wà [wa]51', status: 'Textbook example' },
  { key: 'uo', spelled: 'uo', glide: 'w', rime: 'o', zeroSpelled: 'wo', note: 'uo is [wo]: u before a vowel is [w], o next to w is [o].', source: '(19) duō [two]55; (12b) wǒ [wo]214', status: 'Textbook example' },
  { key: 'uai', spelled: 'uai', glide: 'w', rime: 'ai', zeroSpelled: 'wai', note: 'uai is [wai].', source: '(9b) huài [xwai]51, wài [wai]51', status: 'Textbook example' },
  { key: 'uei', spelled: 'ui', glide: 'w', rime: 'ei', zeroSpelled: 'wei', note: 'ui is short for uei, so it is [wei] (Spelling Convention 3).', source: '(11b) guì [kwei]51; (20) wěi [wei]214', status: 'Textbook example' },
  { key: 'uan', spelled: 'uan', glide: 'w', rime: 'an', zeroSpelled: 'wan', note: 'uan is [wan].', source: '(22) duǎn [twan]214; (13b) wàn [wan]51', status: 'Textbook example' },
  { key: 'uen', spelled: 'un', glide: 'w', rime: 'ən', zeroSpelled: 'wen', note: 'un is short for uen, so it is [wən] (Spelling Convention 3).', source: '(11b) cūn [tsʰwən]55; (20) wèn [wən]51', status: 'Textbook example' },
  { key: 'uang', spelled: 'uang', glide: 'w', rime: 'ɑŋ', zeroSpelled: 'wang', note: 'uang is [wɑŋ]: a before ng is [ɑ].', source: '(22) chuáng [tʂʰwɑŋ]35, wáng [wɑŋ]35', status: 'Textbook example' },
  { key: 'ueng', spelled: 'ueng', glide: 'w', rime: 'əŋ', zeroSpelled: 'weng', note: 'weng is [wəŋ]: e before ng is [ə].', source: '(12a) e before ng is [ə]; no printed example', status: 'Inferred' },

  { key: 'ü', spelled: 'ü (u after j, q, x)', glide: '', rime: 'y', zero: { glide: 'ɥ', rime: 'y', spelled: 'yu' }, zeroSpelled: 'yu', note: 'ü (written u after j, q, x and y) is [y]; with no initial, yu is [ɥy].', source: '(11c) lǜ [ly]51; (11b) qù [tɕʰy]51; (13c) yú [ɥy]35', status: 'Textbook example' },
  { key: 'üe', spelled: 'üe (ue after j, q, x)', glide: 'ɥ', rime: 'e', zeroSpelled: 'yue', note: 'ü before a vowel is the glide [ɥ], and e after it is [e].', source: '(11c) nüè [nɥe]51; (11b) xuě [ɕɥe]214; (13c) yuè [ɥe]51', status: 'Textbook example' },
  { key: 'üan', spelled: 'üan (uan after j, q, x)', glide: 'ɥ', rime: 'ɛn', zeroSpelled: 'yuan', note: 'üan is [ɥɛn]: glide [ɥ], and a before n after it is [ɛ].', source: '(11b) juān [tɕɥɛn]55; (13c) yuǎn [ɥɛn]214', status: 'Textbook example' },
  { key: 'ün', spelled: 'ün (un after j, q, x)', glide: '', rime: 'yn', zero: { glide: 'ɥ', rime: 'yn', spelled: 'yun' }, zeroSpelled: 'yun', note: 'un after j, q, x is really ün, so it is [yn]; yun is [ɥyn].', source: '(11b) xún [ɕyn]35; (13a) yún [ɥyn]35', status: 'Textbook example' },
];

export const FINAL_BY_KEY = new Map(FINALS.map((f) => [f.key, f]));

// Zero-initial spellings (y/w) → underlying final.
export const ZERO_SPELLINGS: Record<string, string> = Object.fromEntries(
  FINALS.filter((f) => f.zeroSpelled && f.zeroSpelled !== f.key).map((f) => [f.zeroSpelled, f.key]),
);
