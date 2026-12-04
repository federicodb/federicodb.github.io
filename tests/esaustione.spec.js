// @ts-check
// Metodo di esaustione: il cerchio resta sempre fra poligono inscritto e circoscritto, la forbice si stringe
// al crescere dei lati e con 96 lati (Archimede) è più stretta di quattro millesimi.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/esaustione_01.html?test';

test('aree: inscritto < π < circoscritto, forbice che si stringe, 96 lati', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__esaustione);
  const r = await page.evaluate(() => {
    const E = window.__esaustione, err = [];
    let prima = null;
    for (let n = 3; n <= 96; n++) {
      const a = E.aree(n);
      if (!(a.ins < Math.PI && Math.PI < a.circ)) err.push(`forbice ${n}`);
      if (prima && !(a.ins > prima.ins && a.circ < prima.circ)) err.push(`non si stringe a ${n}`);
      prima = a;
    }
    // casi noti: triangolo equilatero inscritto 3√3/4, quadrato inscritto 2 e circoscritto 4, esagono 3√3/2
    const q = E.aree(4), t = E.aree(3), e = E.aree(6), a96 = E.aree(96);
    return { err, t: t.ins, q: [q.ins, q.circ], e: e.ins, a96: [a96.ins, a96.circ] };
  });
  expect(r.err).toEqual([]);
  expect(r.t).toBeCloseTo(3 * Math.sqrt(3) / 4, 12);
  expect(r.q[0]).toBeCloseTo(2, 12);
  expect(r.q[1]).toBeCloseTo(4, 12);
  expect(r.e).toBeCloseTo(3 * Math.sqrt(3) / 2, 12);
  expect(r.a96[1] - r.a96[0]).toBeLessThan(0.004);
});

test('interfaccia: cursore, pulsante di Archimede, formule, telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => window.__esaustione);
  await page.locator('#n-slider').fill('4');
  await expect(page.locator('#area-ins')).toHaveText('2,00000');
  await expect(page.locator('#area-circ')).toHaveText('4,00000');
  await page.click('#archimede');
  await expect(page.locator('#n-val')).toHaveText('96');
  await expect(page.locator('#area-ins')).toHaveText('3,13935');
  await expect(page.locator('#nota')).toContainText('Archimede');
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$|\\frac|\\pi/.test(document.body.innerText))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errori).toEqual([]);
});
