import { FINALS } from '../data/finals';
import { INITIALS } from '../data/initials';
import { h, ipaText } from './dom';

export function referenceSection(): HTMLElement {
  const initials = h('table', { class: 'ref' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Pinyin'), h('th', {}, 'IPA'), h('th', {}, 'Lin group'))),
    h('tbody', {}, INITIALS.map((i) => h('tr', {}, h('td', { class: 'py' }, i.pinyin), h('td', { class: 'ipa' }, `[${i.ipa}]`), h('td', {}, i.group)))),
  );

  const finals = h('table', { class: 'ref' },
    h('thead', {}, h('tr', {}, h('th', {}, 'After a consonant'), h('th', {}, 'IPA'), h('th', {}, 'No initial'), h('th', {}, 'IPA'), h('th', {}, 'Lin’s example'))),
    h('tbody', {},
      FINALS.map((f) => {
        const zeroIpa = f.zero ? `[${f.zero.glide}${f.zero.rime}]` : f.zeroSpelled ? `[${f.glide}${f.rime}]` : '—';
        return h('tr', {},
          h('td', { class: 'py' }, f.spelled),
          h('td', { class: 'ipa' }, `[${f.glide}${f.rime}]`),
          h('td', { class: 'py' }, f.zeroSpelled || '—'),
          h('td', { class: 'ipa' }, zeroIpa),
          h('td', {}, ipaText(f.source, 'quiet'), f.status === 'Inferred' ? h('span', { class: 'badge' }, 'from the rule') : null),
        );
      }),
    ),
  );

  const tones = h('table', { class: 'ref' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Tone'), h('th', {}, 'Alone / word-final'), h('th', {}, 'Inside a word'))),
    h('tbody', {},
      h('tr', {}, h('td', {}, 'Tone 1 (ā)'), h('td', {}, '55'), h('td', {}, '55')),
      h('tr', {}, h('td', {}, 'Tone 2 (á)'), h('td', {}, '35'), h('td', {}, '35')),
      h('tr', {}, h('td', {}, 'Tone 3 (ǎ)'), h('td', {}, '214'), h('td', {}, '21 before tones 1, 2, 4 and neutral; 35 before another tone 3')),
      h('tr', {}, h('td', {}, 'Tone 4 (à)'), h('td', {}, '51'), h('td', {}, '53')),
      h('tr', {}, h('td', {}, 'Neutral (a)'), h('td', {}, '—'), h('td', {}, '2 after tone 1, 3 after tone 2, 4 after tone 3, 1 after tone 4')),
    ),
  );

  return h('section', { id: 'reference', class: 'section', 'aria-labelledby': 'ref-h' },
    h('div', { class: 'section-head' },
      h('h2', { id: 'ref-h' }, 'Conventions'),
      h('p', { class: 'lede' }, 'Every quiz answer is computed from these three tables, which follow Lin (2007), Ch. 6.'),
    ),
    h('details', { class: 'ref-block' }, h('summary', {}, 'Initials'), h('div', { class: 'table-scroll' }, initials)),
    h('details', { class: 'ref-block' }, h('summary', {}, 'Finals'), h('div', { class: 'table-scroll' }, finals)),
    h('details', { class: 'ref-block' },
      h('summary', {}, 'Tones'),
      h('div', { class: 'table-scroll' }, tones),
      h('ul', { class: 'notes' },
        h('li', {}, 'Tone 3 sandhi: pinyin keeps both tone 3 marks; the IPA shows the change. xiǎojiě → ', ipaText('[ɕjɑu]35 [tɕje]214'), ' (15).'),
        h('li', {}, '一 and 不: pinyin shows the changed mark. yìnián ', ipaText('[ji]53 [njɛn]35'), ', yíyàng ', ipaText('[ji]35 [jɑŋ]51'), ', búkuài ', ipaText('[pu]35 [kʰwai]51'), ' (16).'),
      ),
    ),
  );
}
