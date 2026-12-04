// @ts-check
// Serie Arcade Challenge: domande sempre nuove e tema chiaro comune.
// Scomposizioni e parabola: ogni domanda ha una firma algebrica (il polinomio ridotto da nerdamer a forma canonica):
// in una partita mai due volte lo stesso polinomio, nemmeno nato da parametri diversi, e la partita dopo ne propone
// di nuovi; la risposta giusta, sviluppata da nerdamer, è proprio il polinomio della domanda.
const { test, expect } = require('@playwright/test');

const PARABOLA = '/content/apps/arcade_challenge_scomposizioni_parabola.html?test';

test('scomposizioni e parabola: polinomi distinti per nerdamer, risposte giuste, partite nuove', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(PARABOLA);
  await page.evaluate(() => localStorage.clear());
  await page.goto(PARABOLA);
  await page.waitForFunction(() => window.__arcade && window.nerdamer);
  const out = await page.evaluate(() => {
    const A = window.__arcade, N = window.nerdamer, e = [];
    let ripetute = 0, domande = 0;
    for (const m of Object.keys(A.MODES)) for (let lv = 0; lv < A.MODES[m].levels.length; lv++) {
      let prima = [];
      for (let partita = 0; partita < 4; partita++) {
        A.startRun(m, lv);
        const firme = [];
        for (let i = 0; i < A.R.deck.length; i++) {
          const q = i === 0 ? A.R.q : A.IMPL[m].gen(A.R.L, A.R.deck[i]);
          domande++;
          if (!q.firma) { e.push(`${m}/${lv}: domanda senza firma (${q.sig})`); continue; }
          firme.push(q.firma);
          const domanda = q.eq || q.poly || q.origPoly, risposta = q.factEq || q.ans || q.ansStr;
          if (risposta) {
            const d = N(`(${A.inNerdamer(risposta)})-(${A.inNerdamer(domanda)})`).expand().toString();
            if (d !== '0') e.push(`${m}/${lv}: ${risposta} non è ${domanda}`);
          }
        }
        if (new Set(firme).size !== firme.length) e.push(`${m}/${lv}: polinomio ripetuto nella stessa partita: ${firme.join(' | ')}`);
        ripetute += firme.filter((f) => prima.includes(f)).length;
        prima = firme;
      }
    }
    return { errori: [...new Set(e)].slice(0, 15), ripetute, domande };
  });
  expect(out.errori).toEqual([]);
  // dalla partita prima non torna quasi nulla (solo dove i casi possibili finiscono)
  expect(out.ripetute / out.domande).toBeLessThan(0.02);
});

test('MCD e mcm: numeri mai ripetuti nella partita, risultati giusti, partite nuove', async ({ page }) => {
  test.setTimeout(90000);
  const URL = '/content/apps/MCD_mcm_1el_001.html?test';
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.goto(URL);
  await page.waitForFunction(() => window.__arcade);
  const out = await page.evaluate(() => {
    const A = window.__arcade, e = [];
    const g = (a, b) => (b ? g(b, a % b) : a), l = (a, b) => a / g(a, b) * b;
    let ripetute = 0, domande = 0;
    for (const m of Object.keys(A.MODES)) for (let lv = 0; lv < A.MODES[m].levels.length; lv++) {
      let prima = [];
      for (let partita = 0; partita < 4; partita++) {
        A.startRun(m, lv);
        const chiavi = [];
        for (let i = 0; i < A.R.deck.length; i++) {
          const q = i === 0 ? A.R.q : A.IMPL[m].gen(A.R.L, A.R.deck[i]);
          domande++;
          const ns = q.nums || q.dims || (q.n ? [q.n] : q.c && q.c.nums);
          chiavi.push(JSON.stringify(ns));
          if (m === 'mcm' && q.ans !== ns.reduce(l)) e.push(`m.c.m. di ${ns}: ${q.ans}`);
          if (m === 'mcd' && q.ans !== ns.reduce(g)) e.push(`M.C.D. di ${ns}: ${q.ans}`);
          if (m === 'fac' && Object.entries(A.factorize(q.n)).reduce((p, [b, k]) => p * b ** k, 1) !== q.n) e.push(`fattori di ${q.n}`);
        }
        if (new Set(chiavi).size !== chiavi.length) e.push(`${m}/${lv}: numeri ripetuti nella stessa partita: ${chiavi.join(' ')}`);
        ripetute += chiavi.filter((k) => prima.includes(k)).length;
        prima = chiavi;
      }
    }
    return { errori: [...new Set(e)].slice(0, 15), ripetute, domande };
  });
  expect(out.errori).toEqual([]);
  // solo Factor Blaster «Base» (numeri fatti di 2, 3 e 5 fino a 100) ha meno casi di due partite
  expect(out.ripetute / out.domande).toBeLessThan(0.08);
});

test('la firma algebrica riconosce lo stesso polinomio scritto in modo diverso', async ({ page }) => {
  await page.goto(PARABOLA);
  await page.waitForFunction(() => window.__arcade && window.nerdamer);
  const r = await page.evaluate(() => {
    const A = window.__arcade;
    return [
      A.firmaAlgebrica({ poly: '4x² + 8x + 4' }) === A.firmaAlgebrica({ poly: '4(x + 1)²' }),
      A.firmaAlgebrica({ eq: 'y = (x − 2)(x + 4)' }) === A.firmaAlgebrica({ eq: 'y = (x + 4)(x − 2)' }),
      A.firmaAlgebrica({ poly: 'x² − 9' }) !== A.firmaAlgebrica({ poly: 'x² − 4' }),
    ];
  });
  expect(r).toEqual([true, true, true]);
});

for (const file of ['MCD_mcm_1el_001', 'arcade_challenge_scomposizioni_parabola', 'arcade_challenge_unita_di_misura']) {
  test(`${file}: tema chiaro comune alla serie, dal pulsante e dalla chiave orfini_theme`, async ({ page }) => {
    const errori = [];
    page.on('pageerror', (e) => errori.push(e.message));
    await page.goto(`/content/apps/${file}.html`);
    await page.evaluate(() => localStorage.setItem('orfini_theme', 'dark'));
    await page.reload();
    const filtro = () => page.evaluate(() => getComputedStyle(document.documentElement).filter);
    expect(await filtro()).toBe('none');
    await page.click('.topbar [data-ok-tema]');
    expect(await filtro()).toContain('invert');
    expect(await page.evaluate(() => localStorage.getItem('orfini_theme'))).toBe('light');
    // le emoji restano dritte: capovolte una seconda volta
    expect(await page.evaluate(() => document.querySelectorAll('.em-dritta').length)).toBeGreaterThan(3);
    await page.reload();
    expect(await filtro()).toContain('invert');
    await page.click('.topbar [data-ok-tema]');
    expect(await filtro()).toBe('none');
    expect(errori).toEqual([]);
  });
}
