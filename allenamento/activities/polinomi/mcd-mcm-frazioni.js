// MCD, mcm e frazioni algebriche — Orfini Math Quest
// Tutti gli esercizi vengono da polygen.js (gli stessi dell'Arcade «Scomposizioni II»): qui si sceglie solo
// come chiederli. In 2ª e 3ª è il seguito delle scomposizioni; in 4ª e 5ª il ripasso che serve per il dominio
// delle funzioni fratte e per le equazioni e disequazioni frazionarie.

import { nuovaStoria, polinomio, condizioni, semplifica, ARCADE, SPIEGA_MCD, SPIEGA_FRAZIONI } from './polygen-passi.js';

export default {
  id: 'mcd-mcm-frazioni',
  area: 'polinomi',
  years: [2, 3, 4, 5],
  mat: ['MAT_K1', 'MAT_A3'],
  ambito: 'Numeri',
  title: 'MCD, mcm e frazioni algebriche',
  summary: 'Come con i numeri, ma con i fattori dei polinomi: fino al denominatore comune e alle condizioni di esistenza.',
  glyph: 'mcm',
  vedi: [ARCADE, SPIEGA_MCD, SPIEGA_FRAZIONI],
  levels: [
    { name: 'MCD e mcm a vista', desc: 'Polinomi già scomposti: fattori comuni o tutti i fattori, con l\'esponente giusto' },
    { name: 'Prima scomponi', desc: 'MCD e mcm di polinomi da scomporre, poi il denominatore comune' },
    { name: 'Frazioni algebriche', desc: 'Condizioni di esistenza, semplificazione, denominatore comune di equazioni e disequazioni' },
  ],
  generate(rng, level) {
    const storia = nuovaStoria();
    if (level === 1) {
      return [
        {
          type: 'learn',
          title: 'Come con i numeri',
          body: 'Con i numeri: $12 = 2^2 \\cdot 3$ e $18 = 2 \\cdot 3^2$, quindi $\\text{MCD} = 2 \\cdot 3$ e $\\text{mcm} = 2^2 \\cdot 3^2$. Con i polinomi i fattori primi sono i <b>fattori irriducibili</b>. MCD: solo i fattori comuni, con l\'esponente <b>minore</b>. mcm: tutti i fattori, con l\'esponente <b>maggiore</b>. Anche i coefficienti numerici contano, e $(a - b)$ e $(b - a)$ sono lo stesso fattore a meno del segno.',
        },
        polinomio(rng, storia, 'mcdmcm-vista', 3),
        polinomio(rng, storia, 'mcdmcm-vista', 3),
        polinomio(rng, storia, 'mcdmcm-vista', 3),
        polinomio(rng, storia, 'mcdmcm-vista', 3),
        polinomio(rng, storia, 'mcdmcm-vista', 3),
      ];
    }
    if (level === 2) {
      return [
        {
          type: 'learn',
          title: 'Prima si scompone',
          body: 'MCD e mcm si leggono solo sui fattori: ogni polinomio va scomposto <b>completamente</b>, poi si confrontano i fattori come a vista. Il denominatore comune di una somma di frazioni è il mcm dei denominatori.',
        },
        polinomio(rng, storia, 'mcdmcm', 4),
        polinomio(rng, storia, 'mcdmcm', 4),
        polinomio(rng, storia, 'mcdmcm', 4),
        polinomio(rng, storia, 'denominatore', 5),
        polinomio(rng, storia, 'denominatore', 5),
      ];
    }
    return [
      {
        type: 'learn',
        title: 'Le frazioni algebriche',
        body: 'Una frazione algebrica non esiste dove il denominatore vale zero: le <b>condizioni di esistenza</b> si scrivono sul denominatore di partenza, prima di semplificare. Si semplificano solo i <b>fattori</b> comuni, mai i termini di una somma: prima si scompone.',
      },
      condizioni(rng, storia, 'dominio'),
      semplifica(rng, storia),
      condizioni(rng, storia, 'ce-equazione'),
      polinomio(rng, storia, 'disequazione', 5),
      semplifica(rng, storia),
    ];
  },
};
