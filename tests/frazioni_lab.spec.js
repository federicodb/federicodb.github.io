// @ts-check
// Laboratorio delle frazioni (fractions_lab_001.html): risultati esatti e ridotti, errori di senso (denominatore 0, 0⁰,
// divisione per 0), decimali periodici, semplificazione in croce, modello ad area, Casuale coerente, due temi.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/fractions_lab_001.html';

test('motore: 3000 operazioni esatte e ridotte, errori quando non hanno senso', async ({ page }) => {
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__frazioni);
  const r = await page.evaluate(() => {
    const F = window.__frazioni, out = []; let s = 5;
    const rnd = (a, b) => { s = (s * 1103515245 + 12345) % 2147483648; return a + Math.floor((s / 2147483648) * (b - a + 1)); };
    const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
    for (let i = 0; i < 3000; i++) {
      const A = { n: rnd(-20, 20), d: rnd(-12, 12) }, B = { n: rnd(-20, 20), d: rnd(-12, 12) }, op = ['sum', 'sub', 'mul', 'div', 'pow'][i % 5], e = rnd(-3, 3);
      const R = F.calcola(A, B, op, e);
      const a = A.n / A.d, b = B.n / B.d;
      const senza = A.d === 0 || (op !== 'pow' && B.d === 0) || (op === 'div' && B.n === 0) || (op === 'pow' && A.n === 0 && e <= 0);
      if (senza) { if (!R.errore) out.push(`${op} ${JSON.stringify([A, B, e])}: manca l'errore`); continue; }
      if (R.errore) { out.push(`${op} ${JSON.stringify([A, B, e])}: ${R.errore}`); continue; }
      const atteso = { sum: a + b, sub: a - b, mul: a * b, div: a / b, pow: a ** e }[op];
      if (Math.abs(R.r.n / R.r.d - atteso) > 1e-9 * Math.max(1, Math.abs(atteso))) out.push(`${op} ${JSON.stringify([A, B, e])}: ${R.r.n}/${R.r.d}`);
      if (R.r.d <= 0 || g(R.r.n, R.r.d) !== 1) out.push(`non ridotta ${R.r.n}/${R.r.d}`);
      R.passi.forEach((q) => { try { katex.renderToString(q.f, { throwOnError: true }); } catch (x) { out.push('KaTeX: ' + q.f); } });
    }
    const dec = [[1, 3], [5, 6], [1, 4], [1, 7], [-7, 12], [3, 1]].map(([n, d]) => F.decimale(n, d).testo);
    const croce = F.calcola({ n: 3, d: 4 }, { n: 2, d: 3 }, 'mul').passi.some((p) => /croce/.test(p.t));
    return { out, dec, croce };
  });
  expect(r.out).toEqual([]);
  expect(r.dec).toEqual(['0,(3)', '0,8(3)', '0,25', '0,(142857)', '-0,58(3)', '3']);
  expect(r.croce).toBe(true);
});

test('pagina: area del prodotto, Casuale per ogni operazione, tema chiaro senza errori', async ({ page }) => {
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL + '?test&op=mul&a=3/4&b=2/3&seme=4');
  await expect(page.locator('.modello .area')).toBeVisible();
  await expect(page.locator('#finale')).toContainText('Decimale limitato');
  for (const op of ['sum', 'sub', 'mul', 'div', 'pow']) {
    await page.locator(`#ops [data-op="${op}"]`).click();
    for (let i = 0; i < 5; i++) {
      await page.locator('#casuale').click();
      await expect(page.locator('#finale .errore')).toHaveCount(0);
      await expect(page.locator('#finale .katex').first()).toBeVisible();
    }
  }
  // il denominatore salta lo zero con i pulsanti
  await page.goto(URL + '?test&a=1/1');
  await page.locator('button[data-k="Ad"][data-d="-1"]').click();
  await expect(page.locator('input[data-k="Ad"]')).toHaveValue('-1');
  await page.locator('[data-ok-tema]').click();
  await expect(page.locator('html')).toHaveClass(/theme-light/);
  expect(await page.locator('main').evaluate((e) => /\$|\\frac/.test(e.innerText) || !!e.querySelector('.katex-error'))).toBe(false);
  expect(errori).toEqual([]);
});
