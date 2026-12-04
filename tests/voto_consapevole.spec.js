// @ts-check
// Voto Consapevole: le regole del gioco (penalità oltre ⌊N/3⌋ richieste ambigue, metà del merito mai sotto 1),
// il caso in cui è la tua richiesta a far scattare la soglia, classe ripetibile con ?seme=.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/voto_cosapevole.2.5.html?test';

test('regole: soglia, penalità per tutti, voto richiesto sotto soglia', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__voto);
  const r = await page.evaluate(() => {
    const V = window.__voto;
    return {
      soglie: [5, 20, 21, 30, 100].map(V.soglia),
      sotto: V.calcola(6, 8, 6, 6), sopra: V.calcola(6, 8, 7, 6), uno: V.calcola(1, 3, 9, 6), dispari: V.calcola(7, 7, 9, 6),
    };
  });
  expect(r.soglie).toEqual([1, 6, 7, 10, 33]);
  expect(r.sotto).toBe(8);
  expect(r.sopra).toBe(3);
  expect(r.uno).toBe(1);
  expect(r.dispari).toBe(3.5);
});

test('la tua richiesta decisiva, grafico, registro, finestre, telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL + '&seme=7');
  await page.waitForFunction(() => window.__voto);
  // compagni: esattamente 6 chiedono di più (soglia di 20 studenti = 6)
  await page.evaluate(() => {
    const V = window.__voto;
    V.S.compagni.forEach((c, i) => { c.ri = i < 6 && c.pi < 9 ? c.pi + 1 : c.pi; });
    let n = V.altriFurbi();
    for (const c of V.S.compagni) { if (n >= 6) break; if (c.pi < 9 && c.ri === c.pi) { c.ri = c.pi + 1; n++; } }
    V.aggiorna();
  });
  expect(await page.evaluate(() => window.__voto.altriFurbi())).toBe(6);
  await page.click('#meriti [data-p="6"]');
  await expect(page.locator('#voto-finale')).toHaveText('6');
  await page.locator('#richiesta').fill('8');
  await expect(page.locator('#voto-finale')).toHaveText('3');
  await expect(page.locator('#messaggio')).toContainText('È stata la tua richiesta a far scattare la soglia');
  await expect(page.locator('#registro tr.tu td').last()).toHaveText('3');
  expect(await page.locator('#grafico path').count()).toBe(2);
  // un compagno torna onesto: la soglia regge e prendi 8
  await page.evaluate(() => { const V = window.__voto; const c = V.S.compagni.find((x) => x.ri > x.pi); c.ri = c.pi; V.aggiorna(); });
  await expect(page.locator('#voto-finale')).toHaveText('8');
  // finestre
  await page.click('[data-apri="regole"]');
  await expect(page.locator('#regole')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#regole')).toBeHidden();
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$|\\lfloor|\\times/.test(document.body.innerText))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // stessa classe con lo stesso seme
  const a = await page.evaluate(() => window.__voto.S.compagni.map((c) => c.pi).join());
  await page.goto(URL + '&seme=7');
  await page.waitForFunction(() => window.__voto);
  expect(await page.evaluate(() => window.__voto.S.compagni.map((c) => c.pi).join())).toBe(a);
  expect(errori).toEqual([]);
});
