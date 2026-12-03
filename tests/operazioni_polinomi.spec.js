// @ts-check
// Operazioni con i polinomi (operazioni_polinomi_graph.html): aritmetica esatta con frazioni, controllata contro nerdamer;
// condizioni di esistenza esatte (anche radici doppie e irrazionali), buchi e asintoti, «Casuale» coerente, formule disegnate.
const { test, expect } = require('@playwright/test');
const { expectFormuleDisegnate } = require('./helpers/formule');

const APP = '/content/apps/operazioni_polinomi_graph.html';

test.describe('Operazioni con i polinomi', () => {
  test('motore: somma, prodotto, divisione con resto, MCD, radici e frazione ridotta su 300 coppie', async ({ page }) => {
    await page.goto(APP + '?test');
    await page.waitForFunction(() => window.__operazioni);
    const errori = await page.evaluate(() => {
      const G = window.__operazioni, out = []; let s = 11; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
      const poli = () => { const g = 1 + Math.floor(rnd() * 3); return Array.from({ length: g + 1 }, (_, i) => G.F(i === g ? 1 + Math.floor(rnd() * 3) : Math.floor(rnd() * 11) - 5)); };
      const vicini = (f, g) => [-2.3, -0.7, 0.4, 1.9, 3.1].every((x) => Math.abs(f(x) - g(x)) < 1e-6 * (1 + Math.abs(f(x))));
      for (let i = 0; i < 300; i++) {
        const A = poli(), B = poli(), sa = G.testo(A), sb = G.testo(B);
        if (G.testo(G.prodotto(A, B)) !== G.testo(G.leggi(`(${sa})*(${sb})`))) out.push(`prodotto ${sa} | ${sb}`);
        if (G.testo(G.differenza(A, B)) !== G.testo(G.leggi(`(${sa})-(${sb})`))) out.push(`differenza ${sa} | ${sb}`);
        const { q, r } = G.divisione(A, B);
        if (!G.uguali(G.somma(G.prodotto(B, q), r), A)) out.push(`divisione ${sa} | ${sb}`);
        if (r.length > 1 && r.length >= B.length) out.push(`resto di grado troppo alto ${sa} | ${sb}`);
        const g = G.mcdPoli(A, B), N = G.divisione(A, g).q, D = G.divisione(B, g).q;
        if (G.divisione(A, g).r.some((c) => c[0]) || G.divisione(B, g).r.some((c) => c[0])) out.push(`MCD ${sa} | ${sb}`);
        if (!vicini((x) => G.valuta(N, x) / G.valuta(D, x), (x) => G.valuta(A, x) / G.valuta(B, x))) out.push(`frazione ridotta ${sa} | ${sb}`);
        for (const z of G.radici(B)) if (Math.abs(G.valuta(B, z.v)) > 1e-6 * (1 + Math.abs(z.v) ** 4)) out.push(`radice ${sb}: ${z.v}`);
      }
      return out;
    });
    expect(errori).toEqual([]);
  });

  test('divisione: radice doppia, buco, asintoti, radici irrazionali', async ({ page }) => {
    await page.goto(APP + '?test&op=div');
    await page.waitForFunction(() => window.__operazioni);
    const caso = (p, q) => page.evaluate(([p, q]) => {
      document.getElementById('p').value = p; document.getElementById('q').value = q; window.__operazioni.calcola();
      const r = window.__operazioni.S.ris; return { buchi: r.buchi.map((b) => [b.v, b.y]), asintoti: r.asintoti.map((a) => a.v), testo: document.getElementById('passi').innerText };
    }, [p, q]);
    expect((await caso('x+1', 'x^2-2x+1')).asintoti).toEqual([1]); // la radice doppia non sfugge più
    const c = await caso('x+1', 'x^2-1');                         // nerdamer.simplify qui sbaglia: la frazione si riduce a 1/(x-1)
    expect(c.buchi).toEqual([[-1, -0.5]]);
    expect(c.asintoti).toEqual([1]);
    expect((await caso('x^3-x', 'x^2-1')).buchi.length).toBe(2);
    expect((await caso('1', 'x^2-2')).asintoti.length).toBe(2);
    expect((await caso('x', 'x^2+1')).testo).toContain('nessuna');
    await expect(page.locator('.buco')).toHaveCount(0);
    await caso('x^2+x-2', 'x^2-1');
    await expect(page.locator('.buco')).toHaveCount(1);
    await expect(page.locator('.asintoto')).toHaveCount(1);
    await expectFormuleDisegnate(page, 'divisione');
  });

  test('un polinomio irriducibile non viene presentato come scomposto', async ({ page }) => {
    await page.goto(APP + '?test&op=mul&p=2x^2-3&q=x%2B4');
    await page.waitForFunction(() => window.__operazioni);
    await expect(page.locator('#passi')).not.toContainText('Scomposto');
    await page.fill('#p', 'x^2-9');
    await expect(page.locator('#passi')).toContainText('Scomposto');
  });

  for (const op of ['add', 'sub', 'mul', 'div']) {
    test(`Casuale (${op}): esempi leggibili, coerenti e con le formule disegnate`, async ({ page }) => {
      const errori = [];
      page.on('pageerror', (e) => errori.push(e.message));
      await page.goto(`${APP}?test&seme=${op.length * 31}&op=${op}`);
      await page.waitForFunction(() => window.__operazioni);
      for (let i = 0; i < 12; i++) {
        await page.click('#casuale');
        await expect(page.locator('#errore')).toHaveText('');
        const ok = await page.evaluate((op) => {
          const G = window.__operazioni, r = G.S.ris;
          if (op === 'div') return r.tipo === 'fraz' && (r.buchi.length + r.asintoti.length > 0);
          return r.tipo === 'poli';
        }, op);
        expect(ok).toBe(true);
      }
      await expectFormuleDisegnate(page, 'passaggi');
      expect(errori).toEqual([]);
    });
  }
});
