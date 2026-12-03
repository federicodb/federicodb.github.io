// @ts-check
// Tessere algebriche (visualizzatore polinomi 2d 3d 001.html): scomposizione, pezzi = coefficienti, STL, temi.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/visualizzatore%20polinomi%202d%203d%20001.html';

test('scomposizione su interi: ricostruisce il polinomio, riconosce irriducibili e negativi', async ({ page }) => {
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__tessere);
  const errori = await page.evaluate(() => {
    const T = window.__tessere, out = []; let s = 7;
    const rnd = (a, b) => { s = (s * 1103515245 + 12345) % 2147483648; return a + Math.floor((s / 2147483648) * (b - a + 1)); };
    const molt = (A, B) => { const r = Array(A.length + B.length - 1).fill(0); A.forEach((x, i) => B.forEach((y, j) => { r[i + j] += x * y; })); return r; };
    for (const g of [2, 3]) {
      T.S.grado = g;
      for (let i = 0; i < 300; i++) {
        const k = rnd(1, 3); let c = [k];
        for (let j = 0; j < g; j++) c = molt(c, [rnd(1, 3), rnd(-5, 5)]);
        const z = T.scomponi(c);
        if (z.no === 'irriducibile' || z.no === 'grado') { out.push(`${c}: ${z.no}`); continue; }
        let ric = [z.no === 'negativo' && z.k ? z.k : 1]; z.fattori.forEach((f) => { ric = molt(ric, f); });
        if (ric.join() !== c.join()) out.push(`${c} ricostruito ${ric}`);
        if (!z.no && z.fattori.some(([p, q]) => p <= 0 || q < 0)) out.push(`${c}: fattore negativo accettato`);
      }
    }
    T.S.grado = 2;
    for (const c of [[1, 0, 1], [1, 1, 1], [1, 0, -2]]) if (T.scomponi(c).no !== 'irriducibile') out.push(`${c} non irriducibile`);
    if (T.scomponi([1, 0, -1]).no !== 'negativo') out.push('x²−1 dovrebbe avere un fattore negativo');
    T.S.grado = 3;
    if (T.scomponi([1, 0, 0, 2]).no !== 'irriducibile') out.push('x³+2 non irriducibile');
    return out;
  });
  expect(errori).toEqual([]);
});

test('pezzi uguali ai coefficienti, cubo in vista, STL con 12 triangoli a pezzo, due temi', async ({ page }) => {
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL + '?test&grado=3&c=1,6,11,6');
  await page.waitForFunction(() => window.__tessere && window.__tessere.blocchi());
  const r = await page.evaluate(() => {
    const T = window.__tessere, conta = {};
    T.blocchi().children.forEach((m) => { conta[m.userData.tipo] = (conta[m.userData.tipo] || 0) + 1; });
    return { conta, tri: T.stl().triangoli, n: T.blocchi().children.length };
  });
  expect(r.conta).toEqual({ x3: 1, x2: 6, x: 11, u: 6 });
  expect(r.tri).toBe(12 * r.n);
  await expect(page.locator('#esito')).toContainText('1 cubo');
  await expect(page.locator('#esito')).toContainText('termine noto');
  // l'uguaglianza entra nel riquadro
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.locator('#esito .f').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  await expect(page.locator('#esito .katex').first()).toBeVisible();
  // tema chiaro
  await page.locator('[data-ok-tema]').click();
  await expect(page.locator('html')).toHaveClass(/theme-light/);
  await page.evaluate(() => { const T = window.__tessere; T.grado(2); T.campi([1, 0, 1]); T.costruisci(); });
  await expect(page.locator('#esito')).toContainText('non si scompone');
  expect(await page.locator('#esito').evaluate((e) => /\$/.test(e.textContent))).toBe(false);
  expect(errori).toEqual([]);
});
