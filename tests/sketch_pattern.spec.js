// @ts-check
// Sketch to Pattern: triangolazione di Delaunay vera (cerchi vuoti, 2n − 2 − h triangoli),
// spirale con baricentro fisso e area ridotta di 1 − 3t + 3t², SVG scaricabile, tela che segue il riquadro.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/sketch_to_pattern_gemini_005.html?test';

test('Delaunay: nessun punto dentro un cerchio circoscritto, numero di triangoli 2n − 2 − h', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__pattern && window.d3);
  await page.click('#esempio');
  const r = await page.evaluate(() => {
    const P = window.__pattern, out = [];
    for (const sfondo of [false, true]) for (const distanza of [6, 12, 30]) {
      P.S.sfondo = sfondo; P.S.distanza = distanza; P.ridisegna();
      const M = P.modello, pieni = M.triangoli.filter((v) => P.puntiNelCerchio(M, v) > 0).length;
      out.push({ sfondo, distanza, n: M.punti.length, h: M.guscio, T: M.triangoli.length, pieni });
    }
    return out;
  });
  for (const k of r) {
    expect(k.n).toBeGreaterThan(10);
    expect(k.pieni).toBe(0);
    expect(k.T).toBe(2 * k.n - 2 - k.h);
  }
});

test('spirale: baricentro fermo, area moltiplicata per 1 − 3t + 3t² a ogni giro', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__pattern);
  const r = await page.evaluate(() => {
    const P = window.__pattern, v = [[10, 20], [300, 40], [120, 260]], t = 0.17;
    const p = P.spirale(v, t, false);
    // i vertici dei triangoli successivi: dopo il primo, ogni terna (b, c, n1) chiude un giro
    const giri = [];
    let a = v[0], b = v[1], c = v[2];
    for (let i = 0; i < 5; i++) {
      const n = [[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t], [c[0] + (a[0] - c[0]) * t, c[1] + (a[1] - c[1]) * t]];
      giri.push({ rapporto: P.area(...n) / P.area(a, b, c), g: [(n[0][0] + n[1][0] + n[2][0]) / 3, (n[0][1] + n[1][1] + n[2][1]) / 3] });
      [a, b, c] = n;
    }
    return { giri, atteso: 1 - 3 * t + 3 * t * t, g0: [(10 + 300 + 120) / 3, (20 + 40 + 260) / 3], punti: p.length, dentro: p.every((q) => q[0] >= 10 - 1e-9 && q[0] <= 300 + 1e-9) };
  });
  for (const g of r.giri) {
    expect(g.rapporto).toBeCloseTo(r.atteso, 10);
    expect(g.g[0]).toBeCloseTo(r.g0[0], 9);
    expect(g.g[1]).toBeCloseTo(r.g0[1], 9);
  }
  expect(r.punti).toBeGreaterThan(30);
  expect(r.dentro).toBe(true);
});

test('disegno con il dito, triangolo toccato, SVG, telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => window.__pattern);
  const b = await page.locator('#disegno').boundingBox();
  if (!b) throw new Error('niente tela');
  await page.mouse.move(b.x + 20, b.y + 20);
  await page.mouse.down();
  for (let i = 0; i <= 40; i++) await page.mouse.move(b.x + 20 + i * 8, b.y + 20 + Math.sin(i / 4) * 60 + i * 3);
  await page.mouse.up();
  const n = await page.evaluate(() => window.__pattern.modello.triangoli.length);
  expect(n).toBeGreaterThan(3);
  // tocca il centro del primo triangolo
  const c = await page.evaluate(() => { const v = window.__pattern.modello.triangoli[0]; return [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3]; });
  const bp = await page.locator('#pattern').boundingBox();
  if (!bp) throw new Error('niente pattern');
  await page.mouse.click(bp.x + c[0], bp.y + c[1]);
  await expect(page.locator('#conti-testo')).toContainText('0 punti');
  const s = await page.evaluate(() => window.__pattern.svg());
  expect(s).toContain('<polygon');
  expect(s).toContain('<polyline');
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$/.test(document.querySelector('main').innerText))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // il disegno resta al suo posto quando il riquadro cambia misura
  const prima = await page.evaluate(() => window.__pattern.modello.punti[0]);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.waitForTimeout(300);
  const dopo = await page.evaluate(() => window.__pattern.modello.punti[0]);
  expect(dopo[0] / prima[0]).toBeGreaterThan(1.5);
  expect(errori).toEqual([]);
});
