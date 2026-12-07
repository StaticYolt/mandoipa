import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-ext-400.css';
import '@fontsource/noto-sans/vietnamese-400.css';
import '@fontsource/noto-sans/latin-600.css';
import '@fontsource/noto-sans/latin-ext-600.css';
import '@fontsource/noto-sans/vietnamese-600.css';
import './fonts-cjk.css';
import './style.css';

import { initToast } from './ui/actions';
import { h, ipaText } from './ui/dom';
import { quizSection } from './ui/quiz';
import { finalsSection, tonesSection } from './ui/reference';
import { symbolsSection } from './ui/symbolsSection';
import { vowelSection } from './ui/vowelChart';

const main = document.getElementById('main')!;

const intro = h('section', { class: 'intro', 'aria-labelledby': 'intro-h' },
  h('h1', { id: 'intro-h' }, 'Putonghua in IPA, the way Lin writes it'),
  h('p', { class: 'intro-lede' },
    'Pinyin letters don’t keep one sound each, so reading pinyin well doesn’t mean you can write IPA. Hear the vowels, copy any symbol, then drill the rules both ways.',
  ),
  h('div', { class: 'primer' },
    h('p', { class: 'primer-label' }, 'How to read the notation'),
    h('p', { class: 'primer-example' }, h('span', { class: 'py-mid' }, 'báiyù'), h('span', { class: 'arrow', 'aria-hidden': 'true' }, '→'), ipaText('[pai]35 [ɥy]51')),
    h('p', { class: 'primer-text' },
      'Each syllable sits in its own brackets. The numbers after it are the pitch, from 1 (low) to 5 (high): 35 rises, 51 falls. They show the tone as it is said in that word, which can differ from the pinyin tone mark.',
    ),
  ),
);

main.append(intro, vowelSection(), symbolsSection(), finalsSection(), tonesSection(), quizSection());
initToast();
