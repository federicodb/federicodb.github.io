// @ts-check
// Memory dei numeri interi (memory_1el_numeri_004.html): mazzi senza risultati doppi, coppie sbagliate spiegate,
// modo «Prima guarda» senza timer, classifica nelle chiavi storiche (mm_lb) con l'aiuto segnato e non penalizzato.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/memory_1el_numeri_004.html';

test('mazzi: valori unici, una sola trappola, formule valide', async ({ page }) => {
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__memoryZ);
  const out = await page.evaluate(() => {
    const M = window.__memoryZ, e = [];
    const tutti = Object.fromEntries(Object.keys(M.TEMI).map((k) => [k, true]));
    const base = Object.fromEntries(Object.keys(M.TEMI).map((k) => [k, M.TEMI[k].on]));
    for (const cfg of [tutti, base, { trap: true }]) for (let lv = 0; lv < M.LIVELLI.length; lv++) for (let s = 1; s <= 200; s++) {
      const m = M.mazzo(lv, cfg, s);
      const val = m.coppie.map((c) => (typeof c.v === 'number' ? Math.round(c.v * 1e9) : c.v));
      if (new Set(val).size !== val.length) e.push(`risultati doppi, livello ${lv}`);
      if (m.carte.length !== 2 * M.LIVELLI[lv].coppie) e.push(`carte sbagliate, livello ${lv}`);
      if (m.coppie.filter((c) => c.tipo === 'trap').length > 1) e.push('più di una trappola');
      for (const c of m.carte) { try { katex.renderToString(c.tex, { throwOnError: true }); } catch (x) { e.push('formula: ' + c.tex); } }
    }
    return [...new Set(e)];
  });
  expect(out).toEqual([]);
});

test('coppia sbagliata spiegata, coppia giusta presa, aiuto senza penalità in classifica', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem('pulito')) { localStorage.removeItem('mm_lb'); sessionStorage.setItem('pulito', '1'); } });
  await page.goto(URL + '?test&seme=7');
  await page.waitForFunction(() => window.__memoryZ);
  await page.click('[data-liv="0"]');
  await page.click('#aiuto');
  await page.click('#gioca');
  const coppie = await page.evaluate(() => window.__memoryZ.LIVELLI[0].coppie);
  await expect(page.locator('#tavolo .carta')).toHaveCount(2 * coppie);

  // conto con il risultato di un'altra coppia: errore spiegato con ≠ e la regola
  const [q, a] = await page.evaluate(() => {
    const S = window.__memoryZ.S, q = S.carte.find((c) => c.faccia === 'conto');
    return [q.id, S.carte.find((c) => c.faccia === 'risultato' && c.coppia !== q.coppia).id];
  });
  await page.click(`[data-id="${q}"]`); await page.click(`[data-id="${a}"]`);
  await expect(page.locator('#commento')).toContainText('Non sono una coppia');
  await expect(page.locator('#commento .katex')).toHaveCount(1);
  await expect(page.locator('#tavolo .carta.su')).toHaveCount(0);
  // con l'aiuto le carte già viste mostrano il loro contenuto in trasparenza
  await expect(page.locator(`[data-id="${q}"] .fantasma .katex`)).toBeVisible();

  // tutte le coppie giuste
  for (let c = 0; c < coppie; c++) {
    await page.waitForFunction(() => !window.__memoryZ.S.blocco);
    await page.evaluate((k) => {
      const M = window.__memoryZ, due = M.S.carte.filter((x) => x.coppia === k);
      M.gira(due[0].id); M.gira(due[1].id);
    }, c);
  }
  await expect(page.locator('#dlg-fine')).toBeVisible();
  const lb = await page.evaluate(() => JSON.parse(localStorage.getItem('mm_lb') || '[]'));
  // una mossa a vuoto: punteggio come prima (punti × coppie/mosse), l'aiuto è solo segnato
  const atteso = await page.evaluate(() => { const L = window.__memoryZ.LIVELLI[0]; return Math.floor(L.punti * L.coppie / (L.coppie + 1)); });
  expect(lb).toHaveLength(1);
  expect(lb[0]).toMatchObject({ score: atteso, aiuto: true });
  await page.evaluate(() => window.__memoryZ.alMenu());
  await expect(page.locator('#classifica')).toContainText('con aiuto');
});

test('«Prima guarda»: carte scoperte finché non si copre, niente timer', async ({ page }) => {
  await page.goto(URL + '?test&seme=3');
  await page.waitForFunction(() => window.__memoryZ);
  await page.click('[data-modo="guarda"]');
  await page.click('#gioca');
  await expect(page.locator('#barra-guarda')).toBeVisible();
  const n = await page.locator('#tavolo .carta').count();
  await expect(page.locator('#tavolo .carta.su')).toHaveCount(n);
  await page.waitForTimeout(1500);
  await expect(page.locator('#tavolo .carta.su')).toHaveCount(n);
  await page.click('#copri');
  await expect(page.locator('#tavolo .carta.su')).toHaveCount(0);
  await expect(page.locator('#barra-guarda')).toBeHidden();
  const id = await page.evaluate(() => window.__memoryZ.S.carte[0].id);
  await page.click(`[data-id="${id}"]`);
  await expect(page.locator('#tavolo .carta.su')).toHaveCount(1);
});

test('il tavolo sta nello schermo, anche su telefono', async ({ page }) => {
  for (const [vp, liv] of [[{ width: 1366, height: 900 }, 0], [{ width: 390, height: 780 }, 3]]) {
    await page.setViewportSize(vp);
    await page.goto(URL + '?test&seme=2');
    await page.waitForFunction(() => window.__memoryZ);
    await page.click(`[data-liv="${liv}"]`);
    await page.click('#gioca');
    const r = await page.evaluate(() => {
      const t = document.getElementById('commento').getBoundingClientRect().bottom;
      const cs = [...document.querySelectorAll('#tavolo .carta')].map((c) => c.getBoundingClientRect());
      return { sopra: Math.min(...cs.map((c) => c.top)) - t, sotto: innerHeight - Math.max(...cs.map((c) => c.bottom)) };
    });
    expect(r.sopra).toBeGreaterThanOrEqual(0);
    expect(r.sotto).toBeGreaterThanOrEqual(0);
  }
});
