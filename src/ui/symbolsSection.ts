import { LIN_CONSONANTS } from '../data/symbols';
import { useSymbol } from './actions';
import { h } from './dom';

const symButton = (sym: string, name: string, opts: { pt?: boolean; sub?: string } = {}) =>
  h(
    'button',
    {
      type: 'button',
      class: `sym ipa ${opts.pt ? 'is-pt' : ''}`,
      title: name,
      'aria-label': `${sym}, ${name}${opts.pt ? ', used in Putonghua' : ''}`,
      onclick: () => void useSymbol(sym),
    },
    h('span', { class: 'sym-glyph' }, sym),
    opts.sub ? h('span', { class: 'sym-sub' }, opts.sub) : null,
  );

export function symbolsSection(): HTMLElement {
  const strip = h('div', { class: 'strip' },
    LIN_CONSONANTS.map(([ipa, py]) => symButton(ipa, `Lin: pinyin ${py}`, { pt: true, sub: py })),
  );

  return h('section', { id: 'symbols', class: 'section', 'aria-labelledby': 'symbols-h' },
    h('div', { class: 'section-head' },
      h('h2', { id: 'symbols-h' }, 'Putonghua consonants (initials)'),
      h('p', { class: 'lede' }, 'Lin’s consonants (1)–(5), each with its pinyin letter. Every symbol copies with one click, so you don’t have to hunt for them on a keyboard. These don’t play sound yet.'),
    ),
    strip,
  );
}
