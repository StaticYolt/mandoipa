# MandoIPA Trainer

A static site for learning Putonghua IPA in the conventions of Yen-Hwei Lin, *The Sounds of Chinese* (Cambridge, 2007), Chapter 6.

- **Vowel chart**: click a vowel to hear it and copy it. Putonghua vowels sit on a tinted circle; an "off the chart" tray holds [ɹ̩], [əɹ] and the glides.
- **Putonghua consonants**: Lin's 22 Putonghua consonants with their pinyin letters, each one click from the clipboard.
- **Finals** and **Tones**: the tables every answer is computed from.
- **Quiz**: pinyin → IPA and IPA → pinyin, multiple choice or typed, syllables or words. Wrong answers show which part (initial, glide, rime, tone) broke and the rule behind it.

## Develop

```sh
npm install
npm run dev      # local server
npm test         # 147 tests, including every transcription printed in Lin Ch. 6
npm run build    # static site in dist/
```

## Deploy to GitHub Pages

Push to `main`, then in the repo's **Settings → Pages**, set **Source** to **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` tests, builds and publishes. The build uses a relative base path, so any repo name works.

## Where things live

| Path | What |
| --- | --- |
| `src/data/initials.ts`, `finals.ts` | Lin's pinyin ↔ IPA tables, with her example numbers |
| `src/data/syllables.ts` | The syllable inventory used for syllable questions |
| `src/data/words.ts` | Quiz words (Lin's exercises plus common words) and the "Where the rules stop" list |
| `src/lib/convert.ts` | Pinyin → Lin IPA, including tone 3 sandhi, 21/53, neutral tones and 一/不 |
| `src/lib/grade.ts`, `distractors.ts` | Answer grading and wrong options |
| `src/ui/` | Vowel chart, symbols section, conventions, quiz |
| `public/audio/` | Drop recordings here (see below) |

## Audio

Each vowel looks for `public/audio/<id>.wav` first, where `<id>` is the vowel's name with dashes, e.g. `close-mid-back-unrounded.wav`, `apical-vowel.wav`, `palatal-glide.wav` (see `src/data/vowels.ts`). All 28 chart vowels and the five off-chart sounds have recordings (chart vowels: Freesound "IPA Vowels" pack, CC0; see `public/audio/CREDITS.txt`). If a file is missing, the browser plays a synthesized placeholder. Adding a file needs no code change.

## Chinese font

Only the characters the site shows are included from Noto Sans SC. After editing `words.ts`, run `pip install fonttools brotli` then `python3 scripts/subset_cjk.py`.

## Notes on the source

- Lin uses one apical symbol, [ɹ̩], after both z/c/s and zh/ch/sh (11a, Ex. 2f).
- Two prints in the chapter disagree with Lin's own rules; the site follows the rules: tīng [tjəŋ]55 in (11a) (pinyin t is [tʰ] by table (2)) and qióng [tɕʰiuŋ]35 on p. 128 (Ex. 2a gives [juŋ]).
- Tone 4 before a neutral syllable follows Lin's 53 rule as written; no quiz word uses that pattern.
# mandoipa
