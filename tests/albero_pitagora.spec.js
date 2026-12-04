// @ts-check
// Albero di Pitagora: la costruzione rispetta il teorema, ogni livello ha l'area del primo quadrato,
// il modello da stampare è un pezzo solo (ogni quadrato figlio poggia su un cateto per tutta la sua lunghezza)
// e l'STL ha le misure dichiarate.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/albero_pitagorico_3d_gemini_001.html?test';

test('cateti, aree per livello e pezzo unico per ogni angolo', async ({ page }) => {
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => window.__albero);
  const out = await page.evaluate(() => {
    const A = window.__albero, e = [];
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    for (const gradi of [1, 17, 30, 45, 60, 73, 89]) for (const liv of [1, 4, 8]) {
      const a = gradi * Math.PI / 180, L = 50, T = A.costruisci(liv, a, L);
      if (T.quadrati.length !== 2 ** liv - 1) e.push(`${gradi}° ${liv}: ${T.quadrati.length} quadrati`);
      for (let k = 0; k < liv; k++) {
        const area = T.quadrati.filter((q) => q.k === k).reduce((t, q) => t + q.s * q.s, 0);
        if (Math.abs(area - L * L) > 1e-6) e.push(`${gradi}° livello ${k}: area ${area}`);
      }
      for (const q of T.quadrati) {   // i quattro lati sono uguali al lato dichiarato
        for (let i = 0; i < 4; i++) if (Math.abs(d(q.punti[i], q.punti[(i + 1) % 4]) - q.s) > 1e-6) e.push('quadrato storto');
      }
      // ogni triangolo: ipotenusa = lato in alto del quadrato, cateti = lati di base dei figli, angolo retto in A
      for (const t of T.triangoli) {
        const [TL, TR, Ap] = t.punti, c1 = d(TL, Ap), c2 = d(Ap, TR);
        if (Math.abs(c1 - t.s * Math.cos(a)) > 1e-6 || Math.abs(c2 - t.s * Math.sin(a)) > 1e-6) e.push('cateti sbagliati');
        if (Math.abs(c1 * c1 + c2 * c2 - t.s * t.s) > 1e-6) e.push('Pitagora non torna');
        const figli = T.quadrati.filter((q) => q.k === t.k + 1);
        const sx = figli.some((q) => d(q.punti[0], TL) < 1e-9 && d(q.punti[1], Ap) < 1e-9);
        const dx = figli.some((q) => d(q.punti[0], Ap) < 1e-9 && d(q.punti[1], TR) < 1e-9);
        if (!sx || !dx) e.push(`${gradi}°: figlio non appoggiato sul cateto`);
        const padre = T.quadrati.some((q) => q.k === t.k && d(q.punti[3], TL) < 1e-9 && d(q.punti[2], TR) < 1e-9);
        if (!padre) e.push(`${gradi}°: triangolo staccato dal quadrato`);
      }
    }
    return [...new Set(e)].slice(0, 10);
  });
  expect(out).toEqual([]);
  expect(errori).toEqual([]);
});

test('STL: misure in millimetri, piatto a z = 0, torsione attorno a un solo asse', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__albero);
  const r = await page.evaluate(() => {
    const A = window.__albero;
    const leggi = () => {
      const dv = new DataView(A.stl()), n = dv.getUint32(80, true);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let t = 0; t < n; t++) for (let v = 0; v < 3; v++) {
        const o = 84 + t * 50 + 12 + v * 12, x = dv.getFloat32(o, true), y = dv.getFloat32(o + 4, true), z = dv.getFloat32(o + 8, true);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      }
      return { n, dim: [x1 - x0, y1 - y0, z1 - z0], z0, byte: dv.byteLength };
    };
    const base = leggi();
    // senza torsione: a 45° e 5 livelli l'albero è largo 6·(L/2)·… : basta confrontare con i limiti dei quadrati
    const q = A.albero.quadrati;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of q) for (const [x, y] of p.punti) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    // torsione: ogni strato ruota dello stesso angolo attorno all'asse comune; la cima di ogni pezzo resta attaccata
    A.P.torsione = 6; const S = A.solido();
    let maxR0 = 0;
    for (let i = 0; i < S.pos.length; i += 3) if (S.pos[i + 2] === 0) maxR0 = Math.max(maxR0, Math.hypot(S.pos[i] - S.centro[0], S.pos[i + 1] - S.centro[1]));
    let maxR1 = 0;
    for (let i = 0; i < S.pos.length; i += 3) if (Math.abs(S.pos[i + 2] - A.P.spessore) < 1e-6) maxR1 = Math.max(maxR1, Math.hypot(S.pos[i] - S.centro[0], S.pos[i + 1] - S.centro[1]));
    A.P.torsione = 0;
    return { base, larg: x1 - x0, alt: y1 - y0, spessore: A.P.spessore, maxR0, maxR1 };
  });
  expect(r.base.byte).toBe(84 + r.base.n * 50);
  expect(r.base.z0).toBeCloseTo(0, 5);
  expect(r.base.dim[0]).toBeCloseTo(r.larg, 2);
  expect(r.base.dim[1]).toBeCloseTo(r.alt, 2);
  expect(r.base.dim[2]).toBeCloseTo(r.spessore, 4);
  // rotazione rigida attorno all'asse: le distanze dall'asse non cambiano fra piatto e cima
  expect(r.maxR1).toBeCloseTo(r.maxR0, 3);
});

test('cursori: livelli, angolo e tabella delle aree; telefono senza scorrimento orizzontale', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => window.__albero);
  await page.locator('#livelli').fill('7');
  await expect(page.locator('#aree tr')).toHaveCount(7);
  await expect(page.locator('#piano .quadrato')).toHaveCount(127);
  await page.locator('#angolo').fill('30');
  await expect(page.locator('#verifica')).toContainText('43,30');
  await expect(page.locator('#aree tr').nth(6)).toContainText('2500,00');
  await page.locator('#aree tr').nth(2).click();
  await expect(page.locator('#piano .quadrato.acceso')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$/.test(document.querySelector('.conti').innerText))).toBe(false);
  // il piano e il modello 3D vengono prima dei cursori sul telefono e sono alti abbastanza
  const h = await page.locator('#tela3d').boundingBox();
  expect(h && h.height).toBeGreaterThan(250);
  expect(errori).toEqual([]);
});
