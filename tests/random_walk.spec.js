// @ts-check
// Random Walk 3D: le curve frattali sono quelle vere (Hilbert e Peano riempiono la griglia con passi unitari,
// Koch ha 3·4^n segmenti uguali), la passeggiata è ripetibile con il seme e la sua distanza media segue √n.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/random_walk.html?test';

async function apri(page, extra = '') {
  await page.goto(URL + extra);
  await page.waitForFunction(() => window.__rw);
  await page.evaluate(() => { window.__rw.fermo = true; });
}

test('Hilbert (piano e spazio) e Peano: ogni casella una volta, passi lunghi 1', async ({ page }) => {
  await apri(page);
  const out = await page.evaluate(() => {
    const R = window.__rw, e = [];
    const controlla = (nome, pts, lato, dim) => {
      const chiavi = new Set(pts.map((p) => p.map(Math.round).join(',')));
      if (pts.length !== lato ** dim) e.push(`${nome}: ${pts.length} punti invece di ${lato ** dim}`);
      if (chiavi.size !== pts.length) e.push(`${nome}: caselle ripetute`);
      for (const p of pts) for (const c of p.slice(0, dim)) if (Math.round(c) < 0 || Math.round(c) >= lato) { e.push(`${nome}: fuori griglia`); break; }
      for (let i = 1; i < pts.length; i++) {
        const d = pts[i].reduce((s, c, k) => s + Math.abs(c - pts[i - 1][k]), 0);
        if (Math.abs(d - 1) > 1e-6) { e.push(`${nome}: passo ${i} lungo ${d}`); break; }
      }
    };
    for (let L = 1; L <= 6; L++) controlla('hilbert2 ' + L, R.CURVE.hilbert2.punti(L), 2 ** L, 2);
    for (let L = 1; L <= 4; L++) controlla('hilbert3 ' + L, R.CURVE.hilbert3.punti(L), 2 ** L, 3);
    for (let L = 1; L <= 3; L++) {
      // la curva di Peano parte dall'origine e sale: si sposta sulla griglia 0…3^L−1
      const pts = R.CURVE.peano.punti(L);
      const mx = Math.min(...pts.map((p) => p[0])), my = Math.min(...pts.map((p) => p[1]));
      controlla('peano ' + L, pts.map((p) => [p[0] - mx, p[1] - my, 0]), 3 ** L, 2);
    }
    return e;
  });
  expect(out).toEqual([]);
});

test('Koch: 3·4^n segmenti uguali, curva chiusa, perimetro (4/3)^n', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(() => {
    const R = window.__rw, out = [];
    for (let L = 0; L <= 5; L++) {
      const pts = R.CURVE.koch.punti(L), s = R.CURVE.koch.scala(L);
      const lati = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
      const chiusa = Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1e-6;
      out.push({ L, n: lati.length, uguali: lati.every((l) => Math.abs(l - 1) < 1e-6), chiusa, perimetro: lati.length * s });
    }
    return out;
  });
  for (const k of r) {
    expect(k.n).toBe(3 * 4 ** k.L);
    expect(k.uguali && k.chiusa).toBe(true);
    expect(k.perimetro).toBeCloseTo(3 * (4 / 3) ** k.L, 6);
  }
});

test('passeggiata: stesso seme stessa strada, passi unitari, distanza media ≈ √n', async ({ page }) => {
  await apri(page, '&seme=12345');
  const r = await page.evaluate(() => {
    const R = window.__rw;
    const strada = (seme, dim) => { const rnd = window.OK.mulberry32(seme), p = [0, 0, 0], out = []; for (let i = 0; i < 500; i++) out.push(R.passoCasuale(rnd, dim, p).join()); return out.join(';'); };
    const media3 = R.mediaPasseggiate(400, 2000, 3, 7), media2 = R.mediaPasseggiate(400, 2000, 2, 8);
    // passi del motore: con dim 2 la z resta 0
    R.W.dim = 2; R.nuovaPasseggiata(); R.W.passi = 3000; R.avanza();
    return {
      seme: R.W.seme, uguali: strada(1, 3) === strada(1, 3), diverse: strada(1, 3) !== strada(2, 3),
      rapporti: [...media3, ...media2].map(([n, d]) => d / Math.sqrt(n)), z: R.W.pos[2], n: R.W.n,
    };
  });
  expect(r.uguali && r.diverse).toBe(true);
  for (const q of r.rapporti) { expect(q).toBeGreaterThan(0.85); expect(q).toBeLessThan(1.15); }
  expect(r.z).toBe(0);
  expect(r.n).toBe(3000);
});

test('il seme nell’indirizzo ripete la passeggiata; senza seme ogni passeggiata è nuova', async ({ page }) => {
  await apri(page, '&seme=4242');
  // la posizione dopo n passi è quella che si ricava dal solo seme
  const r = await page.evaluate(() => {
    const R = window.__rw; R.W.passi = 200; R.avanza();
    const rnd = window.OK.mulberry32(4242), p = [0, 0, 0];
    for (let i = 0; i < R.W.n; i++) R.passoCasuale(rnd, R.W.dim, p);
    return { seme: R.W.seme, pos: R.W.pos.join(), atteso: p.join() };
  });
  expect(r.seme).toBe(4242);
  expect(r.pos).toBe(r.atteso);
  const semi = await page.evaluate(() => { const R = window.__rw, s = new Set(); for (let i = 0; i < 20; i++) { R.nuovaPasseggiata(); s.add(R.W.seme); } return s.size; });
  expect(semi).toBe(20);
});

test('modi, formule disegnate, telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => window.__rw);
  await page.click('#media');
  await page.click('[data-modo="frattali"]');
  for (const c of ['hilbert2', 'hilbert3', 'peano', 'koch']) {
    await page.selectOption('#curva', c);
    await expect(page.locator('#nota-frattale')).not.toBeEmpty();
  }
  await page.click('[data-modo="armonografo"]');
  await page.locator('#fx').fill('4');
  await page.locator('#fy').fill('6');
  await page.locator('#fz').fill('8');
  await expect(page.locator('#nota-armonografo')).toContainText('divisore comune 2');
  await page.click('[data-modo="passeggiata"]');
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$/.test(document.querySelector('main').innerText))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errori).toEqual([]);
});
