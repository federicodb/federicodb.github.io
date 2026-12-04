// @ts-check
// Laboratorio Aureo (fibonacci_anim): spirale di quarti di cerchio continua, conigli che seguono Fₙ,
// diagonali di Tartaglia che sommano a Fₙ₊₁, costruzione di φ con riga e compasso, angolo aureo nel girasole.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/fibonacci_anim.html?test';

async function apri(page) {
  await page.goto(URL);
  await page.waitForFunction(() => window.__fibo);
}

test('matematica: spirale continua, conigli, diagonali, sezione aurea, girasole', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(() => {
    const F = window.__fibo, err = [];
    // spirale: ogni arco comincia dove finisce il precedente, il rettangolo ha lati Fₙ × Fₙ₊₁
    for (let n = 1; n <= 13; n++) {
      const { q, box } = F.quadrati(n);
      for (let i = 1; i < q.length; i++) {
        const a = F.puntoArco(q[i - 1], q[i - 1].a1), b = F.puntoArco(q[i], q[i].a0);
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9) err.push(`arco ${i} di ${n} staccato`);
      }
      const lati = [box[2] - box[0], box[3] - box[1]].sort((x, y) => x - y);
      if (n > 1 && (lati[0] !== F.fib(n) || lati[1] !== F.fib(n + 1))) err.push(`rettangolo ${n}: ${lati}`);
      // quadrati che non si sovrappongono: la somma delle aree è l'area del rettangolo
      const aree = q.reduce((s, k) => s + k.s * k.s, 0);
      if (aree !== lati[0] * lati[1]) err.push(`aree ${n}`);
    }
    // conigli: totale Fₜ, adulte Fₜ₋₁, nate Fₜ₋₂
    for (let t = 1; t <= 10; t++) {
      const c = F.conigli(t);
      if (c.totale !== F.fib(t) || c.adulte !== F.fib(t - 1) || c.giovani !== (t >= 2 ? F.fib(t - 2) : 1)) err.push(`conigli ${t}: ${JSON.stringify(c)}`);
    }
    for (let d = 0; d <= 11; d++) if (F.diagonale(d).reduce((s, k) => s + k.v, 0) !== F.fib(d + 1)) err.push(`diagonale ${d}`);
    const K = F.costruzione(), AP = K.P[0], PB = 1 - AP;
    const giri = [135, 360 * 5 / 13, 360 * 8 / 21].map((a) => F.frazione(a));
    return { err, AB_AP: 1 / AP, AP_PB: AP / PB, BD: K.D[1], CE: Math.hypot(K.E[0] - K.C[0], K.E[1] - K.C[1]), aureo: F.AUREO, frazAureo: F.frazione(F.AUREO), giri };
  });
  expect(r.err).toEqual([]);
  const phi = (1 + Math.sqrt(5)) / 2;
  expect(r.AB_AP).toBeCloseTo(phi, 12);
  expect(r.AP_PB).toBeCloseTo(phi, 12);
  expect(r.BD).toBeCloseTo(phi, 12);
  expect(r.CE).toBeCloseTo(0.5, 12);
  expect(r.aureo).toBeCloseTo(137.5077640500378, 9);
  expect(r.frazAureo).toBeNull();
  expect(r.giri).toEqual([[3, 8], [5, 13], [8, 21]]);
  // l'angolo aureo ha la distanza minima più grande fra gli angoli del cursore
  const d = await page.evaluate(() => {
    const F = window.__fibo, m = (a) => F.distanzaMinima(F.semi(a, 500).slice(1));
    const aureo = m(F.AUREO), altri = [];
    for (let a = 130; a <= 145; a += 0.25) if (Math.abs(a - F.AUREO) > 0.05) altri.push(m(a));
    return { aureo, max: Math.max(...altri) };
  });
  expect(d.aureo).toBeGreaterThan(d.max);
});

test('interfaccia: moduli, passi della costruzione, preset del girasole, telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await apri(page);
  const pulita = async () => {
    expect(await page.locator('.katex-error').count()).toBe(0);
    expect(await page.evaluate(() => /\$|\\(frac|binom|tbinom)/.test(document.querySelector('main').innerText))).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  };
  await page.locator('#n-spirale').fill('9');
  await expect(page.locator('#rapporto')).toContainText('55');
  await pulita();
  await page.click('[data-modulo="conigli"]');
  await page.locator('#mese').fill('7');
  await expect(page.locator('#totale')).toHaveText('13');
  await expect(page.locator('#adulte')).toHaveText('8');
  await expect(page.locator('#giovani')).toHaveText('5');
  await pulita();
  await page.click('[data-modulo="tartaglia"]');
  await page.locator('#diagonale').fill('8');
  await expect(page.locator('#nota-diagonale')).toContainText('34');
  await pulita();
  await page.click('[data-modulo="sezione"]');
  for (let i = 0; i < 5; i++) await page.click('#passo-avanti');
  await expect(page.locator('#passi li')).toHaveCount(6);
  await expect(page.locator('#passo-avanti')).toHaveText('Ricomincia');
  await pulita();
  await page.click('[data-modulo="girasole"]');
  await page.click('[data-angolo="135"]');
  await expect(page.locator('#nota-girasole')).toContainText('8 raggi');
  await page.click('[data-angolo="aureo"]');
  await expect(page.locator('#o-angolo')).toContainText('aureo');
  await expect(page.locator('#misura-girasole')).toContainText('100%');
  await page.click('#spirali [data-m="21"]');
  await pulita();
  expect(errori).toEqual([]);
});
