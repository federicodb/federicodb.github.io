// @ts-check
// Mercatore: spostare un paese è una rotazione sulla sfera (l'area vera non cambia), l'area sulla mappa
// cambia di circa k² con k = cos φ₀ / cos φ, i confini sono serviti dal sito.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/mercatore_correzione_001_gemini_worksproperly.html?test';

test('area vera costante, area sulla mappa ≈ k², Groenlandia all’equatore', async ({ page }) => {
  const esterne = [];
  page.on('request', (r) => { if (/world-atlas/.test(r.url()) && !r.url().includes('/content/assets/vendor/')) esterne.push(r.url()); });
  await page.goto(URL);
  await page.waitForFunction(() => window.__mercatore && window.__mercatore.paesi.length > 100);
  const r = await page.evaluate(() => {
    const M = window.__mercatore, out = [];
    for (const [id, lat] of [[304, 0], [180, 60], [380, 0], [380, 70], [76, -50]]) {
      M.prova(id, lat);
      const m = M.misure();
      out.push({ id, lat, vera: m.areaVera, veraCopia: m.areaVeraCopia, rapp: m.rapportoMappa, k2: m.k * m.k, centro: window.d3.geoCentroid(m.copia) });
    }
    return out;
  });
  for (const k of r) {
    expect(Math.abs(k.veraCopia / k.vera - 1)).toBeLessThan(1e-6);
    expect(k.centro[1]).toBeCloseTo(k.lat, 3);
    // per paesi estesi in latitudine il fattore misurato si scosta da k² del centro, ma resta vicino
    expect(k.rapp / k.k2).toBeGreaterThan(0.6);
    expect(k.rapp / k.k2).toBeLessThan(1.6);
  }
  const groenlandia = r[0];
  expect(groenlandia.vera).toBeGreaterThan(1.9e6);
  expect(groenlandia.vera).toBeLessThan(2.4e6);
  expect(groenlandia.rapp).toBeLessThan(0.15);   // all'equatore la copia è molte volte più piccola
  expect(r[3].rapp).toBeGreaterThan(4);           // Italia a 70° N: (cos 42,8° / cos 70°)² ≈ 4,6
  expect(esterne).toEqual([]);
});

test('scelta e trascinamento con il dito; pannello e formule; telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => window.__mercatore && document.querySelectorAll('#paesi path').length > 100);
  await page.click('[data-prova="380"]');
  await expect(page.locator('#nome')).toHaveText('Italia');
  await expect(page.locator('#lat1')).toContainText('0,0°');
  // trascina la copia verso nord
  await page.waitForFunction(() => document.getElementById('carta').getBoundingClientRect().top >= 0);
  const c = await page.evaluate(() => { const M = window.__mercatore, p = M.proiezione(M.S.dove), r = document.getElementById('carta').getBoundingClientRect(); return [r.left + p[0], r.top + p[1]]; });
  await page.mouse.move(c[0], c[1]);
  await page.mouse.down();
  await page.mouse.move(c[0], c[1] - 60, { steps: 8 });
  await page.mouse.up();
  const lat = await page.evaluate(() => window.__mercatore.S.dove[1]);
  expect(lat).toBeGreaterThan(10);
  await page.click('#ripristina');
  await expect(page.locator('#area-mappa')).toHaveText('× 1,00');
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$/.test(document.querySelector('main').innerText))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errori).toEqual([]);
});
