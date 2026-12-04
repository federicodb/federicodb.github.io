// @ts-check
// φ è irrazionale: con un rapporto p/q il disegno si chiude dopo q giri del punto interno, con φ mai;
// i giri in cui ci va più vicino sono numeri di Fibonacci; tema chiaro con le linee a inchiostro.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/phi_is_irrational_01.html?test';

test('chiusura dopo q giri, quasi chiusure di φ ai numeri di Fibonacci', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__phi);
  const r = await page.evaluate(() => {
    const F = window.__phi, out = {};
    out.fraz = [[3, 2], [5, 3], [8, 5], [13, 8], [21, 13]].map(([p, q]) => {
      const rec = F.record(p / q, 100);
      return { p, q, chiude: rec[rec.length - 1], prima: rec.slice(0, -1).every((x) => x[1] > 0) };
    });
    out.phi = F.record(F.PHI, 400);
    return out;
  });
  for (const f of r.fraz) {
    expect(f.chiude[0]).toBe(f.q);
    expect(f.chiude[1]).toBe(0);
    expect(f.prima).toBe(true);
  }
  expect(r.phi.map((x) => x[0])).toEqual([1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377]);
  expect(r.phi.every((x) => x[1] > 0)).toBe(true);
  // lo scarto dopo Fₙ giri è 360°/φⁿ: ogni volta circa φ volte più piccolo
  for (let i = 1; i < r.phi.length; i++) expect(r.phi[i - 1][1] / r.phi[i][1]).toBeCloseTo((1 + Math.sqrt(5)) / 2, 3);
  // con 13/8 i punti tornano davvero dove erano: posizioni dopo 8 giri
  const pos = await page.evaluate(async () => {
    document.querySelector('[data-p="13"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const F = window.__phi, a = F.getPositionsAtTime(0), b = F.getPositionsAtTime(2 * Math.PI * 8);
    return [a.B2D.distanceTo(b.B2D), a.P2D.distanceTo(b.P2D)];
  });
  expect(pos[0]).toBeLessThan(1e-9);
  expect(pos[1]).toBeLessThan(1e-9);
});

test('interfaccia: rapporti, testo delle quasi chiusure, tema chiaro, telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.addInitScript(() => localStorage.setItem('orfini_theme', 'light'));
  await page.goto(URL);
  await page.waitForFunction(() => window.__phi);
  const st = await page.evaluate(() => window.__phi.stato());
  expect(st.chiaro).toBe(true);
  expect(st.blending).toBe(1);   // NormalBlending: sul chiaro le linee sono inchiostro, non luce
  await page.evaluate(() => window.__phi.updateSystemToTime(2 * Math.PI * 22));
  await expect(page.locator('#quasi')).toContainText('1, 2, 3, 5, 8, 13, 21');
  await expect(page.locator('#info-rapporto')).toContainText('non si chiuderà mai');
  await page.click('[data-p="8"]');
  await page.evaluate(() => window.__phi.updateSystemToTime(2 * Math.PI * 5 + 0.5));
  await expect(page.locator('#info-rapporto')).toContainText('il disegno si è chiuso');
  await expect(page.locator('#quasi')).toContainText('Dopo 5 giri non manca niente');
  await expect(page.locator('#frazioni tr.scelto td').first()).toHaveText('8/5');
  expect(await page.evaluate(() => window.__phi.stato().tracce)).toBeGreaterThan(100);
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$|\\varphi|\\frac/.test(document.body.innerText))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // la spiegazione si apre e si chiude
  await page.click('[data-explain]');
  await expect(page.locator('#explain')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#explain')).toBeHidden();
  expect(errori).toEqual([]);
});
