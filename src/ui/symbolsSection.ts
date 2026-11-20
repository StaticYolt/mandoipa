import { CONSONANT_ROWS, LIN_CONSONANTS, LIN_ON_CHART, PALETTE, PLACES } from '../data/symbols';
import { useSymbol } from './actions';
import { h } from './dom';

const symButton = (sym: string, name: string, opts: { label?: string; pt?: boolean; sub?: string } = {}) =>
  h(
    'button',
    {
      type: 'button',
      class: `sym ipa ${opts.pt ? 'is-pt' : ''}`,
      title: name,
      'aria-label': `${opts.label ?? sym}, ${name}${opts.pt ? ', used in Putonghua' : ''}`,
      onclick: () => void useSymbol(sym),
    },
    h('span', { class: 'sym-glyph' }, opts.label ?? sym),
    opts.sub ? h('span', { class: 'sym-sub' }, opts.sub) : null,
  );

function consonantName(voiced: boolean, place: string, manner: string): string {
  return `${voiced ? 'voiced' : 'voiceless'} ${place.toLowerCase()} ${manner.toLowerCase()}`;
}

export function symbolsSection(): HTMLElement {
  const strip = h('div', { class: 'strip' },
    LIN_CONSONANTS.map(([ipa, py]) => symButton(ipa, `Lin: pinyin ${py}`, { pt: true, sub: py })),
  );

  const head = h('tr', {}, h('th', { scope: 'col', class: 'corner' }, ''), PLACES.map((p) => h('th', { scope: 'col' }, p)));
  const body = CONSONANT_ROWS.map((row) =>
    h('tr', {},
      h('th', { scope: 'row' }, row.manner),
      row.cells.map((c) => {
        const place = c.span ? 'dental/alveolar/postalveolar' : PLACES[c.col];
        return h('td', { colspan: c.span },
          h('div', { class: 'cell' },
            c.vl ? symButton(c.vl, consonantName(false, place, row.manner), { pt: LIN_ON_CHART.has(c.vl) }) : h('span', { class: 'slot' }),
            c.vd ? symButton(c.vd, consonantName(true, place, row.manner), { pt: LIN_ON_CHART.has(c.vd) }) : h('span', { class: 'slot' }),
          ),
        );
      }),
    ),
  );
  const table = h('div', { class: 'table-scroll', tabindex: 0, role: 'region', 'aria-label': 'Pulmonic consonant chart, scrolls sideways' },
    h('table', { class: 'cons' }, h('thead', {}, head), h('tbody', {}, body)),
  );

  const groups = PALETTE.map((g) =>
    h('div', { class: 'pal-group' },
      h('h4', {}, g.title),
      g.note ? h('p', { class: 'muted small' }, g.note) : null,
      h('div', { class: 'pal-row' }, g.symbols.map((s) => symButton(s.sym, s.name, { label: s.label }))),
    ),
  );

  return h('section', { id: 'symbols', class: 'section', 'aria-labelledby': 'symbols-h' },
    h('div', { class: 'section-head' },
      h('h2', { id: 'symbols-h' }, 'All the other IPA symbols'),
      h('p', { class: 'lede' }, 'Every symbol here copies with one click, so you don’t have to hunt for them on a keyboard. Hover for the name. These don’t play sound yet.'),
    ),
    h('h3', {}, 'Putonghua consonants', h('span', { class: 'muted' }, ' — Lin (1)–(5), with the pinyin letter')),
    strip,
    h('h3', {}, 'Consonant chart', h('span', { class: 'muted' }, ' — voiceless left, voiced right')),
    h('p', { class: 'muted small' }, 'Affricates and aspirated stops have no cell on the standard chart, so they are in the row above.'),
    table,
    h('h3', {}, 'Everything else'),
    h('div', { class: 'palette' }, groups),
  );
}
