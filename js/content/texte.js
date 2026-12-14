// Fixed reading texts (no running costs): 5 topics x 10 texts, written and sourced by Claude.
// Text shape: { id, thema, titel, text (paragraphs split by a blank line), fragen: [{ f, o: [4], a: index }],
//               begriffe: [{ wort, erkl }], quellen: [{ name, url }] }
import PSY from './texte/psychologie.js';
import MKT from './texte/marketing.js';
import KI from './texte/ki.js';
import PHI from './texte/philosophie.js';
import GES from './texte/gesetze.js';

export const THEMEN = {
  psychologie: 'Psychologie',
  marketing: 'Marketing',
  ki: 'KI',
  philosophie: 'Philosophie',
  gesetze: 'Eponyme Gesetze',
};

export const TEXTE = [...PSY, ...MKT, ...KI, ...PHI, ...GES];
