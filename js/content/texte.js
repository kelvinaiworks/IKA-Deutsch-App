// Fixed reading texts (no running costs): 5 topics x 10 texts, written and sourced by Claude.
// Text shape: { id, thema, titel, text (paragraphs split by a blank line), fragen: [{ f, o: [4], a: index }],
//               begriffe: [{ wort, erkl }], quellen: [{ name, url }] }
import PSY from './texte/psychologie.js';
import MKT from './texte/marketing.js';
import KI from './texte/ki.js';
import PHI from './texte/philosophie.js';
import GES from './texte/gesetze.js';
import LANG1 from './lang/teil1.js';
import LANG2 from './lang/teil2.js';
import LANG3 from './lang/teil3.js';
import LANG4 from './lang/teil4.js';
import LANG5 from './lang/teil5.js';

export const THEMEN = {
  psychologie: 'Psychologie',
  marketing: 'Marketing',
  ki: 'KI',
  philosophie: 'Philosophie',
  gesetze: 'Eponyme Gesetze',
};

export const TEXTE = [...PSY, ...MKT, ...KI, ...PHI, ...GES];

// Long texts for the 7-minute reading check: { id, thema, titel, abschnitte: [{ text, fragen: [1 question] }],
// begriffe, quellen }. The app shows as many sections as fit 7 minutes at your tempo.
export const LANG = [...LANG1, ...LANG2, ...LANG3, ...LANG4, ...LANG5];
