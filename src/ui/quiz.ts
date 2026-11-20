import { QUIZ_PALETTE } from '../data/symbols';
import { SYLLABLES } from '../data/syllables';
import { RULES_STOP, WORDS } from '../data/words';
import { wordToIpa, type Slot, type WordIpa } from '../lib/convert';
import { ipaDistractors, pinyinDistractors } from '../lib/distractors';
import { gradeIpa, gradePinyin, type SlotDiff } from '../lib/grade';
import { formatPinyin, markSyllable, parsePinyin, type Syl, type Tone } from '../lib/pinyin';
import { insertInto, setInsertTarget } from './actions';
import { h, ipaText, storage } from './dom';

type Dir = 'p2i' | 'i2p';
interface Settings {
  direction: Dir | 'mixed';
  size: 'syllable' | 'word';
  style: 'mc' | 'typed';
  length: 10 | 20 | 0;
}
interface Item {
  syls: Syl[]; // citation tones as stored
  chars?: string;
  gloss?: string;
  source?: string;
  dir: Dir;
  ipa: WordIpa;
  key: string;
}
interface Saved {
  pinyin: string;
  chars?: string;
  gloss?: string;
  source?: string;
  dir: Dir;
}

const DEFAULTS: Settings = { direction: 'mixed', size: 'word', style: 'mc', length: 10 };
const SLOT_LABEL: Record<Slot, string> = { initial: 'Initial', medial: 'Glide', rime: 'Rime', tone: 'Tone' };

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

function itemFrom(saved: Saved): Item {
  const syls = parsePinyin(saved.pinyin)!;
  return { ...saved, syls, ipa: wordToIpa(syls, saved.chars), key: `${saved.dir}:${saved.pinyin}` };
}

function newItem(s: Settings, used: Set<string>): Item {
  for (let tries = 0; tries < 50; tries++) {
    const dir: Dir = s.direction === 'mixed' ? pick(['p2i', 'i2p'] as Dir[]) : s.direction;
    let saved: Saved;
    if (s.size === 'word') {
      const w = pick(WORDS);
      saved = { pinyin: w.pinyin, chars: w.chars, gloss: w.gloss, source: w.source, dir };
    } else {
      saved = { pinyin: `${pick(SYLLABLES)}${1 + Math.floor(Math.random() * 4)}`, dir };
    }
    const item = itemFrom(saved);
    if (!used.has(item.key)) return item;
  }
  return itemFrom({ pinyin: `${pick(SYLLABLES)}1`, dir: 'p2i' });
}

const toSaved = (i: Item): Saved => ({
  pinyin: i.syls.map((s) => `${s.base}${s.tone}`).join(' '),
  chars: i.chars,
  gloss: i.gloss,
  source: i.source,
  dir: i.dir,
});

/** One radio group rendered as a segmented control. */
function segmented<T extends string | number>(name: string, label: string, options: [T, string][], value: T, onChange: (v: T) => void): HTMLElement {
  return h('fieldset', { class: 'seg' },
    h('legend', {}, label),
    h('div', { class: 'seg-row' },
      options.map(([v, text]) => {
        const id = `${name}-${v}`;
        const input = h('input', { type: 'radio', name, id, value: String(v) });
        input.checked = v === value;
        input.addEventListener('change', () => input.checked && onChange(v));
        return h('label', { for: id }, input, h('span', {}, text));
      }),
    ),
  );
}

/** Expected IPA for one syllable with the wrong slots marked. */
function slotIpa(ipa: WordIpa, index: number, wrong: Slot[]): HTMLElement {
  const s = ipa.syllables[index];
  const part = (slot: Slot, text: string) => (text ? h('span', { class: `slot-${slot} ${wrong.includes(slot) ? 'wrong' : ''}` }, text) : null);
  return h('span', { class: 'ipa slotted' }, '[', part('initial', s.onset), part('medial', s.glide), part('rime', s.rime), ']', h('span', { class: `tone-num ${wrong.includes('tone') ? 'wrong' : ''}` }, s.value));
}

function breakdown(item: Item, diffs: SlotDiff[] | null): HTMLElement {
  const rows = item.ipa.syllables.map((s, i) => {
    const wrong = diffs?.find((d) => d.index === i)?.slots ?? [];
    const slots: Slot[] = diffs ? wrong : (['initial', 'medial', 'rime', 'tone'] as Slot[]);
    const notes = slots
      .map((slot) => {
        const note = s.notes[slot] ?? (slot === 'medial' ? 'This syllable has no glide.' : '');
        return note ? h('li', {}, h('span', { class: 'slot-label' }, SLOT_LABEL[slot]), note) : null;
      })
      .filter(Boolean);
    const written = item.ipa.written[i];
    return h('div', { class: 'bd-row' },
      h('div', { class: 'bd-pair' }, h('span', { class: 'bd-py' }, markSyllable(written.base, written.tone as Tone)), h('span', { class: 'arrow', 'aria-hidden': 'true' }, '→'), slotIpa(item.ipa, i, wrong)),
      notes.length ? h('ul', { class: 'bd-notes' }, notes) : null,
    );
  });
  return h('div', { class: 'breakdown' }, rows);
}

export function quizSection(): HTMLElement {
  let settings: Settings = { ...DEFAULTS, ...storage.get<Partial<Settings>>('mandoipa.settings', {}) };
  const stage = h('div', { class: 'stage' });

  // Session state
  let queue: Item[] = [];
  let index = 0;
  let score = 0;
  let answered = 0;
  let misses: Item[] = [];
  let used = new Set<string>();
  let current: Item | null = null;
  let fixed = false; // retrying a fixed list

  const settingsKey = () => `${settings.direction}-${settings.size}-${settings.style}-${settings.length}`;
  const total = () => (fixed ? queue.length : settings.length);

  const save = (patch: Partial<Settings>) => {
    settings = { ...settings, ...patch };
    storage.set('mandoipa.settings', settings);
  };

  const controls = h('div', { class: 'quiz-settings' },
    segmented('dir', 'Direction', [['p2i', 'Pinyin → IPA'], ['i2p', 'IPA → pinyin'], ['mixed', 'Mixed']], settings.direction, (v) => save({ direction: v })),
    segmented('size', 'Items', [['syllable', 'Syllables'], ['word', 'Words']], settings.size, (v) => save({ size: v })),
    segmented('style', 'Answer', [['mc', 'Multiple choice'], ['typed', 'Typed']], settings.style, (v) => save({ style: v })),
    segmented('len', 'Length', [[10, '10'], [20, '20'], [0, 'Endless']], settings.length, (v) => save({ length: v })),
  );

  const start = (items?: Item[]) => {
    fixed = !!items;
    queue = items ? shuffle(items).map((i) => ({ ...i })) : [];
    index = 0;
    score = 0;
    answered = 0;
    misses = [];
    used = new Set();
    next();
  };

  const next = () => {
    if (fixed ? index >= queue.length : settings.length && index >= settings.length) return finish();
    current = fixed ? queue[index] : newItem(settings, used);
    used.add(current.key);
    index++;
    renderQuestion(current);
  };

  const header = () =>
    h('div', { class: 'q-head' },
      h('span', {}, total() ? `Question ${index} of ${total()}` : `Question ${index}`),
      h('span', {}, `Score ${score}/${answered}`),
      !total() ? h('button', { type: 'button', class: 'link', onclick: () => finish() }, 'End session') : null,
    );

  function renderQuestion(item: Item) {
    setInsertTarget(null);
    const p2i = item.dir === 'p2i';
    const written = formatPinyin(item.ipa.written);
    const prompt = h('div', { class: 'prompt' },
      h('p', { class: 'prompt-label' }, p2i ? 'Write this in Lin’s IPA' : 'Write this in pinyin'),
      p2i ? h('p', { class: 'prompt-main py-big' }, written) : h('p', { class: 'prompt-main' }, ipaText(item.ipa.text)),
      h('p', { class: 'prompt-sub' },
        p2i && item.chars ? h('span', { class: 'han', lang: 'zh-Hans' }, item.chars) : null,
        item.gloss ? h('span', {}, `‘${item.gloss}’`) : null,
        item.source ? h('span', { class: 'muted' }, `Lin ${item.source}`) : null,
      ),
    );
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const answer = settings.style === 'mc' ? multipleChoice(item, feedback) : typed(item, feedback);
    stage.replaceChildren(h('div', { class: 'q-card' }, header(), prompt, answer, feedback));
    (stage.querySelector('.opt, .answer-input') as HTMLElement | null)?.focus({ preventScroll: true });
  }

  function multipleChoice(item: Item, feedback: HTMLElement): HTMLElement {
    const p2i = item.dir === 'p2i';
    const correct = p2i ? item.ipa.text : formatPinyin(item.ipa.written);
    const wrong = p2i ? ipaDistractors(item.ipa) : pinyinDistractors(item.ipa, item.chars);
    const options = shuffle([correct, ...wrong]);
    const grid = h('div', { class: 'options', role: 'group', 'aria-label': 'Answer options' });
    options.forEach((opt, i) => {
      const b = h('button', { type: 'button', class: `opt ${p2i ? '' : 'opt-py'}` }, h('span', { class: 'opt-key' }, String(i + 1)), p2i ? ipaText(opt) : h('span', {}, opt));
      b.addEventListener('click', () => {
        grid.querySelectorAll('button').forEach((x) => ((x as HTMLButtonElement).disabled = true));
        const ok = opt === correct;
        b.classList.add(ok ? 'right' : 'chosen-wrong');
        if (!ok) grid.querySelectorAll('button')[options.indexOf(correct)].classList.add('right');
        let diffs: SlotDiff[] | null = null;
        if (!ok) diffs = p2i ? gradeIpa(opt, item.ipa).diffs : gradePinyin(opt, item.ipa).diffs;
        const invalid = !ok && !p2i && !gradePinyin(opt, item.ipa).readable;
        showFeedback(item, feedback, ok, opt, diffs, invalid ? 'That spelling breaks one of pinyin’s spelling conventions (§6.2).' : '');
      });
      grid.append(b);
    });
    grid.addEventListener('keydown', (e) => {
      const n = Number((e as KeyboardEvent).key);
      if (n >= 1 && n <= options.length) (grid.children[n - 1] as HTMLButtonElement).click();
    });
    return grid;
  }

  function typed(item: Item, feedback: HTMLElement): HTMLElement {
    const p2i = item.dir === 'p2i';
    const input = h('input', {
      type: 'text',
      class: `answer-input ${p2i ? 'ipa' : ''}`,
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      'aria-label': p2i ? 'Your IPA answer' : 'Your pinyin answer',
      placeholder: p2i ? '[pai]35 [ɥy]51' : 'báiyù or bai2yu4',
    });
    if (p2i) setInsertTarget(input);
    const keys = (p2i ? QUIZ_PALETTE : ['ü', 'ā', 'á', 'ǎ', 'à', 'ē', 'é', 'ě', 'è']).map((k) =>
      h('button', { type: 'button', class: 'key ipa', onmousedown: (e: Event) => e.preventDefault(), onclick: () => insertInto(input, k) }, k),
    );
    const check = h('button', { type: 'submit', class: 'btn' }, 'Check');
    const giveUp = h('button', { type: 'button', class: 'link' }, 'Show answer');
    const form = h('form', { class: 'typed' },
      h('div', { class: 'input-row' }, input, check),
      h('div', { class: 'keys', 'aria-label': 'Insert a symbol' }, keys),
      h('p', { class: 'muted small' },
        p2i
          ? 'Brackets and spaces are optional. Type h for ʰ if you like. Clicking the vowel chart or symbol section also types here.'
          : 'Use tone marks or numbers (qiao1men2, 0 or nothing for neutral). Type v for ü.',
        ' ',
        giveUp,
      ),
    );
    const finishTyped = (value: string, gaveUp = false) => {
      input.disabled = true;
      check.disabled = true;
      giveUp.remove();
      form.querySelectorAll('.key').forEach((k) => ((k as HTMLButtonElement).disabled = true));
      setInsertTarget(null);
      if (gaveUp) return showFeedback(item, feedback, false, '', null, 'Here is the answer.');
      if (p2i) {
        const g = gradeIpa(value, item.ipa);
        showFeedback(item, feedback, g.correct, value, g.correct ? null : g.diffs, g.countMismatch ? `Lin’s answer has ${item.ipa.syllables.length} syllable${item.ipa.syllables.length > 1 ? 's' : ''}, each with its own tone number.` : '');
      } else {
        const g = gradePinyin(value, item.ipa);
        let extra = '';
        if (!g.readable) extra = 'That couldn’t be read as pinyin syllables. Check the spelling conventions (§6.2).';
        else if (g.correct && !g.sameSpelling) extra = `Lin spells it ${g.expectedPinyin}. Both give the same IPA, because pinyin writes the tone before sandhi.`;
        showFeedback(item, feedback, g.correct, value, g.correct ? null : g.diffs, extra);
      }
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      finishTyped(input.value);
    });
    giveUp.addEventListener('click', () => finishTyped('', true));
    return form;
  }

  function showFeedback(item: Item, feedback: HTMLElement, ok: boolean, given: string, diffs: SlotDiff[] | null, extra: string) {
    answered++;
    if (ok) score++;
    else misses.push(item);
    const p2i = item.dir === 'p2i';
    const answer = p2i ? ipaText(item.ipa.text) : h('span', { class: 'py-mid' }, formatPinyin(item.ipa.written));
    const nextBtn = h('button', { type: 'button', class: 'btn', onclick: () => next() }, total() && index >= total() ? 'See results' : 'Next question');
    feedback.replaceChildren(
      h('div', { class: `verdict ${ok ? 'ok' : 'no'}` },
        h('p', { class: 'verdict-title' }, ok ? 'Correct.' : given ? 'Not quite.' : 'Answer'),
        h('p', {}, ok ? 'Lin writes ' : 'Lin’s answer: ', answer),
        extra ? h('p', { class: 'small' }, extra) : null,
      ),
      ok
        ? h('details', { class: 'why' }, h('summary', {}, 'Why this answer'), breakdown(item, null))
        : h('div', {}, diffs && diffs.length ? h('p', { class: 'small muted' }, 'Highlighted: the parts that differ, with the rule for each.') : null, breakdown(item, diffs && diffs.length ? diffs : null)),
      h('div', { class: 'next-row' }, nextBtn),
    );
    // Update the score line
    const head = stage.querySelector('.q-head');
    head?.replaceWith(header());
    nextBtn.focus({ preventScroll: true });
  }

  function finish() {
    setInsertTarget(null);
    current = null;
    const key = `mandoipa.best.${settingsKey()}`;
    const best = storage.get<number>(key, 0);
    const pct = answered ? Math.round((score / answered) * 100) : 0;
    if (!fixed && answered && pct > best) storage.set(key, pct);
    storage.set('mandoipa.missed', misses.map(toSaved));
    const missList = misses.length
      ? h('ul', { class: 'misses' },
          misses.map((m) =>
            h('li', {},
              m.dir === 'p2i' ? h('span', { class: 'py-mid' }, formatPinyin(m.ipa.written)) : ipaText(m.ipa.text),
              h('span', { class: 'arrow', 'aria-hidden': 'true' }, '→'),
              m.dir === 'p2i' ? ipaText(m.ipa.text) : h('span', { class: 'py-mid' }, formatPinyin(m.ipa.written)),
              m.gloss ? h('span', { class: 'muted' }, `‘${m.gloss}’`) : null,
            ),
          ),
        )
      : h('p', {}, 'No misses. Nice work.');
    stage.replaceChildren(
      h('div', { class: 'q-card done' },
        h('p', { class: 'score-big' }, `${score} / ${answered}`),
        h('p', { class: 'muted' }, fixed ? 'Retry of missed items.' : `Best for these settings: ${Math.max(best, pct)}%`),
        h('h4', {}, 'Missed'),
        missList,
        h('div', { class: 'next-row' },
          misses.length ? h('button', { type: 'button', class: 'btn', onclick: () => start(misses) }, 'Retry missed') : null,
          h('button', { type: 'button', class: misses.length ? 'btn btn-quiet' : 'btn', onclick: () => start() }, 'New session'),
        ),
      ),
    );
  }

  function idle() {
    const saved = storage.get<Saved[]>('mandoipa.missed', []);
    stage.replaceChildren(
      h('div', { class: 'q-card idle' },
        h('p', {}, 'Pick your settings, then start. Words come from Lin’s Ch. 6 exercises plus common words that follow her rules.'),
        h('div', { class: 'next-row' },
          h('button', { type: 'button', class: 'btn', onclick: () => start() }, 'Start quiz'),
          saved.length ? h('button', { type: 'button', class: 'btn btn-quiet', onclick: () => start(saved.map(itemFrom)) }, `Retry ${saved.length} missed from last time`) : null,
        ),
      ),
    );
  }
  idle();

  const stop = h('details', { class: 'ref-block rules-stop' },
    h('summary', {}, 'Where the rules stop'),
    h('p', { class: 'small' }, 'These words don’t follow the rules above in real speech, or Lin’s print disagrees with her own rule. The quiz leaves them out.'),
    h('ul', { class: 'notes' }, RULES_STOP.map((r) => h('li', {}, h('strong', {}, r.example), ' — ', r.why))),
  );

  return h('section', { id: 'quiz', class: 'section', 'aria-labelledby': 'quiz-h' },
    h('div', { class: 'section-head' },
      h('h2', { id: 'quiz-h' }, 'Quiz'),
      h('p', { class: 'lede' }, 'Pinyin → IPA and IPA → pinyin, graded against Lin’s conventions. Wrong answers show which part broke and the rule behind it.'),
    ),
    controls,
    stage,
    stop,
  );
}
