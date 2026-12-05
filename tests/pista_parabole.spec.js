// @ts-check
// Pista di Parabole 3D (content/apps/pista_parabole.html, dicembre 2026): livelli sempre risolvibili e mai vinti
// in partenza, formule disegnate, pulsanti «Spiegami» collegati alla scena del capitolo, impaginazione sul telefono.
// Il motore fisico e il generatore dei livelli sono puri: window.PistaMotore.
const { test, expect } = require('@playwright/test');

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

const URL = '/content/apps/pista_parabole.html';
const SPIEGA = '/content/apps/pista_parabole_spiegazione.html';

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text()); });
  return errori;
}

async function apri(page, query = '') {
  await page.goto(URL + query);
  await expect(page.locator('#titolo-liv')).toContainText('Livello 1');
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', 'rejected'); } catch (e) { /* */ } });
});

test('ogni livello di 6 set: la soluzione di riferimento prende tutte le stelle, la pista iniziale no', async ({ page }) => {
  test.setTimeout(120000);
  const errori = sorveglia(page);
  await apri(page);
  const ko = await page.evaluate(() => {
    const M = window.PistaMotore, out = [];
    for (let set = 1; set <= 6; set++) {
      const livelli = M.generaSet(set);
      if (livelli.length !== 12) out.push(`set ${set}: ${livelli.length} livelli`);
      livelli.forEach((l) => {
        const copia = (ps) => ps.map((p) => Object.assign({}, p));
        if (!M.simulaTutto(l, copia(l.soluzioneRif)).vinta) out.push(`set ${set} livello ${l.id}: soluzione non vince`);
        if (M.simulaTutto(l, copia(l.iniziali)).vinta) out.push(`set ${set} livello ${l.id}: vinto in partenza`);
        if (l.soluzioneRif.length > l.par) out.push(`set ${set} livello ${l.id}: soluzione oltre il par`);
      });
    }
    return out;
  });
  expect(ko).toEqual([]);
  expect(errori).toEqual([]);
});

test('formule disegnate con KaTeX, niente LaTeX in chiaro', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page);
  await expect(page.locator('.curva-tex .katex').first()).toBeVisible();
  expect(await page.locator('.katex-error').count()).toBe(0);
  const testo = await page.locator('main').innerText();
  expect(testo).not.toMatch(/\$|\\frac|\\le|\\quad/);
  expect(errori).toEqual([]);
});

test('Spiegami: testata = spiegazione intera, pannello = scena del capitolo del livello', async ({ page }) => {
  test.setTimeout(60000);
  const errori = sorveglia(page);
  await apri(page);
  const frame = page.locator('#explainFrame');

  await page.locator('.ok-testata [data-explain]').click();
  await expect(page.locator('#explain')).toBeVisible();
  await expect(frame).toHaveAttribute('src', 'pista_parabole_spiegazione.html?embed=1');
  await page.locator('#explainClose').click();
  await expect(page.locator('#explain')).toBeHidden();

  const attese = { 1: 'vertice', 3: 'apertura', 5: 'classica', 6: 'radici', 7: 'dominio', 12: 'piste' };
  for (const [liv, scena] of Object.entries(attese)) {
    await page.locator('#mappa-livelli .gemma').nth(Number(liv) - 1).click();
    await page.locator('#btn-spiega-livello').click();
    await expect(frame).toHaveAttribute('src', `pista_parabole_spiegazione.html?embed=1#${scena}`);
    await page.keyboard.press('Escape');
    await expect(page.locator('#explain')).toBeHidden();
  }
  expect(errori).toEqual([]);
});

test('spiegazione: ogni scena è raggiungibile con #id e le stelle disegnate vengono prese', async ({ page }) => {
  const errori = sorveglia(page);
  await page.goto(SPIEGA + '?test');
  await page.waitForFunction(() => window.__spiegazione);
  const r = await page.evaluate(() => {
    const { SC, stelle } = window.__spiegazione;
    return {
      ids: SC.map((s) => s.id), durata: SC.at(-1).b,
      contigue: SC.every((s, i) => i === 0 || s.a === SC[i - 1].b),
      prese: Object.values(stelle).flat().every((s) => s[2] < 10),
    };
  });
  expect(r.ids).toEqual(['intro', 'vertice', 'apertura', 'classica', 'radici', 'dominio', 'piste', 'moto', 'end']);
  expect(r.durata).toBeGreaterThanOrEqual(45);
  expect(r.durata).toBeLessThanOrEqual(80);
  expect(r.contigue).toBe(true);
  expect(r.prese).toBe(true);
  for (const id of ['vertice', 'dominio', 'piste']) {
    await page.goto(`${SPIEGA}?embed=1#${id}`);
    await expect(page.locator('.chap[aria-current="true"]')).toHaveCount(1);
  }
  expect(errori).toEqual([]);
});

test('telefono: la pista sta sopra i comandi senza coprirli e resta ferma scorrendo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = sorveglia(page);
  await apri(page);
  const m = await page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    return { testata: r('.ok-testata').bottom, scenaTop: r('.scena').top, scenaBottom: r('.scena').bottom, comandi: r('.comandi').top };
  });
  expect(m.scenaTop - m.testata).toBeLessThan(30);       // nessun vuoto tra testata e pista
  expect(m.comandi).toBeGreaterThanOrEqual(m.scenaBottom); // la pista non copre la mappa dei livelli
  await page.evaluate(() => window.scrollTo(0, 900));
  const dopo = await page.evaluate(() => document.querySelector('.scena').getBoundingClientRect().top);
  expect(dopo).toBeGreaterThanOrEqual(0);                 // sticky sotto la testata
  expect(dopo).toBeLessThan(160);
  expect(errori).toEqual([]);
});
