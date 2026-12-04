// @ts-check
// Fasori e onde (corrente_4el_sincos.html): a 314 rad/s la frequenza è 50 Hz, la punta del fasore e l'inizio
// dell'onda sono alla stessa altezza (la proiezione disegna la sinusoide), la corrente è in ritardo se φ > 0,
// potenza media = Veff · Ieff · cos φ.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/corrente_4el_sincos.html?test';

test('valori iniziali coerenti: 314 rad/s sono 50 Hz, 311 V di picco sono 220 V efficaci', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__ca);
  await expect(page.locator('#o-f')).toHaveText('f = 50,0 Hz');
  await expect(page.locator('#f-veff annotation')).toContainText('220{,}0');
  await expect(page.locator('#f-f annotation')).toContainText('50{,}0');
  await page.click('#rete');
  await expect(page.locator('#f-veff annotation')).toContainText('230{,}0');
});

test('il fasore disegna l\'onda: proiezione e primo punto dell\'oscilloscopio coincidono', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__ca);
  const err = await page.evaluate(() => {
    const A = window.__ca, out = [];
    for (const fi of [-90, -35, 0, 40, 90]) for (let k = 0; k < 25; k++) {
      A.metti({ fi }); A.S.t = k * 0.00137;
      const P = A.punti();
      if (Math.abs(P.vy - A.yV(A.v(A.S.t))) > 1e-6) out.push(`v fi=${fi} k=${k}`);
      if (Math.abs(P.iy - A.yI(A.i(A.S.t))) > 1e-6) out.push(`i fi=${fi} k=${k}`);
    }
    return out;
  });
  expect(err).toEqual([]);
});

test('φ > 0: la corrente rifà la tensione in ritardo; φ < 0 in anticipo; note giuste', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__ca);
  const r = await page.evaluate(() => {
    const A = window.__ca, prova = (fi) => {
      A.metti({ fi }); const ritardo = (fi * Math.PI / 180) / A.S.om; let m = 0;
      for (let k = 0; k < 50; k++) { const t = k * 0.0009; m = Math.max(m, Math.abs(A.i(t + ritardo) / A.S.Im - A.v(t) / A.S.Vm)); }
      return m;
    };
    return [prova(40), prova(-60)];
  });
  expect(r[0]).toBeLessThan(1e-9);
  expect(r[1]).toBeLessThan(1e-9);
  await page.locator('#fi').fill('40');
  await expect(page.locator('#nota-fi')).toContainText('in ritardo di 40°');
  await page.locator('#fi').fill('-30');
  await expect(page.locator('#nota-fi')).toContainText('in anticipo di 30°');
});

test('potenza media e fattore di potenza', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__ca);
  await page.locator('#fi').fill('60');
  // 311,1/√2 · 10/√2 · cos 60° = 777,75 W
  await expect(page.locator('#f-p annotation')).toContainText('778');
  await expect(page.locator('#f-cos annotation')).toContainText('0{,}50');
  await page.locator('#fi').fill('90');
  await expect(page.locator('#f-p annotation')).toContainText('= 0');
});
