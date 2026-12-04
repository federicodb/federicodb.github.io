// @ts-check
// Logic Lab: il valutatore rispetta le tavole dei connettivi, le precedenze (¬ prima di ∧, poi ∨/⊕, poi ⇒, poi ⇔),
// ⇒ associativo a destra, gli errori di sintassi; tema chiaro e telefono.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/logica_booleana.html?test';

test('valutatore: connettivi, precedenze, errori', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__logica);
  const r = await page.evaluate(() => {
    const E = (t, p, q, r = false) => window.__logica.evalTokens(t.split(' '), { p, q, r });
    const err = [];
    for (const p of [true, false]) for (const q of [true, false]) for (const rr of [true, false]) {
      const casi = [
        ['p ∧ q', p && q], ['p ∨ q', p || q], ['p ⊕ q', p !== q], ['p ⇒ q', !p || q], ['p ⇔ q', p === q], ['¬ p', !p],
        ['¬ p ∧ q', !p && q], ['¬ ( p ∧ q )', !(p && q)], ['p ∨ q ∧ r', p || (q && rr)], ['p ⇒ q ⇒ r', !p || (!q || rr)],
        ['p ∧ q ⇒ r', !(p && q) || rr], ['p ⇔ q ⇒ r', p === (!q || rr)], ['¬ ¬ p', p],
        // De Morgan: sempre vere
        ['¬ ( p ∨ q ) ⇔ ¬ p ∧ ¬ q', true], ['¬ ( p ∧ q ) ⇔ ¬ p ∨ ¬ q', true], ['( p ⇒ q ) ⇔ ( ¬ q ⇒ ¬ p )', true],
      ];
      for (const [t, atteso] of casi) { const v = E(t, p, q, rr); if (v.error || v.value !== atteso) err.push(`${t} con ${p},${q},${rr}: ${JSON.stringify(v)}`); }
    }
    const errori = ['p ∧', '∧ p', 'p q', '( p ∧ q', 'p ∧ q )', '( )', 'p ¬ q'].map((t) => E(t, true, true).error);
    return { err, errori };
  });
  expect(r.err).toEqual([]);
  expect(r.errori.every((e) => typeof e === 'string' && e.length > 0)).toBe(true);
});

test('interfaccia: tastierino, tavola, tema chiaro, telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.addInitScript(() => localStorage.setItem('orfini_theme', 'light'));
  await page.goto(URL);
  await page.waitForFunction(() => window.__logica);
  expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('light');
  await page.click('#clear-btn');
  for (const t of ['p', '⇒', 'q']) await page.click(`#panel-lab [data-tok="${t}"]`);
  await expect(page.locator('#result-pill')).toHaveText('FALSO (0)');   // p vero, q falso
  await expect(page.locator('#truth-table tr')).toHaveCount(5);
  await page.click('#vars-3');
  await expect(page.locator('#truth-table tr')).toHaveCount(9);
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errori).toEqual([]);
});

test('circuito: con tre proposizioni le pillole non si toccano e la formula resta nel blocco', async ({ page }) => {
  for (const [w, h] of [[390, 844], [1280, 860]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(URL);
    await page.waitForFunction(() => window.__logica);
    await page.click('#vars-3');
    await page.click('#clear-btn');
    for (const t of ['¬', '(', 'p', '∧', 'q', ')', '⇔', '(', '¬', 'p', '∨', '¬', 'q', ')', '⊕', 'r']) await page.click(`#panel-lab [data-tok="${t}"]`);
    const c = await page.evaluate(() => window.__logica.circuito());
    expect(c.pillole).toHaveLength(3);
    for (let i = 1; i < 3; i++) {
      const sopra = c.pillole[i - 1], sotto = c.pillole[i];
      expect(sotto.y - (sopra.y + sopra.h), `aria fra le pillole a ${w}px`).toBeGreaterThanOrEqual(12);
    }
    for (const p of c.pillole) {
      const filo = p.y + p.h / 2;
      expect(filo).toBeGreaterThan(c.blocco.y + 8);
      expect(filo).toBeLessThan(c.blocco.y + c.blocco.h - 8);
    }
    expect(c.testo.larghezza).toBeLessThanOrEqual(c.testo.spazio);
  }
});
