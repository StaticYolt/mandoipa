import { describe, expect, it } from 'vitest';
import { SYLLABLES } from '../src/data/syllables';
import { WORDS } from '../src/data/words';
import { wordToIpa } from '../src/lib/convert';
import { ipaDistractors, pinyinDistractors } from '../src/lib/distractors';
import { gradeIpa, gradePinyin, parseIpa } from '../src/lib/grade';
import { formatPinyin, parsePinyin } from '../src/lib/pinyin';

const ipa = (pinyin: string, chars?: string) => wordToIpa(parsePinyin(pinyin)!, chars).text;

// Every single-syllable transcription printed in Lin (2007) Ch. 6, (7)–(22).
// Single syllables are word-final, so they take citation values.
const LIN_SYLLABLES: [string, string][] = [
  // (7)
  ['lǘ', '[ly]35'], ['qù', '[tɕʰy]51'], ['běi', '[pei]214'], ['lěng', '[ləŋ]214'], ['gē', '[kɤ]55'],
  ['gǒu', '[kou]214'], ['fó', '[fwo]35'], ['tiào', '[tʰjɑu]51'], ['lán', '[lan]35'], ['huáng', '[xwɑŋ]35'], ['qiān', '[tɕʰjɛn]55'],
  // (9)
  ['xiā', '[ɕja]55'], ['yā', '[ja]55'], ['huài', '[xwai]51'], ['wài', '[wai]51'], ['xuě', '[ɕɥe]214'], ['yuè', '[ɥe]51'], ['yú', '[ɥy]35'],
  // (11a)
  ['zǐ', '[tsɹ̩]214'], ['shí', '[ʂɹ̩]35'], ['bǐ', '[pi]214'], ['yī', '[ji]55'], ['xīn', '[ɕin]55'], ['bǎi', '[pai]214'], ['hēi', '[xei]55'],
  ['tiē', '[tʰje]55'], ['jiā', '[tɕja]55'], ['diàn', '[tjɛn]51'], ['qiú', '[tɕʰjou]35'],
  // Lin prints tīng [tjəŋ]55; her table (2) makes pinyin t aspirated [tʰ], so the rule gives [tʰjəŋ]55.
  ['tīng', '[tʰjəŋ]55'],
  // (11b)
  ['kū', '[kʰu]55'], ['wǔ', '[wu]214'], ['shǒu', '[ʂou]214'], ['huā', '[xwa]55'], ['guì', '[kwei]51'], ['cūn', '[tsʰwən]55'],
  ['jú', '[tɕy]35'], ['xún', '[ɕyn]35'], ['juān', '[tɕɥɛn]55'],
  // (11c)
  ['lǜ', '[ly]51'], ['nüè', '[nɥe]51'],
  // (12)
  ['lèi', '[lei]51'], ['xiě', '[ɕje]214'], ['xué', '[ɕɥe]35'], ['bèn', '[pən]51'], ['èr', '[əɹ]51'], ['huǒ', '[xwo]214'],
  ['wǒ', '[wo]214'], ['bō', '[pwo]55'], ['gāo', '[kɑu]55'], ['dōng', '[tuŋ]55'], ['dà', '[ta]51'], ['huà', '[xwa]51'],
  ['gān', '[kan]55'], ['hǎi', '[xai]214'], ['làng', '[lɑŋ]51'], ['lǎo', '[lɑu]214'], ['liǎn', '[ljɛn]214'], ['xuǎn', '[ɕɥɛn]214'],
  // (13)
  ['yóu', '[jou]35'], ['yún', '[ɥyn]35'], ['wàn', '[wan]51'], ['yuǎn', '[ɥɛn]214'],
  // (16), (17)
  ['bù', '[pu]51'], ['guān', '[kwan]55'], ['tiě', '[tʰje]214'], ['guō', '[kwo]55'], ['ài', '[ai]51'], ['hǎo', '[xɑu]214'],
  ['niǎo', '[njɑu]214'], ['fēi', '[fei]55'], ['shóu', '[ʂou]35'], ['liù', '[ljou]51'], ['duì', '[twei]51'],
  // (18), (19), (20)
  ['nǚ', '[ny]214'], ['juǎn', '[tɕɥɛn]214'], ['pò', '[pʰwo]51'], ['mó', '[mwo]35'], ['duō', '[two]55'], ['guǒ', '[kwo]214'],
  ['zuò', '[tswo]51'], ['shuō', '[ʂwo]55'], ['guǐ', '[kwei]214'], ['qiū', '[tɕʰjou]55'], ['chūn', '[tʂʰwən]55'],
  ['wěi', '[wei]214'], ['wèn', '[wən]51'],
  // (21), (22)
  ['yín', '[jin]35'], ['yíng', '[jəŋ]35'], ['qiáo', '[tɕʰjɑu]35'], ['nián', '[njɛn]35'], ['qiáng', '[tɕʰjɑŋ]35'],
  ['jiē', '[tɕje]55'], ['kuài', '[kʰwai]51'], ['duǎn', '[twan]214'], ['chuáng', '[tʂʰwɑŋ]35'], ['yāo', '[jɑu]55'],
  ['yán', '[jɛn]35'], ['yáng', '[jɑŋ]35'], ['yě', '[je]214'], ['wà', '[wa]51'], ['wǎn', '[wan]214'], ['wáng', '[wɑŋ]35'],
  ['yuán', '[ɥɛn]35'], ['kuān', '[kʰwan]55'], ['biǎo', '[pjɑu]214'],
];

describe('Lin Ch. 6 printed syllables', () => {
  it.each(LIN_SYLLABLES)('%s → %s', (py, expected) => {
    expect(ipa(py)).toBe(expected);
  });
});

describe('Lin Ch. 6 words and exercises', () => {
  const cases: [string, string, string | undefined][] = [
    // (15), (16)
    ['xiǎojiě', '[ɕjɑu]35 [tɕje]214', undefined],
    ['yi1 nian2', '[ji]53 [njɛn]35', '一年'],
    ['yi1 yang4', '[ji]35 [jɑŋ]51', '一样'],
    ['bu4 kuai4', '[pu]35 [kʰwai]51', '不快'],
    // Exercise 2: Lin prints the IPA
    ['bái yù', '[pai]35 [ɥy]51', undefined],
    ['xióngmāo', '[ɕjuŋ]35 [mɑu]55', undefined],
    ['yīngwǔ', '[jəŋ]55 [wu]214', undefined],
    ['xūqiú', '[ɕy]55 [tɕʰjou]35', undefined],
    ['shuǐbō', '[ʂwei]21 [pwo]55', undefined],
    ['níngyuàn', '[njəŋ]35 [ɥɛn]51', undefined],
    ['shīcí', '[ʂɹ̩]55 [tsʰɹ̩]35', undefined],
    ['zhǔnquè', '[tʂwən]21 [tɕʰɥe]51', undefined],
    ['lǚkè', '[ly]21 [kʰɤ]51', undefined],
    ['chéngrèn', '[tʂʰəŋ]35 [ɹən]51', undefined],
    ['hóngyè', '[xuŋ]35 [je]51', undefined],
    // Exercise 1: rule-derived
    ['huīsè', '[xwei]55 [sɤ]51', undefined],
    ['qiāomén', '[tɕʰjɑu]55 [mən]35', undefined],
    ['qúnzi', '[tɕʰyn]35 [tsɹ̩]3', undefined],
    ['tōngxùn', '[tʰuŋ]55 [ɕyn]51', undefined],
    ['jiànshì', '[tɕjɛn]53 [ʂɹ̩]51', undefined],
    ['ruǎnruò', '[ɹwan]21 [ɹwo]51', undefined],
    ['yánzhòng', '[jɛn]35 [tʂuŋ]51', undefined],
    ['yuánliàng', '[ɥɛn]35 [ljɑŋ]51', undefined],
    ['chūnqiū', '[tʂʰwən]55 [tɕʰjou]55', undefined],
    ["nǚ'ér", '[ny]21 [əɹ]35', undefined],
    ['wénpíng', '[wən]35 [pʰjəŋ]35', undefined],
    ['jièmò', '[tɕje]53 [mwo]51', undefined],
  ];
  it.each(cases)('%s → %s', (py, expected, chars) => {
    expect(ipa(py, chars)).toBe(expected);
  });

  it('shows the changed 一/不 mark in pinyin, as Lin writes it', () => {
    expect(formatPinyin(wordToIpa(parsePinyin('yi1 nian2')!, '一年').written)).toBe('yìnián');
    expect(formatPinyin(wordToIpa(parsePinyin('bu4 kuai4')!, '不快').written)).toBe('búkuài');
  });
});

describe('tone rules', () => {
  it('neutral tone is 2 / 3 / 4 / 1 after tones 1 / 2 / 3 / 4', () => {
    expect(ipa('ma1 ma0')).toBe('[ma]55 [ma]2');
    expect(ipa('fang2 zi0')).toBe('[fɑŋ]35 [tsɹ̩]3');
    expect(ipa('wo3 de0')).toBe('[wo]21 [tɤ]4');
    expect(ipa('ba4 ba0')).toBe('[pa]53 [pa]1');
  });
  it('tone 3 runs: all but the last become 35', () => {
    expect(ipa('zhan3 lan3 guan3')).toBe('[tʂan]35 [lan]35 [kwan]214');
  });
  it('一/不 rules fire only on those characters', () => {
    expect(ipa('yi1 yuan4', '医院')).toBe('[ji]55 [ɥɛn]51');
    expect(ipa('bu4 dui4', '不对')).toBe('[pu]35 [twei]51');
    expect(ipa('bu4 hao3', '不好')).toBe('[pu]53 [xɑu]214');
    expect(ipa('yi1 qi3', '一起')).toBe('[ji]53 [tɕʰi]214');
  });
});

describe('inventory and word bank', () => {
  it('every syllable converts, and IPA is unique per syllable', () => {
    const seen = new Map<string, string>();
    for (const s of SYLLABLES) {
      const out = wordToIpa([{ base: s, tone: 1 }]).text;
      expect(seen.get(out), `${s} collides with ${seen.get(out)}`).toBeUndefined();
      seen.set(out, s);
    }
    expect(SYLLABLES.length).toBeGreaterThan(380);
  });
  it('round trip: syllable → IPA → pinyin grader accepts the original', () => {
    for (const s of SYLLABLES) {
      const exp = wordToIpa([{ base: s, tone: 2 }]);
      expect(gradePinyin(`${s}2`, exp).correct, s).toBe(true);
    }
  });
  it('every word parses and converts', () => {
    for (const word of WORDS) {
      const syls = parsePinyin(word.pinyin);
      expect(syls, word.chars).not.toBeNull();
      expect(syls!.length, word.chars).toBe([...word.chars].length);
      expect(() => wordToIpa(syls!, word.chars)).not.toThrow();
    }
  });
});

describe('parsing and grading', () => {
  it('parses marks, numbers, v and u:', () => {
    expect(parsePinyin('qiāomén')).toEqual([{ base: 'qiao', tone: 1 }, { base: 'men', tone: 2 }]);
    expect(parsePinyin('qiao1men2')).toEqual(parsePinyin('qiāomén'));
    expect(parsePinyin('nv3er2')).toEqual(parsePinyin("nǚ'ér"));
    expect(parsePinyin('nu:3 er2')).toEqual(parsePinyin("nǚ'ér"));
    expect(parsePinyin("xī'ān")).toEqual([{ base: 'xi', tone: 1 }, { base: 'an', tone: 1 }]);
    expect(parsePinyin('xiān')).toEqual([{ base: 'xian', tone: 1 }]);
    expect(parsePinyin('notpinyin!')).toBeNull();
  });
  it('typed IPA: brackets and spaces optional, ASCII h for aspiration', () => {
    const exp = wordToIpa(parsePinyin('qiāomén')!);
    expect(gradeIpa('[tɕʰjɑu]55 [mən]35', exp).correct).toBe(true);
    expect(gradeIpa('tɕʰjɑu55mən35', exp).correct).toBe(true);
    expect(gradeIpa('tɕhjɑu55 mən35', exp).correct).toBe(true);
    const wrong = gradeIpa('[tɕjɑu]55 [mən]35', exp);
    expect(wrong.correct).toBe(false);
    expect(wrong.diffs).toEqual([{ index: 0, slots: ['initial'] }]);
  });
  it('apical ɹ̩ is a rime, not the onset ɹ', () => {
    expect(parseIpa('[ʂɹ̩]55')[0]).toEqual({ onset: 'ʂ', glide: '', rime: 'ɹ̩', value: '55' });
    expect(parseIpa('[ɹən]51')[0]).toEqual({ onset: 'ɹ', glide: '', rime: 'ən', value: '51' });
  });
  it('pinyin answers: same IPA counts, Lin spelling shown', () => {
    const exp = wordToIpa(parsePinyin('xiǎojiě')!);
    const g = gradePinyin('xiao2jie3', exp);
    expect(g.correct).toBe(true);
    expect(g.sameSpelling).toBe(false);
    expect(g.expectedPinyin).toBe('xiǎojiě');
    expect(gradePinyin('xiǎojiě', exp).sameSpelling).toBe(true);
    expect(gradePinyin('qiaomen', wordToIpa(parsePinyin('qiāomén')!)).correct).toBe(false);
  });
});

describe('distractors', () => {
  let seed = 7;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  it('IPA distractors: three, distinct, never the answer', () => {
    for (const word of WORDS) {
      const wi = wordToIpa(parsePinyin(word.pinyin)!, word.chars);
      const d = ipaDistractors(wi, rng);
      expect(d.length, word.chars).toBe(3);
      expect(new Set(d).size).toBe(3);
      expect(d).not.toContain(wi.text);
    }
  });
  it('every syllable at every tone gets three options both ways', () => {
    for (const base of SYLLABLES)
      for (const tone of [1, 2, 3, 4] as const) {
        const wi = wordToIpa([{ base, tone }]);
        expect(ipaDistractors(wi, rng).length, `${base}${tone}`).toBe(3);
        expect(pinyinDistractors(wi, undefined, rng).length, `${base}${tone}`).toBe(3);
      }
  });
  it('pinyin distractors: three, never giving the same IPA', () => {
    for (const word of WORDS) {
      const wi = wordToIpa(parsePinyin(word.pinyin)!, word.chars);
      const d = pinyinDistractors(wi, word.chars, rng);
      expect(d.length, word.chars).toBe(3);
      for (const opt of d) {
        const g = gradePinyin(opt, wi);
        expect(g.correct, `${word.chars}: ${opt}`).toBe(false);
      }
    }
  });
});
