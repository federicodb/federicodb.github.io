// @ts-check
// Frattali classici (content/apps/frattali_classici.html): geometria di ogni frattale (conteggi, nessun segmento
// ripercorso, Peano e Hilbert che riempiono la griglia), livello automatico con lo zoom, navigazione, palette,
// esportazione PNG e parametri del link. Gancio ?test → window.__frattali; la geometria è in frattali_classici_js/.
const { test, expect } = require('@playwright/test');

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

const URL = '/content/apps/frattali_classici.html';

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text()); });
  return errori;
}

async function apri(page, query = '') {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', JSON.stringify({ necessary: true, analytics: false, functional: false, timestamp: '2026-01-01' })); } catch (e) { /* */ } });
  await page.goto(URL + '?test' + (query ? '&' + query : ''));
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
    const n2 = await page.evaluate(([i, l]) => { const G = window.FrattaliGeometria; return G.conteggio(G.genera(i, l)); }, [id, n]);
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
    const out = {};
    for (const id of ['koch', 'fiocco', 'peano', 'hilbert', 'drago']) out[id] = sovrapposti(G.genera(id, 3).dati);
    out.peanoPunti = [distinti(G.genera('peano', 3).dati), 729]; // 9³ celle, una volta ciascuna
    out.hilbertPunti = [distinti(G.genera('hilbert', 4).dati), 256];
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
  expect((await page.evaluate(() => window.__frattali.stato())).livello).toBe(8);
});

test('Adatta riporta la vista iniziale; la rotella ingrandisce nel punto del puntatore', async ({ page }) => {
  await apri(page);
  const iniziale = (await page.evaluate(() => window.__frattali.stato())).scala;
  await page.locator('#tela').hover({ position: { x: 200, y: 200 } });
  await page.mouse.wheel(0, -400);
  await expect.poll(async () => (await page.evaluate(() => window.__frattali.stato())).scala).toBeGreaterThan(iniziale);
  await page.keyboard.press('r');
  await expect.poll(async () => Math.round((await page.evaluate(() => window.__frattali.stato())).scala)).toBe(Math.round(iniziale));
});

test('palette: grigi di default, colori del sito a scelta; Automatico si spegne con il livello a mano', async ({ page }) => {
  await apri(page);
  await expect(page.locator('#palette')).toHaveValue('grigi');
  expect((await page.evaluate(() => window.__frattali.stato())).pal).toBe('grigi');
  await page.locator('#palette').selectOption('sito');
  expect((await page.evaluate(() => window.__frattali.stato())).pal).toBe('sito');
  await page.locator('#auto').uncheck();
  await expect(page.locator('#livello')).toBeEnabled();
  await page.locator('#livello').fill('2');
  expect((await page.evaluate(() => window.__frattali.stato())).livello).toBe(2);
});

test('il link porta frattale e livello', async ({ page }) => {
  await apri(page, 'frattale=peano&livello=2');
  const s = await page.evaluate(() => window.__frattali.stato());
  expect(s.id).toBe('peano');
  expect(s.livello).toBe(2);
  expect(s.auto).toBe(false);
  await expect(page.locator('#frattale')).toHaveValue('peano');
});

test('l\'immagine si esporta con il nome del frattale', async ({ page }) => {
  await apri(page, 'frattale=tappeto');
  const [scarico] = await Promise.all([page.waitForEvent('download'), page.locator('#png').click()]);
  expect(scarico.suggestedFilename()).toBe('frattale_tappeto.png');
  const buf = require('fs').readFileSync(await scarico.path());
  expect(buf.readUInt32BE(16)).toBeGreaterThan(0);
});

test('le spiegazioni mostrano la dimensione con formula disegnata', async ({ page }) => {
  await apri(page, 'frattale=sierpinski');
  await expect(page.locator('#dimensione .katex')).toHaveCount(1);
  await page.locator('#frattale').selectOption('peano');
  await expect(page.locator('#dimensione')).toContainText('2');
});
