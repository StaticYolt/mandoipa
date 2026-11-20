import { TRAY, VOWELS, type Vowel } from '../data/vowels';
import { useSymbol } from './actions';
import { play } from './audio';
import { append, h, ipaText, storage } from './dom';

// Chart geometry in SVG units (viewBox 0 0 400 300).
const TOP = 30;
const BOTTOM = 270;
const LEFT_TOP = 46;
const LEFT_BOTTOM = 166;
const RIGHT = 364;
const rowY = (height: number) => TOP + (height / 6) * (BOTTOM - TOP);
const frontX = (y: number) => LEFT_TOP + ((y - TOP) / (BOTTOM - TOP)) * (LEFT_BOTTOM - LEFT_TOP);
const centralX = (y: number) => (frontX(y) + RIGHT) / 2;

const PAIR_OFFSET = 17;

function position(v: Vowel): { x: number; y: number; dot?: { x: number; y: number } } {
  const y = rowY(v.height);
  // Near-close and near-open vowels and schwa sit inside the chart, not on a line.
  if (v.symbol === 'ɪ') return { x: frontX(y) + 46, y };
  if (v.symbol === 'ʏ') return { x: frontX(y) + 76, y };
  if (v.symbol === 'ʊ') return { x: RIGHT - 52, y };
  if (v.symbol === 'ə') return { x: centralX(y), y };
  if (v.symbol === 'æ') return { x: frontX(y) + 28, y };
  if (v.symbol === 'ɐ') return { x: centralX(y), y };
  const x = v.backness === 0 ? frontX(y) : v.backness === 2 ? centralX(y) : RIGHT;
  return { x: x + (v.rounded ? PAIR_OFFSET : -PAIR_OFFSET), y, dot: { x, y } };
}

export function vowelSection(): HTMLElement {
  const panel = h('div', { class: 'detail', 'aria-live': 'off' });
  let only = storage.get('mandoipa.ptOnly', false);

  const show = (v: Vowel) => {
    panel.replaceChildren();
    append(panel, [
      h('div', { class: 'detail-head' },
        h('span', { class: 'detail-sym ipa' }, v.symbol),
        h('div', {},
          h('p', { class: 'detail-name' }, v.name),
          v.putonghua
            ? h('p', { class: 'tag tag-pt' }, h('span', { class: 'pt-dot', 'aria-hidden': 'true' }), 'Used in Putonghua')
            : h('p', { class: 'tag' }, 'Not used in Putonghua'),
        ),
      ),
      v.pinyin ? h('p', { class: 'detail-row' }, h('span', { class: 'label' }, 'Pinyin'), v.pinyin) : null,
      v.examples?.length
        ? h('ul', { class: 'examples' },
            v.examples.map((e) =>
              h('li', {}, h('span', { class: 'ex-py' }, e.pinyin), ipaText(e.ipa), h('span', { class: 'ex-gloss' }, `‘${e.gloss}’`), h('span', { class: 'ex-ref' }, `Lin ${e.ref}`)),
            ),
          )
        : null,
      h('p', { class: 'detail-hint' }, 'Click to hear it and copy it.'),
    ]);
  };

  const button = (v: Vowel, style = '') => {
    const b = h(
      'button',
      {
        type: 'button',
        class: `vowel ipa ${v.putonghua ? 'is-pt' : ''}`,
        style,
        'aria-label': `${v.symbol}, ${v.name} vowel${v.putonghua ? ', used in Putonghua' : ''}`,
        'data-sym': v.symbol,
      },
      v.symbol,
    );
    b.addEventListener('mouseenter', () => show(v));
    b.addEventListener('focus', () => show(v));
    b.addEventListener('click', async () => {
      show(v);
      const kind = await play(v);
      await useSymbol(v.symbol, kind === 'placeholder' ? ' (placeholder audio)' : '');
    });
    return b;
  };

  // Lines of the trapezoid
  const ys = [0, 2, 4, 6].map(rowY);
  const svg = `
    <svg viewBox="0 0 400 300" aria-hidden="true" class="chart-svg">
      <g class="chart-lines">
        <polygon points="${LEFT_TOP},${TOP} ${RIGHT},${TOP} ${RIGHT},${BOTTOM} ${LEFT_BOTTOM},${BOTTOM}" />
        ${ys.slice(1, 3).map((y) => `<line x1="${frontX(y)}" y1="${y}" x2="${RIGHT}" y2="${y}" />`).join('')}
        <line x1="${centralX(TOP)}" y1="${TOP}" x2="${centralX(BOTTOM)}" y2="${BOTTOM}" />
      </g>
      <g class="chart-dots">
        ${[...new Set(VOWELS.map((v) => position(v).dot).filter(Boolean).map((d) => `${d!.x},${d!.y}`))]
          .map((p) => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3.2" />`)
          .join('')}
      </g>
    </svg>`;

  const chart = h('div', { class: 'chart', role: 'group', 'aria-label': 'IPA vowel chart' });
  chart.innerHTML = svg;
  for (const label of [
    ['Front', LEFT_TOP, 12],
    ['Central', centralX(TOP), 12],
    ['Back', RIGHT, 12],
  ] as const) {
    chart.append(h('span', { class: 'axis axis-x', style: `left:${(label[1] / 400) * 100}%;top:${(label[2] / 300) * 100}%` }, label[0]));
  }
  for (const [name, hgt] of [['Close', 0], ['Close-mid', 2], ['Open-mid', 4], ['Open', 6]] as const) {
    chart.append(h('span', { class: 'axis axis-y', style: `top:${(rowY(hgt) / 300) * 100}%` }, name));
  }
  for (const v of VOWELS) {
    const p = position(v);
    chart.append(button(v, `left:${(p.x / 400) * 100}%;top:${(p.y / 300) * 100}%`));
  }

  const tray = h('div', { class: 'tray' },
    h('p', { class: 'tray-title' }, 'Off the chart', h('span', { class: 'muted' }, ' — Putonghua sounds the trapezoid can’t place')),
    h('div', { class: 'tray-row' }, TRAY.map((v) => button(v))),
  );

  const toggle = h('input', { type: 'checkbox', id: 'pt-only' });
  toggle.checked = only;
  const wrap = h('div', { class: `chart-wrap ${only ? 'pt-only' : ''}` }, chart, tray);
  toggle.addEventListener('change', () => {
    only = toggle.checked;
    wrap.classList.toggle('pt-only', only);
    storage.set('mandoipa.ptOnly', only);
  });

  show(VOWELS.find((v) => v.symbol === 'ɤ')!);

  return h('section', { id: 'vowels', class: 'section', 'aria-labelledby': 'vowels-h' },
    h('div', { class: 'section-head' },
      h('h2', { id: 'vowels-h' }, 'Vowel chart'),
      h('p', { class: 'lede' }, 'Click any vowel to hear it and copy it. Where symbols come in pairs, the right one is rounded. ', 'Vowels on a ', h('span', { class: 'pt-key' }, h('span', { class: 'pt-dot', 'aria-hidden': 'true' }), 'tinted circle'), ' are the ones Lin uses for Putonghua.'),
      h('label', { class: 'switch', for: 'pt-only' }, toggle, h('span', {}, 'Putonghua vowels only')),
    ),
    h('div', { class: 'chart-layout' }, wrap, panel),
  );
}
