// @ts-check
// Prospettiva: geometrie impossibili (content/apps/prospettiva_geometrie_impossibili.html, dicembre 2026).
// Gioco isometrico: il grafo collega ciò che sullo schermo sembra attaccato; un risolutore (BFS sugli stati) conta le azioni minime.
// Indirizzi per la classe: ?seme=N, ?set=nome, ?livello=N. Gancio ?test → window.__prospettiva.
const { test, expect } = require('@playwright/test');
const { expectFormuleDisegnate } = require('./helpers/formule');

const URL = '/content/apps/prospettiva_geometrie_impossibili.html';

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text()); });
  return errori;
}
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', 'rejected'); } catch (e) { /* */ } });
});

/** Gioca la soluzione del risolutore: cammina verso la casella di ogni azione, aziona, poi raggiunge il varco. */
async function giocaSoluzione(page) {
  await page.evaluate(async () => {
    const G = window.__prospettiva;
    window.__speed = 6;
    const ferma = () => new Promise((ok) => { const f = () => (!G.ch.step && !G.ch.path.length && !G.busy ? ok() : requestAnimationFrame(f)); f(); });
    const sol = G.solve(G.w, G.kkOf(G.w), G.vk, G.ch.tile, G.lv.viewRot);
    for (const a of sol) {
      if (a.u !== G.ch.tile) { G.walkTo(a.u); await ferma(); }
      if (a.type === 'm') { G.act({ type: 'm', i: a.i }); await ferma(); }
    }
    G.walkTo(G.w.tiles.find((t) => t.goal));
    await ferma();
  });
}

test('si apre senza errori, guida con le formule disegnate al primo ingresso, niente scorrimento sul telefono', async ({ page }) => {
  const errori = sorveglia(page);
  for (const v of [[1366, 768], [390, 760]]) {
    await page.setViewportSize({ width: v[0], height: v[1] });
    await page.goto(URL);
    await expect(page.locator('#guida')).toBeVisible();
    await page.locator('#guida summary').click();
    await expectFormuleDisegnate(page, `guida ${v[0]}`);
    await page.click('#btn-chiudi-guida');
    await expect(page.locator('#guida')).toBeHidden();
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }));
    expect(m.sw).toBeLessThanOrEqual(v[0]);
    expect(m.sh).toBeLessThanOrEqual(v[1]);
    // i comandi stanno dentro lo schermo
    for (const id of ['#btn-annulla', '#btn-ricomincia', '#btn-aiuto', '#btn-livelli', '#btn-guida']) {
      const r = await page.locator(id).boundingBox();
      expect(r && r.x >= 0 && r.y >= 0 && r.x + r.width <= v[0] && r.y + r.height <= v[1], id).toBeTruthy();
    }
    // la guida già letta non si riapre
    await page.reload();
    await page.waitForTimeout(200);
    await expect(page.locator('#guida')).toBeHidden();
    await page.evaluate(() => localStorage.clear());
  }
  expect(errori).toEqual([]);
});

test('i tre livelli del prologo si risolvono con il numero minimo di azioni e aprono la finestra di vittoria', async ({ page }) => {
  const errori = sorveglia(page);
  for (const livello of [1, 2, 3]) {
    await page.goto(`${URL}?test&set=prologo&livello=${livello}`);
    await page.waitForFunction(() => window.__prospettiva);
    const opt = await page.evaluate(() => window.__prospettiva.lv.opt);
    expect(opt).toBeGreaterThan(0);
    await giocaSoluzione(page);
    expect(await page.evaluate(() => window.__prospettiva.won)).toBe(true);
    expect(await page.evaluate(() => window.__prospettiva.moves)).toBe(opt);
    await expect(page.locator('#vittoria')).toBeVisible();
    await expect(page.locator('#vittoria-p')).toContainText('Soluzione ottima');
  }
  // il progresso resta salvato
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('orfini_prospettiva_v1')).done).length)).toBe(3);
  expect(errori).toEqual([]);
});

test('Annulla rimette meccanismi, azioni e viandante com’erano', async ({ page }) => {
  await page.goto(`${URL}?test&set=prologo&livello=3`);
  await page.waitForFunction(() => window.__prospettiva);
  await expect(page.locator('#btn-annulla')).toBeDisabled();
  const prima = await page.evaluate(() => ({ kk: window.__prospettiva.kkOf(window.__prospettiva.w).join(), tile: window.__prospettiva.ch.tile.id }));
  await page.keyboard.press('1');
  await page.waitForFunction(() => !window.__prospettiva.busy);
  expect(await page.evaluate(() => window.__prospettiva.moves)).toBe(1);
  await expect(page.locator('#btn-annulla')).toBeEnabled();
  await page.click('#btn-annulla');
  const dopo = await page.evaluate(() => ({ kk: window.__prospettiva.kkOf(window.__prospettiva.w).join(), tile: window.__prospettiva.ch.tile.id, moves: window.__prospettiva.moves }));
  expect(dopo).toEqual({ ...prima, moves: 0 });
  await expect(page.locator('#btn-annulla')).toBeDisabled();
});

test('le frecce muovono la viandante lungo il grafo di ciò che si vede', async ({ page }) => {
  await page.goto(`${URL}?test&set=prologo&livello=1`);
  await page.waitForFunction(() => window.__prospettiva);
  const t0 = await page.evaluate(() => window.__prospettiva.ch.tile.id);
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => !window.__prospettiva.ch.step);
  expect(await page.evaluate(() => window.__prospettiva.ch.tile.id)).not.toBe(t0);
  // il suggerimento parla e non conta come azione
  await page.click('#btn-aiuto');
  await expect(page.locator('#messaggio')).toContainText(/manovella|piastra|varco/);
  expect(await page.evaluate(() => window.__prospettiva.moves)).toBe(0);
});

test('livelli generati: stesso seme, stesso livello; ogni livello è risolvibile entro i limiti del set', async ({ page }) => {
  await page.goto(`${URL}?test&seme=7&set=alba&livello=1`);
  await page.waitForFunction(() => window.__prospettiva);
  const r = await page.evaluate(() => {
    const G = window.__prospettiva, out = [];
    for (const [si, li] of [[1, 0], [1, 9], [3, 4], [7, 9]]) {
      const a = G.genLevel(si, li, 7), b = G.genLevel(si, li, 7);
      const w = G.makeWorld(a), sol = G.solve(w, G.kkOf(w), 0, w.tiles.find((t) => t.start), a.viewRot);
      out.push({ uguali: JSON.stringify(a.tiles) === JSON.stringify(b.tiles), opt: a.opt, sol: sol && sol.length, max: G.SETS[si].P.acts[1] + 6 });
    }
    return out;
  });
  for (const x of r) {
    expect(x.uguali).toBe(true);
    expect(x.sol).toBe(x.opt);
    expect(x.opt).toBeGreaterThan(0);
    expect(x.opt).toBeLessThanOrEqual(x.max);
  }
});

test('il tema del sito cambia anche il disegno', async ({ page }) => {
  await page.goto(`${URL}?test`);
  await page.waitForFunction(() => window.__prospettiva);
  expect(await page.evaluate(() => window.__prospettiva.tema.chiaro)).toBe(false);
  await page.click('[data-ok-tema]');
  expect(await page.evaluate(() => window.__prospettiva.tema.chiaro)).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('orfini_theme'))).toBe('light');
});

test('Spiegami: in testata apre tutta l’animazione, nella guida la scena della proiezione; Esc chiude', async ({ page }) => {
  for (const v of [[1366, 768], [390, 760]]) {
    await page.setViewportSize({ width: v[0], height: v[1] });
    await page.goto(`${URL}?test`);
    await page.waitForFunction(() => window.__prospettiva);
    await page.getByRole('button', { name: 'Spiegami: animazione di un minuto' }).click();
    await expect(page.locator('#explain')).toBeVisible();
    await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'prospettiva_geometrie_impossibili_spiegazione.html?embed=1');
    await page.keyboard.press('Escape');
    await expect(page.locator('#explain')).toBeHidden();
    await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'about:blank');
  }
  await page.click('#btn-guida');
  await page.locator('#guida summary').click();
  await page.getByRole('button', { name: '▶ Guarda l\'animazione' }).click();
  await expect(page.locator('#guida')).toBeHidden();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'prospettiva_geometrie_impossibili_spiegazione.html?embed=1#proiezione');
  await page.click('#explainClose');
  await expect(page.locator('#explain')).toBeHidden();
});

test('spiegazione: il pilastro copre proprio le due caselle dette nel testo (stessa regola del gioco)', async ({ page }) => {
  await page.goto('/content/apps/prospettiva_geometrie_impossibili_spiegazione.html?test');
  await page.waitForFunction(() => window.__spiegazione);
  const coperte = await page.evaluate(() => [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0]].filter((c) => window.__spiegazione.nascosta(c, [[2, 0, 1], [2, 1, 1]])).map((c) => c.join()));
  expect(coperte).toEqual(['1,0,0', '2,0,0']);
});

test('al tocco il browser non fa lampeggiare la tela né i pulsanti (sicurezza per chi soffre di epilessia fotosensibile)', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(`${URL}?test`);
  await page.waitForFunction(() => window.__prospettiva);
  const colori = await page.evaluate(() => ['#c', '#btn-aiuto', '#btn-livelli', 'body'].map((s) => getComputedStyle(document.querySelector(s)).webkitTapHighlightColor));
  for (const c of colori) expect(c).toBe('rgba(0, 0, 0, 0)');
  await page.goto('/content/apps/prospettiva_geometrie_impossibili_spiegazione.html');
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('stage')).webkitTapHighlightColor)).toBe('rgba(0, 0, 0, 0)');
  await ctx.close();
});

test('le piattaforme mobili non attraversano i blocchi fermi né gli altri meccanismi, in tutto il giro e in tutta la corsa', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto(`${URL}?test&seme=1`);
  await page.waitForFunction(() => window.__prospettiva);
  const r = await page.evaluate(() => {
    const G = window.__prospettiva, EPS = 0.04, N = 24;
    const rotM = (a) => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
    const mv = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const liftPos = (m, s, off) => add(add(m.base, (m.ax || [0, 1, 0]).map((v) => v * s)), off);
    // separazione con gli assi (SAT) fra il quadrato in pianta del cubo mobile, ruotato, e quello fermo
    const quad = (c, a) => { const h = (1 - EPS) / 2, co = Math.cos(a), si = Math.sin(a);
      return [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, z]) => [c[0] + co * x + si * z, c[1] - si * x + co * z]); };
    const sat = (P, Q) => { for (const poly of [P, Q]) for (let i = 0; i < 4; i++) { const a = poly[i], b = poly[(i + 1) % 4], n = [b[1] - a[1], a[0] - b[0]];
      const p1 = P.map((p) => p[0] * n[0] + p[1] * n[1]), p2 = Q.map((p) => p[0] * n[0] + p[1] * n[1]);
      if (Math.max(...p1) <= Math.min(...p2) || Math.max(...p2) <= Math.min(...p1)) return false; } return true; };
    const urta = (c, a, s) => Math.abs(c[1] - s[1]) < 1 - EPS && sat(quad([c[0], c[2]], a), quad([s[0], s[2]], 0));
    let livelli = 0; const urti = [];
    for (let si = 0; si < G.SETS.length; si++) for (let li = 0; li < (G.SETS[si].endless ? 3 : G.SETS[si].n); li++) {
      const w = G.makeWorld(G.levelData(si, li)); livelli++;
      const fermi = w.blocks.filter((b) => !b.mech).map((b) => b.p);
      for (const m of w.mechs) {
        const altri = fermi.slice();
        for (const o of w.mechs) if (o !== m) for (const off of o.members) {
          if (o.type === 'rot') for (let k = 0; k < 4; k++) altri.push(add(o.pivot, mv(rotM(k * Math.PI / 2), off)).map(Math.round));
          else for (const st of o.stops) altri.push(liftPos(o, st, off));
        }
        const pose = [];
        if (m.type === 'rot') for (let i = 1; i < N * 4; i++) { const a = i / N * Math.PI / 2; for (const off of m.members) if (off.some((v) => v)) pose.push([add(m.pivot, mv(rotM(a), off)), a]); }
        else { const lo = Math.min(...m.stops), hi = Math.max(...m.stops); for (let i = 0; i <= N * (hi - lo); i++) for (const off of m.members) pose.push([liftPos(m, lo + i / N, off), 0]); }
        for (const [c, a] of pose) if (altri.some((s) => urta(c, a, s))) { urti.push(`${G.SETS[si].name} ${li + 1}: ${m.type}`); break; }
      }
    }
    return { livelli, urti };
  });
  expect(r.livelli).toBeGreaterThan(60);
  expect(r.urti).toEqual([]);
});

test('inquadratura: dal telefono alla LIM nessun pezzo esce dalla tela né finisce sotto le scritte o i pulsanti, anche girando la vista', async ({ browser }) => {
  test.setTimeout(120000);
  for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1024, 768], [1920, 1080]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900 });
    await ctx.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', 'rejected'); } catch (e) { /* */ } });
    const page = await ctx.newPage();
    await page.goto(`${URL}?test&seme=3`);
    await page.waitForFunction(() => window.__prospettiva && window.__prospettiva.w);
    const r = await page.evaluate(async () => {
      const G = window.__prospettiva, male = [], frame = () => new Promise((ok) => requestAnimationFrame(() => ok()));
      let Smin = 1e9, girate = 0;
      for (let si = 0; si < G.SETS.length; si++) for (let li = 0; li < (G.SETS[si].endless ? 2 : G.SETS[si].n); li += (si ? 3 : 1)) {
        G.load(si, li); await frame();
        const q = G.inquadratura(); Smin = Math.min(Smin, q.S);
        if (q.fuori > 0.5 || q.sotto) male.push(`${G.SETS[si].name} ${li + 1}: fuori ${q.fuori.toFixed(1)}, sotto ${q.sotto}`);
        if (si >= 4 && girate < 3) { // vista girata a mano (nel gioco solo come ripiego): a 45° la figura è più larga
          girate++; G.act({ type: 'v', dir: 1 });
          for (let k = 0; k < 6; k++) { await new Promise((ok) => setTimeout(ok, 140)); if (!G.busy) break;
            const m = G.inquadratura(); if (m.fuori > 0.5 || m.sotto) male.push(`${G.SETS[si].name} ${li + 1} girando: fuori ${m.fuori.toFixed(1)}, sotto ${m.sotto}`); }
          await new Promise((ok) => { const f = () => (G.busy ? requestAnimationFrame(f) : ok()); f(); });
        }
      }
      return { male, Smin, girate };
    });
    expect(r.male, `${w}×${h}`).toEqual([]);
    expect(r.girate, 'livelli con la vista che gira').toBeGreaterThan(0);
    expect(r.Smin, `${w}×${h}: cubi troppo piccoli`).toBeGreaterThan(w < 500 || h < 500 ? 9 : 18);
    await ctx.close();
  }
});

test('grafica leggera: si sceglie nella guida, si ricorda, disegna senza errori anche mentre i meccanismi si muovono', async ({ page }) => {
  const errori = sorveglia(page);
  await page.goto(`${URL}?test&set=meriggio&livello=3`);
  await page.waitForFunction(() => window.__prospettiva && window.__prospettiva.w);
  expect(await page.evaluate(() => window.__prospettiva.leggero)).toBe(false);
  await page.evaluate(() => document.getElementById('guida').showModal());
  await page.locator('#grafica-leggera').check();
  expect(await page.evaluate(() => window.__prospettiva.leggero)).toBe(true);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('orfini_prospettiva_v1')).grafica)).toBe('leggera');
  await page.evaluate(() => document.getElementById('guida').close());
  // un meccanismo in moto e poi fermo: il disegno a strati non deve rompersi
  await page.evaluate(async () => { const G = window.__prospettiva; window.__speed = 4; G.act({ type: 'm', i: G.maniglie()[0].i });
    await new Promise((ok) => { const f = () => (G.busy ? requestAnimationFrame(f) : ok()); f(); }); });
  await page.reload();
  await page.waitForFunction(() => window.__prospettiva && window.__prospettiva.w);
  expect(await page.evaluate(() => window.__prospettiva.leggero)).toBe(true);
  expect(errori).toEqual([]);
});
