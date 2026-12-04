// @ts-check
// GonioMatch (gioco_sin_cos_01.html): ogni carta ha il valore esatto giusto (controllato anche con Math.sin),
// valori tutti diversi nel mazzo e una sola trappola, spiegazione con riduzione al primo quadrante, coppie
// sbagliate spiegate senza dare la risposta, Raddoppio senza perdite, tavolo nello schermo anche dopo una coppia.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/gioco_sin_cos_01.html?test';

test('valori esatti giusti, mazzi con valori unici e una trappola', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__gonio);
  const out = await page.evaluate(() => {
    const G = window.__gonio, e = [];
    const N = { '0': 0, '1': 1, '1/2': 0.5, 'r2/2': Math.SQRT2 / 2, 'r3/2': Math.sqrt(3) / 2, 'r3': Math.sqrt(3), 'r3/3': Math.sqrt(3) / 3 };
    const num = (k) => (k[0] === '-' ? -N[k.slice(1)] : N[k]);
    const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: (x) => 1 / Math.tan(x) };
    for (const [v, voci] of G.MAZZI) for (const [f, d, rad] of voci) {
      if (f === 'id') continue;
      if (G.valore(f, d) !== v) e.push(`${f}(${d}°): ${G.valore(f, d)} invece di ${v}`);
      if (Math.abs(F[f]((d * Math.PI) / 180) - num(v)) > 1e-9) e.push(`${f}(${d}°) ≠ ${v} numericamente`);
      const c = G.carta(f, d, rad), s = G.spiegazione(c, v);
      for (const t of [c.q, s.tex]) { try { katex.renderToString(t, { throwOnError: true }); } catch (x) { e.push('formula: ' + t); } }
    }
    // tutti gli angoli notevoli, non solo quelli del mazzo
    for (const f of ['sin', 'cos', 'tan', 'cot']) for (let d = 0; d <= 360; d += 15) {
      if (d % 30 && d % 45) continue;
      const k = G.valore(f, d), x = F[f]((d * Math.PI) / 180);
      if (k === null) { if (Math.abs(x) < 1e6) e.push(`${f}(${d}°) dovrebbe esistere`); continue; }
      if (Math.abs(x - num(k)) > 1e-9) e.push(`${f}(${d}°) = ${x}, non ${k}`);
    }
    for (let lv = 0; lv < 4; lv++) for (let s = 1; s <= 300; s++) {
      const m = G.mazzo(lv, s), a = m.coppie.map((c) => c.a);
      if (new Set(a).size !== a.length) e.push('valori doppi');
      if (m.coppie.filter((c) => c.trappola).length !== 1) e.push('trappole ≠ 1');
      if (m.carte.length !== 2 * G.LIVELLI[lv].coppie) e.push('numero di carte');
    }
    return [...new Set(e)];
  });
  expect(out).toEqual([]);
});

test('spiegazione: 210° si riduce a 30° nel terzo quadrante', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.__gonio);
  const s = await page.evaluate(() => { const G = window.__gonio; return G.spiegazione(G.carta('sin', 210), '-1/2'); });
  expect(s.tex).toBe('\\sin(210^\\circ) = -\\sin(30^\\circ) = -\\frac{1}{2}');
  expect(s.testo).toContain('180° + 30°');
  expect(s.testo).toContain('terzo quadrante');
  const r = await page.evaluate(() => { const G = window.__gonio; return G.spiegazione(G.carta('cos', 150, 1), '-r3/2').testo; });
  expect(r).toContain('5π/6 = 150°');
});

test('coppia sbagliata: metodo senza risposta; trappola spiegata; classifica gm_lb', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem('pulito')) { localStorage.removeItem('gm_lb'); sessionStorage.setItem('pulito', '1'); } });
  await page.goto(URL + '&seme=5');
  await page.waitForFunction(() => window.__gonio);
  await page.click('[data-liv="1"]');
  await page.fill('#nome1', 'Prova');
  await page.click('#gioca');
  const [f, v, i] = await page.evaluate(() => {
    const S = window.__gonio.S, i = S.coppie.findIndex((c) => !c.trappola && !c.id && c.d % 90);
    const f = S.carte.find((x) => x.coppia === i && x.faccia === 'funzione');
    const v = S.carte.find((x) => x.faccia === 'valore' && x.coppia !== i && !S.coppie[x.coppia].trappola);
    return [f.id, v.id, i];
  });
  await page.click(`[data-id="${f}"]`); await page.click(`[data-id="${v}"]`);
  await expect(page.locator('#commento')).toContainText('Non sono una coppia');
  await expect(page.locator('#commento')).toContainText(/primo quadrante|tabella/);
  const coppie = await page.evaluate(() => window.__gonio.S.coppie.length);
  for (let k = 0; k < coppie; k++) {
    await page.waitForFunction(() => !window.__gonio.S.blocco);
    await page.evaluate((j) => { const G = window.__gonio, d = G.S.carte.filter((x) => x.coppia === j); G.gira(d[0].id); G.gira(d[1].id); }, k);
    if (k === i) await expect(page.locator('#commento svg.cerchio')).toHaveCount(1);
    if (await page.evaluate((j) => window.__gonio.S.coppie[j].trappola, k)) await expect(page.locator('#commento')).toContainText('Trappola trovata');
  }
  await expect(page.locator('#dlg-fine')).toBeVisible();
  await page.click('#al-menu');
  const lb = await page.evaluate(() => JSON.parse(localStorage.getItem('gm_lb') || '[]'));
  expect(lb).toHaveLength(1);
  expect(lb[0]).toMatchObject({ name: 'Prova', moves: coppie + 1, minMoves: coppie });
});

test('Raddoppio: il tempo scaduto non toglie punti', async ({ page }) => {
  await page.clock.install();
  await page.goto(URL + '&seme=2');
  await page.waitForFunction(() => window.__gonio);
  await page.click('[data-liv="0"]');
  await page.click('#gioca');
  const coppie = await page.evaluate(() => window.__gonio.S.coppie.length);
  for (let k = 0; k < coppie; k++) {
    await page.evaluate((j) => { const G = window.__gonio, d = G.S.carte.filter((x) => x.coppia === j); G.gira(d[0].id); G.gira(d[1].id); }, k);
    await page.clock.runFor(10);
  }
  await expect(page.locator('#dlg-fine')).toBeVisible();
  const punti = await page.locator('#fine-punti').textContent();
  await page.click('#raddoppio');
  await page.click('#pronto');
  await page.clock.runFor(121000);
  await expect(page.locator('#fine-titolo')).toHaveText('Tempo finito');
  await expect(page.locator('#fine-punti')).toHaveText(String(punti));
});

test('il tavolo sta nello schermo anche dopo una coppia, sul telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(URL + '&seme=9');
  await page.waitForFunction(() => window.__gonio);
  await page.click('[data-liv="3"]');
  await page.click('#gioca');
  await page.evaluate(() => { const G = window.__gonio, i = G.S.coppie.findIndex((c) => !c.trappola && !c.id), d = G.S.carte.filter((x) => x.coppia === i); G.gira(d[0].id); G.gira(d[1].id); });
  await expect(page.locator('#commento svg.cerchio')).toHaveCount(1);
  await page.waitForTimeout(200);
  const r = await page.evaluate(() => {
    const t = document.getElementById('commento').getBoundingClientRect().bottom;
    const cs = [...document.querySelectorAll('#tavolo .carta')].map((c) => c.getBoundingClientRect());
    return { sopra: Math.min(...cs.map((c) => c.top)) - t, sotto: innerHeight - Math.max(...cs.map((c) => c.bottom)) };
  });
  expect(r.sopra).toBeGreaterThanOrEqual(0);
  expect(r.sotto).toBeGreaterThanOrEqual(0);
});
