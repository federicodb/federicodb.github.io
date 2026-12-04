// @ts-check
// Percent Lab (percentuali_001.html): domande sempre risolvibili a mente (al più un decimale), spiegazione con il
// risultato giusto, errore tipico riconosciuto, nessuna penalità, laboratorio nei tre modi e nei due temi.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/percentuali_001.html';

test('allenamento: 2000 giri di domande a mente, coerenti', async ({ page }) => {
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__percent);
  const out = await page.evaluate(() => {
    const P = window.__percent, e = [];
    for (let s = 1; s <= 2000; s++) for (const q of P.genera(s)) {
      if (!(q.ans > 0) || Math.abs(Math.round(q.ans * 10) / 10 - q.ans) > 1e-9) e.push(`${q.testo} → ${q.ans}`);
      if (/undefined|NaN/.test(q.testo + q.aiuto + q.spiega)) e.push('testo rotto: ' + q.testo);
      if (!q.spiega.includes(String(q.ans).replace('.', ','))) e.push('spiegazione senza risultato: ' + q.spiega);
    }
    return [...new Set(e)];
  });
  expect(out).toEqual([]);
});

test('allenamento: errore tipico riconosciuto, spiegazione dopo due tentativi, si va avanti', async ({ page }) => {
  await page.goto(URL + '?test&scheda=quiz&seme=3');
  await page.waitForFunction(() => window.__percent && window.__percent.Q.domande.length);
  // trova la domanda di sconto e rispondi con lo sconto invece del prezzo
  const i = await page.evaluate(() => window.__percent.Q.domande.findIndex((q) => q.tipo === 'sconto'));
  for (let k = 0; k < i; k++) {
    const ans = await page.evaluate(() => { const Q = window.__percent.Q; return String(Q.domande[Q.i].ans).replace('.', ','); });
    await page.fill('#ris', ans); await page.click('#controlla'); await page.click('#controlla');
  }
  const q = await page.evaluate(() => { const Q = window.__percent.Q; return Q.domande[Q.i]; });
  await page.fill('#ris', String(q.distrattore[0]).replace('.', ','));
  await page.click('#controlla');
  await expect(page.locator('#spiega')).toContainText('Questo è lo sconto');
  await page.fill('#ris', '99999'); await page.click('#controlla');
  await expect(page.locator('#spiega')).toContainText('Ecco come si fa');
  await page.fill('#ris', String(q.ans).replace('.', ',')); await page.click('#controlla');
  await expect(page.locator('#spiega')).toContainText('Giusto');
});

test('laboratorio: tre modi, griglia e barra coerenti, tema chiaro senza errori', async ({ page }) => {
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__percent);
  await expect(page.locator('#esito .grande')).toHaveText('50');
  expect(await page.locator('#cento rect[rx]').count()).toBe(25);
  await page.locator('[data-modo="sconto"]').click();
  await expect(page.locator('#esito .grande')).toHaveText('150');
  await page.locator('[data-verso="1"]').click();
  await expect(page.locator('#esito .grande')).toHaveText('250');
  await page.locator('[data-modo="quale"]').click();
  await page.fill('#parte', '30'); await page.fill('#base', '40');
  await expect(page.locator('#esito .grande')).toHaveText('75%');
  await page.locator('[data-ok-tema]').click();
  await expect(page.locator('html')).toHaveClass(/theme-light/);
  await expect(page.locator('#esito .katex').first()).toBeVisible();
  expect(errori).toEqual([]);
});
