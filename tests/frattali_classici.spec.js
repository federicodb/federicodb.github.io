// @ts-check
// Figure classiche (content/apps/caos_frattali.html?motore=classici; il vecchio frattali_classici.html reindirizza): geometria di ogni frattale (conteggi, nessun segmento
// ripercorso, Peano e Hilbert che riempiono la griglia), livello automatico con lo zoom, navigazione, palette,
// esportazione PNG e parametri del link. Gancio ?test → window.__frattali; la geometria è in frattali_classici_js/.
const { test, expect } = require('@playwright/test');

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

const URL = '/content/apps/caos_frattali.html';

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text()); });
  return errori;
}

async function apri(page, query = '') {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', JSON.stringify({ necessary: true, analytics: false, functional: false, timestamp: '2026-01-01' })); } catch (e) { /* */ } });
  await page.goto(URL + '?motore=classici&test' + (query ? '&' + query : ''));
  await page.waitForFunction(() => window.__frattali, null, { timeout: 30000 });
}

test('ogni frattale ha il numero di pezzi atteso al livello dato', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page);
  const attesi = [
    ['koch', 3, 64], ['fiocco', 3, 192], ['peano', 2, 80], ['hilbert', 3, 63], ['drago', 10, 1024],
    ['sierpinski', 3, 27], ['tappeto', 2, 64], ['cantor', 2, 16],
  ];
  for (const [id, n, atteso] of attesi) {
    const n2 = await page.evaluate(([i, l]) => { const G = window.FrattaliGeometria; let c = 0; G.percorri(i, l, null, (t) => { if (t !== 'h' && t !== 'q') c++; }); return c; }, [id, n]);
    expect(n2, id).toBe(atteso);
  }
  expect(errori).toEqual([]);
});

test('le curve non ripercorrono mai un segmento; Peano e Hilbert toccano ogni cella una volta', async ({ page }) => {
  await apri(page);
  const esito = await page.evaluate(() => {
    const G = window.FrattaliGeometria;
    const sovrapposti = (d) => {
      const s = new Set(); let c = 0; const N = d.length / 2;
      for (let i = 0; i < N - 1; i++) {
        const a = Math.round(d[2 * i] * 1e9) + ',' + Math.round(d[2 * i + 1] * 1e9);
        const b = Math.round(d[2 * i + 2] * 1e9) + ',' + Math.round(d[2 * i + 3] * 1e9);
        const k = a < b ? a + '|' + b : b + '|' + a;
        if (s.has(k)) c++; else s.add(k);
      }
      return c;
    };
    const distinti = (d) => { const s = new Set(); for (let i = 0; i < d.length / 2; i++) s.add(Math.round(d[2 * i] * 1e9) + ',' + Math.round(d[2 * i + 1] * 1e9)); return s.size; };
    // raccoglie gli estremi dei segmenti in un array piatto, come prima
    const piatto = (id, n) => { const d = []; G.percorri(id, n, null, (t, a, b, c, e) => { if (t === 'L') d.push(a, b, c, e); }); return d; };
    const out = {};
    for (const id of ['koch', 'fiocco', 'peano', 'hilbert', 'drago']) out[id] = sovrapposti(piatto(id, 3));
    out.peanoPunti = [distinti(piatto('peano', 3)), 729]; // 9³ celle, una volta ciascuna
    out.hilbertPunti = [distinti(piatto('hilbert', 4)), 256];
    return out;
  });
  for (const id of ['koch', 'fiocco', 'peano', 'hilbert', 'drago']) expect(esito[id], id).toBe(0);
  expect(esito.peanoPunti[0]).toBe(esito.peanoPunti[1]);
  expect(esito.hilbertPunti[0]).toBe(esito.hilbertPunti[1]);
});

test('il livello automatico sale con lo zoom e si ferma al massimo', async ({ page }) => {
  await apri(page, 'frattale=koch');
  await page.evaluate(() => window.__frattali.centra(0.5, 0.2887, 300));
  const primo = (await page.evaluate(() => window.__frattali.stato())).livello;
  const [sx, sy] = await page.evaluate(() => window.__frattali.punto(0.5, 0.2887));
  for (let k = 0; k < 3; k++) await page.evaluate(([x, y]) => window.__frattali.zoomPunto(x, y, 2.2), [sx, sy]);
  const dopo = (await page.evaluate(() => window.__frattali.stato())).livello;
  expect(dopo).toBeGreaterThan(primo);
  for (let k = 0; k < 30; k++) await page.evaluate(([x, y]) => window.__frattali.zoomPunto(x, y, 2), [sx, sy]);
  // niente tetto di livello: più si entra, più il livello cresce (il limite è quello dei numeri, non dei dati)
  expect((await page.evaluate(() => window.__frattali.stato())).livello).toBeGreaterThan(8);
});

test('ogni frattale ha zoom infinito: il livello automatico supera il massimo della scheda', async ({ page }) => {
  await apri(page);
  for (const id of ['sierpinski', 'tappeto', 'cantor', 'koch', 'fiocco', 'peano', 'hilbert', 'drago']) {
    const r = await page.evaluate((i) => {
      const F = window.FrattaliGeometria, b = F.inquadratura(i);
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
      const t0 = performance.now();
      const n = F.livelloAuto(i, 1e12);
      let c = 0;
      F.percorri(i, n, { x0: cx - 0.5e-12 * 1000, x1: cx + 0.5e-12 * 1000, y0: cy - 0.4e-12 * 1000, y1: cy + 0.4e-12 * 1000, s: 1e12, minPx: 3 }, () => { c++; });
      return { n, c, ms: performance.now() - t0, nmax: F.FRATTALI[i].nmax };
    }, id);
    expect(r.n, id).toBeGreaterThan(r.nmax);
    expect(r.ms, id).toBeLessThan(2000);
  }
});

test('Adatta riporta la vista iniziale; la rotella ingrandisce nel punto del puntatore', async ({ page }) => {
  await apri(page);
  const iniziale = (await page.evaluate(() => window.__frattali.stato())).scala;
  await page.locator('#cl-tela').hover({ position: { x: 200, y: 200 } });
  await page.mouse.wheel(0, -400);
  await expect.poll(async () => (await page.evaluate(() => window.__frattali.stato())).scala).toBeGreaterThan(iniziale);
  await page.keyboard.press('r');
  // Adatta misura la tela com'è adesso: la scala attesa si ricalcola dalle sue dimensioni correnti
  const attesa = await page.evaluate(() => {
    const r = document.getElementById('cl-tela').getBoundingClientRect(), b = window.FrattaliGeometria.inquadratura('sierpinski');
    return Math.min(r.width, r.height) * 0.9 / Math.max(b[2] - b[0], b[3] - b[1]);
  });
  await expect.poll(async () => (await page.evaluate(() => window.__frattali.stato())).scala / attesa).toBeGreaterThan(0.99);
  expect(iniziale).toBeGreaterThan(0);
});

test('palette: predefinita con i colori del sito; grigio uniforme a scelta; Automatico si spegne con il livello a mano', async ({ page }) => {
  await apri(page);
  await expect(page.locator('#cl-palette')).toHaveValue('predefinita');
  expect((await page.evaluate(() => window.__frattali.stato())).pal).toBe('predefinita');
  // primo gradino = ciano della sezione attività (#4CD5F0), senza grigi
  expect((await page.evaluate(() => window.__frattali.colori()))[0]).toBe('rgb(76,213,240)');
  await page.locator('#cl-palette').selectOption('grigio');
  expect((await page.evaluate(() => window.__frattali.stato())).pal).toBe('grigio');
  const uniforme = await page.evaluate(() => { const c = window.__frattali.colori(); return c.every((x) => x === c[0]); });
  expect(uniforme).toBe(true);
  await expect(page.locator('#cl-palette')).not.toContainText('sito');
  await page.locator('#cl-auto').uncheck();
  await expect(page.locator('#cl-livello')).toBeEnabled();
  await page.locator('#cl-livello').fill('2');
  expect((await page.evaluate(() => window.__frattali.stato())).livello).toBe(2);
});

test('il vecchio indirizzo delle figure classiche porta alla pagina unica con il link', async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', JSON.stringify({ necessary: true, analytics: false, functional: false, timestamp: '2026-01-01' })); } catch (e) { /* */ } });
  await page.goto('/content/apps/frattali_classici.html?frattale=peano&livello=2');
  await page.waitForURL(/caos_frattali\.html\?motore=classici&frattale=peano&livello=2/, { timeout: 15000 });
  await expect(page.locator('#motore-classici')).toBeVisible();
  await expect(page.locator('#motore-caos')).toBeHidden();
});

test('il link porta frattale e livello', async ({ page }) => {
  await apri(page, 'frattale=peano&livello=2');
  const s = await page.evaluate(() => window.__frattali.stato());
  expect(s.id).toBe('peano');
  expect(s.livello).toBe(2);
  expect(s.auto).toBe(false);
  await expect(page.locator('#cl-frattale')).toHaveValue('peano');
});

test('l\'immagine si esporta con il nome del frattale', async ({ page }) => {
  await apri(page, 'frattale=tappeto');
  const [scarico] = await Promise.all([page.waitForEvent('download'), page.locator('#cl-png').click()]);
  expect(scarico.suggestedFilename()).toBe('frattale_tappeto.png');
  const buf = require('fs').readFileSync(await scarico.path());
  expect(buf.readUInt32BE(16)).toBeGreaterThan(0);
});

test('le spiegazioni mostrano la dimensione con formula disegnata', async ({ page }) => {
  await apri(page, 'frattale=sierpinski');
  await expect(page.locator('#cl-dimensione .katex')).toHaveCount(1);
  await page.locator('#cl-frattale').selectOption('peano');
  await expect(page.locator('#cl-dimensione')).toContainText('2');
});

test('due motori nella stessa pagina: il selettore mostra l\'uno o l\'altro; la palette predefinita è quella del sito', async ({ page }) => {
  const errori = sorveglia(page);
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', JSON.stringify({ necessary: true, analytics: false, functional: false, timestamp: '2026-01-01' })); } catch (e) { /* */ } });
  await page.goto('/content/apps/caos_frattali.html?test');
  await page.waitForFunction(() => window.__caos && window.__caos.stato, null, { timeout: 30000 });
  await expect(page.locator('#motore-caos')).toBeVisible();
  await expect(page.locator('#motore-classici')).toBeHidden();
  await expect(page.locator('[data-motore="caos"]')).toHaveAttribute('aria-pressed', 'true');
  expect((await page.evaluate(() => window.__caos.stato())).pal).toBe(0);
  await expect(page.locator('#palette option[value="0"]')).toHaveText('Predefinita');
  await page.locator('[data-motore="classici"]').click();
  await expect(page.locator('#motore-classici')).toBeVisible();
  await expect(page.locator('#motore-caos')).toBeHidden();
  await expect(page).toHaveURL(/motore=classici/);
  await expect(page.locator('[data-motore="classici"]')).toHaveAttribute('aria-pressed', 'true');
  expect((await page.evaluate(() => window.__frattali.stato())).scala).toBeGreaterThan(0);
  await page.locator('[data-motore="caos"]').click();
  await expect(page.locator('#motore-caos')).toBeVisible();
  expect(errori).toEqual([]);
});

test('autopilota: vola dentro ogni figura senza perderla, e si ferma al primo tocco', async ({ page }) => {
  test.setTimeout(90000);
  await apri(page, 'seme=3');
  // niente curve dense qui: con il disegno software della prova un volo sulla Hilbert occupa il browser per secondi
  for (const id of ['sierpinski', 'koch']) {
    await page.evaluate((i) => window.__frattali.imposta(i, 3, true), id);
    await page.locator('#cl-pilota').click();
    await expect(page.locator('#cl-pilota')).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(3000);
    const s = await page.evaluate(() => window.__frattali.stato());
    expect(s.zoom, id).toBeGreaterThan(1.5); // in prova il browser è lento: basta che salga
    expect(await page.evaluate(() => window.__frattali.pezziVisibili()), id).toBeGreaterThan(20);
    await page.locator('#cl-tela').dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 600, clientY: 400 });
    await page.locator('#cl-tela').dispatchEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0 });
    await expect(page.locator('#cl-pilota')).toHaveAttribute('aria-pressed', 'false');
  }
  await page.goto('about:blank');
});

test('zoom profondo oltre ×10^20: si scende nella figura e pezzi e buchi coprono ancora la vista', async ({ page }) => {
  test.setTimeout(90000);
  await apri(page);
  for (const id of ['tappeto', 'sierpinski']) {
    const esito = await page.evaluate((i) => {
      const G = window.FrattaliGeometria, F = window.__frattali;
      F.imposta(i, 3, true);
      // si scende come l'autopilota: si sceglie il pezzo pieno più vicino al centro e lo si ingrandisce
      const pezzi = () => {
        const v = F.vista(), h = v.w / 2 / v.s, k = v.h / 2 / v.s, out = [];
        G.percorri(i, G.livelloAuto(i, v.s), { x0: -h, x1: h, y0: -k, y1: k, s: v.s, minPx: 3, ox: v.cx, oxl: v.cxl, oy: v.cy, oyl: v.cyl }, (t, a, b, c, d, e, f) => {
          if (t === 'Q') out.push([a + c / 2, b + c / 2]); else if (t === 'T') out.push([(a + c + e) / 3, (b + d + f) / 3]);
        });
        return { v, out };
      };
      while (F.stato().zoom < 1e21) {
        const { v, out } = pezzi();
        if (!out.length) return { vuoto: F.stato().zoom };
        out.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
        F.zoomPunto(v.w / 2 + out[0][0] * v.s, v.h / 2 - out[0][1] * v.s, 50);
      }
      const v = F.vista(), h = v.w / 2 / v.s, k = v.h / 2 / v.s;
      let area = 0, n = 0;
      const clip = (a, b, l) => Math.max(0, Math.min(a + l, h) - Math.max(a, -h)) * Math.max(0, Math.min(b + l, k) - Math.max(b, -k));
      G.percorri(i, G.livelloAuto(i, v.s), { x0: -h, x1: h, y0: -k, y1: k, s: v.s, minPx: 3, ox: v.cx, oxl: v.cxl, oy: v.cy, oyl: v.cyl }, (t, a, b, c) => {
        if (t === 'Q' || t === 'T') n++;
        if (t === 'Q' || t === 'q') area += clip(a, b, c);
      });
      return { zoom: F.stato().zoom, pezzi: n, copertura: i === 'tappeto' ? area / (4 * h * k) : 1 };
    }, id);
    expect(esito.vuoto, id).toBeUndefined();
    expect(esito.zoom, id).toBeGreaterThan(1e21);
    expect(esito.pezzi, id).toBeGreaterThan(50);
    expect(esito.copertura, id).toBeCloseTo(1, 6);
  }
});
