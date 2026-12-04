// @ts-check
// Scale logaritmiche (scale_logaritmiche.html): i campioni della Sfida stanno in retta in una sola scala (prima
// pendenza, tasso ed esponente cambiavano a ogni punto), la retta trovata si legge come legge (tempo di raddoppio,
// esponente), avviso quando R² è alto solo per un punto lontano, esito con la tabella degli R².
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/scale_logaritmiche.html?test';

test('Sfida: 600 campioni, dritti solo nella loro scala, tutti e tre i tipi', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__scale);
  const r = await page.evaluate(() => {
    const A = window.__scale, e = [], tipi = {};
    const scala = { lineare: ['linear', 'linear'], esponenziale: ['linear', 'logarithmic'], potenza: ['logarithmic', 'logarithmic'] };
    const tutte = [['linear', 'linear'], ['linear', 'logarithmic'], ['logarithmic', 'logarithmic'], ['logarithmic', 'linear']];
    for (let s = 1; s <= 600; s++) {
      const c = A.campione(s); tipi[c.tipo] = (tipi[c.tipo] || 0) + 1;
      if (c.dati.length !== 15 || c.dati.some((d) => !(d.x > 0 && d.y > 0))) e.push('dati non validi ' + s);
      for (const [sx, sy] of tutte) {
        const r2 = A.retta(c.dati, sx, sy).r2, giusta = sx === scala[c.tipo][0] && sy === scala[c.tipo][1];
        if (giusta && r2 < 0.97) e.push(`${s} ${c.tipo}: poco dritto nella sua scala (${r2})`);
        if (!giusta && r2 > 0.93) e.push(`${s} ${c.tipo}: dritto anche in ${sx}-${sy} (${r2})`);
      }
    }
    return { e: e.slice(0, 10), tipi };
  });
  expect(r.e).toEqual([]);
  for (const t of ['lineare', 'esponenziale', 'potenza']) expect(r.tipi[t]).toBeGreaterThan(120);
});

test('Esplora: legge di Moore raddoppia ogni 2 anni circa, Kleiber ha esponente vicino a 3/4', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__scale);
  await page.click('[data-asse="y"][data-scala="logarithmic"]');
  await expect(page.locator('#stato')).toHaveText('Lin-Log');
  await expect(page.locator('#modello-testo')).toContainText('raddoppia ogni 2,1 anni');
  await page.selectOption('#scenario', 'kleiber');
  await page.click('[data-asse="x"][data-scala="logarithmic"]');
  await expect(page.locator('#modello-testo')).toContainText('0,72');
  await page.selectOption('#scenario', 'suono');
  await expect(page.locator('#modello-testo')).toContainText('-2,00');
  await expect(page.locator('#r2-valore')).toHaveText('1,000');
});

test('R² alto per un solo punto lontano: avviso (Kleiber in Lin-Lin)', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__scale);
  await page.selectOption('#scenario', 'kleiber');
  await expect(page.locator('#r2-commento')).toContainText('un solo punto');
  await page.selectOption('#scenario', 'moore');
  await expect(page.locator('#r2-commento')).not.toContainText('un solo punto');
});

test('Sfida: risposta sbagliata spiegata con gli R² e assi portati sulla scala giusta', async ({ page }) => {
  await page.goto(URL + '&seme=11');
  await page.waitForFunction(() => window.__scale);
  await page.click('#tab-sfida');
  const tipo = await page.evaluate(() => window.__scale.S.sfida.tipo);
  const sbagliata = tipo === 'lineare' ? 'potenza' : 'lineare';
  await page.click(`[data-risposta="${sbagliata}"]`);
  await expect(page.locator('#esito')).toContainText('Non è così');
  await expect(page.locator('#esito tr')).toHaveCount(4);
  await expect(page.locator('#esito tr.migliore')).toHaveCount(1);
  const atteso = { lineare: 'Lin-Lin', esponenziale: 'Lin-Log', potenza: 'Log-Log' }[tipo];
  await expect(page.locator('#stato')).toHaveText(atteso);
  await expect(page.locator(`[data-risposta="${tipo}"]`)).toHaveAttribute('data-esito', 'si');
  await page.click('#nuovo');
  await expect(page.locator('#esito')).toBeHidden();
  const t2 = await page.evaluate(() => window.__scale.S.sfida.tipo);
  await page.click(`[data-risposta="${t2}"]`);
  await expect(page.locator('#esito')).toContainText('Giusto');
});
