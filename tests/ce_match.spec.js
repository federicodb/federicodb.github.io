// @ts-check
// C.E. Match (card_frazioni_algebriche_005.html): ogni condizione nasce dalle radici vere del denominatore,
// nessuna condizione ripetuta nello stesso mazzo (due carte uguali non si distinguerebbero), una sola trappola,
// coppia sbagliata spiegata con la scomposizione, Raddoppio facoltativo senza perdite, classifica ce_match_lb.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/card_frazioni_algebriche_005.html';

test('mazzi: radici vere, condizioni tutte diverse, una sola trappola', async ({ page }) => {
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__ce);
  const out = await page.evaluate(() => {
    const M = window.__ce, e = [];
    for (let lv = 0; lv < M.LIVELLI.length; lv++) for (let s = 1; s <= 400; s++) {
      const m = M.mazzo(lv, s);
      if (m.carte.length !== 2 * M.LIVELLI[lv].coppie) e.push('numero di carte');
      if (m.coppie.filter((c) => c.fam === 'trappola').length !== 1) e.push('trappole ≠ 1');
      const cond = m.coppie.map((c) => c.a);
      if (new Set(cond).size !== cond.length) e.push('condizioni ripetute: ' + cond.join(' | '));
      for (const c of m.coppie) {
        const [a2, a1, a0] = c.den, P = (x) => a2 * x * x + a1 * x + a0;
        for (const z of c.rad) if (P(z) !== 0) e.push(`${c.tex} non si annulla in ${z}`);
        const D = a1 * a1 - 4 * a2 * a0, quante = a2 === 0 ? 1 : D < 0 ? 0 : D === 0 ? 1 : 2;
        if (quante !== c.rad.length) e.push(`${c.tex}: radici mancanti`);
        for (const t of [c.q, c.a]) { try { katex.renderToString(t, { throwOnError: true }); } catch (x) { e.push('formula: ' + t); } }
      }
    }
    return [...new Set(e)];
  });
  expect(out).toEqual([]);
});

test('coppia sbagliata spiegata con la scomposizione, partita salvata in classifica', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem('pulito')) { localStorage.removeItem('ce_match_lb'); sessionStorage.setItem('pulito', '1'); } });
  await page.goto(URL + '?test&seme=4');
  await page.waitForFunction(() => window.__ce);
  await page.click('[data-liv="0"]');
  await page.fill('#nome1', 'Prova');
  await page.click('#gioca');
  const coppie = await page.evaluate(() => window.__ce.LIVELLI[0].coppie);
  await expect(page.locator('#tavolo .carta')).toHaveCount(2 * coppie);

  // frazione non trappola con la condizione di un'altra coppia
  const [f, c, fam] = await page.evaluate(() => {
    const S = window.__ce.S, f = S.carte.find((x) => x.faccia === 'frazione' && S.coppie[x.coppia].fam !== 'trappola');
    return [f.id, S.carte.find((x) => x.faccia === 'condizione' && x.coppia !== f.coppia).id, S.coppie[f.coppia].fam];
  });
  await page.click(`[data-id="${f}"]`); await page.click(`[data-id="${c}"]`);
  await expect(page.locator('#commento')).toContainText('Non sono una coppia');
  await expect(page.locator('#commento')).toContainText('quando vale zero?');
  // la scomposizione c'è (tranne per il primo grado), la risposta no
  const tex = await page.locator('#commento annotation').first().textContent();
  if (fam !== 'lineare') expect(tex).toContain('=');
  expect(tex).not.toContain('Rightarrow');
  await page.waitForFunction(() => !window.__ce.S.blocco);

  for (let k = 0; k < coppie; k++) {
    await page.waitForFunction(() => !window.__ce.S.blocco);
    await page.evaluate((i) => { const M = window.__ce, d = M.S.carte.filter((x) => x.coppia === i); M.gira(d[0].id); M.gira(d[1].id); }, k);
  }
  await expect(page.locator('#dlg-fine')).toBeVisible();
  await expect(page.locator('#commento')).toContainText('C.E. trovata');
  // una mossa a vuoto: punti del livello × coppie / mosse, come nella versione precedente
  const atteso = await page.evaluate(() => { const L = window.__ce.LIVELLI[0]; return Math.floor(L.punti * L.coppie / (L.coppie + 1)); });
  await expect(page.locator('#fine-punti')).toHaveText(String(atteso));
  await page.click('#al-menu');
  const lb = await page.evaluate(() => JSON.parse(localStorage.getItem('ce_match_lb') || '[]'));
  expect(lb).toHaveLength(1);
  expect(lb[0]).toMatchObject({ name: 'Prova', score: atteso, moves: coppie + 1, minMoves: coppie });
  await expect(page.locator('#classifica')).toContainText('Prova');
});

test('Raddoppio: facoltativo, si copre quando si vuole, il tempo scaduto non toglie punti', async ({ page }) => {
  await page.clock.install();
  await page.goto(URL + '?test&seme=2');
  await page.waitForFunction(() => window.__ce);
  await page.click('[data-liv="0"]');
  await page.click('#gioca');
  const coppie = await page.evaluate(() => window.__ce.LIVELLI[0].coppie);
  for (let k = 0; k < coppie; k++) {
    await page.evaluate((i) => { const M = window.__ce, d = M.S.carte.filter((x) => x.coppia === i); M.gira(d[0].id); M.gira(d[1].id); }, k);
    await page.clock.runFor(10);
  }
  await expect(page.locator('#dlg-fine')).toBeVisible();
  const pieni = await page.evaluate(() => window.__ce.LIVELLI[0].punti);
  await expect(page.locator('#fine-punti')).toHaveText(String(pieni));

  // primo Raddoppio: si lascia scadere il tempo, i punti restano
  await page.click('#raddoppio');
  await expect(page.locator('#tavolo .carta.su')).toHaveCount(2 * coppie);
  await page.click('#pronto');
  await expect(page.locator('#tavolo .carta.su')).toHaveCount(0);
  await page.clock.runFor(91000);
  await expect(page.locator('#fine-titolo')).toHaveText('Tempo finito');
  await expect(page.locator('#fine-punti')).toHaveText(String(pieni));
  await expect(page.locator('#raddoppio')).toBeHidden();
});

test('Raddoppio riuscito: punteggio per due', async ({ page }) => {
  await page.goto(URL + '?test&seme=3');
  await page.waitForFunction(() => window.__ce);
  await page.click('[data-liv="0"]');
  await page.click('#gioca');
  const coppie = await page.evaluate(() => window.__ce.LIVELLI[0].coppie);
  const tutte = async () => {
    for (let k = 0; k < coppie; k++) {
      await page.waitForFunction(() => !window.__ce.S.blocco);
      await page.evaluate((i) => { const M = window.__ce, d = M.S.carte.filter((x) => x.coppia === i); M.gira(d[0].id); M.gira(d[1].id); }, k);
    }
  };
  await tutte();
  await expect(page.locator('#dlg-fine')).toBeVisible();
  const base = Number(await page.locator('#fine-punti').textContent());
  await page.click('#raddoppio');
  await page.click('#pronto');
  await tutte();
  await expect(page.locator('#fine-titolo')).toHaveText('Raddoppio riuscito!');
  await expect(page.locator('#fine-punti')).toHaveText(String(base * 2));
});

test('il tavolo sta nello schermo, anche su telefono', async ({ page }) => {
  for (const [vp, liv] of [[{ width: 1366, height: 900 }, 1], [{ width: 390, height: 780 }, 3]]) {
    await page.setViewportSize(vp);
    await page.goto(URL + '?test&seme=2');
    await page.waitForFunction(() => window.__ce);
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
