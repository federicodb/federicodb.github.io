// @ts-check
// Sfida 3D (polinomi_challenge_v2_pro.html): la verifica accetta solo scomposizioni complete e spiega l'errore;
// cinque esercizi per livello, classifica nelle chiavi storiche, formule sempre disegnate, due temi.
const { test, expect } = require('@playwright/test');
const { expectFormuleDisegnate } = require('./helpers/formule');

const APP = '/content/apps/polinomi_challenge_v2_pro.html';

test.describe('Sfida 3D', () => {
  test('motore: soluzioni giuste, polinomio sviluppato non scomposto, errori tipici riconosciuti', async ({ page }) => {
    await page.goto(APP + '?test&seme=5');
    await page.waitForFunction(() => window.__sfida);
    const errori = await page.evaluate(() => {
      const G = window.__sfida, out = [];
      for (const m of ['training', 'base', 'medio', 'avanzato']) for (let i = 0; i < 200; i++) {
        G.S.visti.clear();
        const q = G.genera(m);
        if (G.verifica(q.sol, q).esito !== 'giusto') out.push(`${m}: ${q.sol} non accettata`);
        if (G.verifica(q.poli, q).esito !== 'nonprodotto') out.push(`${m}: ${q.poli} accettato come scomposto`);
        if (!q.metodo) out.push(`${m}: manca il suggerimento`);
      }
      const casi = [
        ['3x+6', '(3x+6)', 'incompleto'], ['3x+6', '3(x+2)', 'giusto'],
        ['3*(x-2)*(x+2)', '3(x^2-4)', 'incompleto'], ['3*(x-2)*(x+2)', '(3x-6)(x+2)', 'incompleto'], ['3*(x-2)*(x+2)', '3(x+2)(x−2)', 'giusto'],
        ['(x+3)^2', '(x+3)(x+3)', 'giusto'], ['(x+3)^2', '(x+3)²', 'giusto'], ['(x-2)*(x+5)', '(x+2)(x-5)', 'diverso'],
        ['x*(x+1)*(x+2)', 'x(x^2+3x+2)', 'incompleto'], ['2*x*y*(x+y)', 'xy(2x+2y)', 'incompleto'], ['(x+3)^2', '(x+3', 'illeggibile'],
      ];
      for (const [e, r, atteso] of casi) { const v = G.verifica(r, { poli: G.sviluppa(e) }).esito; if (v !== atteso) out.push(`${e} | ${r}: ${v} invece di ${atteso}`); }
      return out;
    });
    expect(errori).toEqual([]);
  });

  test('cinque esercizi, errore spiegato, livello superato e classifica salvata', async ({ page }) => {
    const errori = [];
    page.on('pageerror', (e) => errori.push(e.message));
    await page.addInitScript(() => { localStorage.removeItem('nerd_3d_v20'); localStorage.removeItem('orfini_sfida3d_v1'); });
    await page.goto(APP + '?test&seme=21&livello=medio');
    await page.waitForFunction(() => window.__sfida);
    await expectFormuleDisegnate(page, 'esercizio');
    // si raccoglie e ci si ferma: il gioco dice che cosa si scompone ancora
    const incompleto = await page.evaluate(() => { const q = window.__sfida.S.p; const m = q.sol.match(/^(\d+|[a-z])\*(.*)$/); return m ? `${m[1]}(${window.__sfida.sviluppa(m[2])})` : null; });
    if (incompleto) {
      await page.fill('#risposta', incompleto);
      await page.click('#verifica');
      await expect(page.locator('#commento')).toHaveClass(/no/);
      await expect(page.locator('#commento')).toContainText('si scompone ancora');
      await expectFormuleDisegnate(page, 'commento');
    }
    for (let i = 0; i < 5; i++) {
      const sol = await page.evaluate(() => window.__sfida.S.p.sol);
      await page.fill('#risposta', sol.replace(/\*/g, ''));
      await page.press('#risposta', 'Enter');
      await expect(page.locator('#commento')).toHaveClass(/si/);
      await expect(page.locator('#progresso i.fatto')).toHaveCount(i + 1);
      await page.click('#avanti');
    }
    await expect(page.locator('#dlg-fine')).toBeVisible();
    await expect(page.locator('#cronologia li')).toHaveCount(5);
    await expectFormuleDisegnate(page, 'cronologia');
    await page.fill('#nome', 'Ada');
    await page.fill('#classe', '1EL');
    await page.click('#salva-btn');
    const b = await page.evaluate(() => JSON.parse(localStorage.getItem('nerd_3d_v20')));
    expect(b).toEqual([{ n: 'Ada', c: '1EL', s: 2500 }]);
    await page.click('#prossimo');
    await expect(page.locator('[data-livello="avanzato"]')).toHaveAttribute('aria-pressed', 'true');
    expect(errori).toEqual([]);
  });

  test('suggerimento: mostra il metodo e vale 400 punti invece di 500', async ({ page }) => {
    await page.goto(APP + '?test&seme=3&livello=base');
    await page.waitForFunction(() => window.__sfida);
    await page.click('#aiuto');
    await expect(page.locator('#suggerimento')).toBeVisible();
    const sol = await page.evaluate(() => window.__sfida.S.p.sol);
    await page.fill('#risposta', sol);
    await page.click('#verifica');
    await expect(page.locator('#punti')).toHaveText('400');
  });

  test('stesso seme, stessi esercizi (per la classe)', async ({ page }) => {
    const leggi = async () => { await page.goto(APP + '?test&seme=77&livello=avanzato'); await page.waitForFunction(() => window.__sfida); return page.evaluate(() => window.__sfida.S.p.poli); };
    expect(await leggi()).toBe(await leggi());
  });
});
