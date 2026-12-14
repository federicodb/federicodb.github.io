// @ts-check
// Caos: navigazione nei frattali (content/apps/caos_frattali.html): link della vista che riporta la stessa zona,
// comandi sulla tela, seme dell'autopilota, «Riduci effetti», mini-mappa con scelta di c, immagine a risoluzione
// scelta, suggerimento del primo ingresso. Gancio ?test → window.__caos.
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
  await page.goto(URL + '?test' + (query ? '&' + query : ''));
  await page.waitForFunction(() => window.__caos, null, { timeout: 30000 });
}

test('il link della vista riporta la stessa zona, anche molto ingrandita', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page, 'formula=0&centro=-0.743643887037151,0.131825904205330&scala=0.0002&pal=1');
  const prima = await page.evaluate(() => window.__caos.stato());
  expect(prima.centro).toEqual(['-0.7436439', '0.1318259']);
  const link = await page.evaluate(() => window.__caos.codificaVista());
  await apri(page, link.split('?')[1]);
  const dopo = await page.evaluate(() => window.__caos.stato());
  expect(dopo.scala).toBe(prima.scala);
  expect(dopo.centro).toEqual(prima.centro);
  expect(dopo.pal).toBe(1);
  expect(errori).toEqual([]);
});

test('il link di una Julia ripristina c e il modo Julia', async ({ page }) => {
  await apri(page, 'formula=0&modo=julia&c=-0.123,0.745&scala=1.6');
  const s = await page.evaluate(() => window.__caos.stato());
  expect(s.julia).toBe(true);
  expect(s.scala).toBe(1.6);
  await expect(page.locator('#modoJ')).toHaveAttribute('aria-pressed', 'true');
});

test('con ?seme= l\'autopilota sceglie sempre lo stesso punto', async ({ page }) => {
  await apri(page, 'seme=7');
  const a = await page.evaluate(() => window.__caos.bersaglio());
  await apri(page, 'seme=7');
  const b = await page.evaluate(() => window.__caos.bersaglio());
  expect(a).not.toBeNull();
  expect(b).toEqual(a);
});

test('con «Riduci effetti» l\'autopilota non parte', async ({ page }) => {
  await apri(page);
  await page.evaluate(() => document.documentElement.setAttribute('data-effetti', 'ridotti'));
  await page.locator('#auto').click();
  expect(await page.evaluate(() => window.__caos.stato().auto)).toBe(false);
  await expect(page.locator('.ok-avviso')).toContainText('Riduci effetti');
});

test('comandi sulla tela: autopilota, zoom da tenere premuto, ricomincia; niente viste già pronte', async ({ page }) => {
  await apri(page);
  await expect(page.locator('#luoghi')).toHaveCount(0);
  const prima = (await page.evaluate(() => window.__caos.stato())).scala;
  await page.locator('#piu').dispatchEvent('pointerdown');
  await page.waitForTimeout(600);
  await page.locator('#piu').dispatchEvent('pointerup');
  expect((await page.evaluate(() => window.__caos.stato())).scala).toBeLessThan(prima * 0.8);
  await page.locator('#ricomincia').click();
  expect((await page.evaluate(() => window.__caos.stato())).scala).toBeCloseTo(prima, 6);
  await page.goto('about:blank'); // con il disegno software della prova lo zoom continuo occupa il browser per un po'
});

test('la mini-mappa compare solo nelle formule di Mandelbrot e un clic sceglie c', async ({ page }) => {
  await apri(page);
  await expect(page.locator('#mappa')).toBeVisible();
  await page.locator('#formula').selectOption('3');
  await expect(page.locator('#mappa')).toBeHidden();
  await page.locator('#formula').selectOption('0');
  await expect(page.locator('#mappa')).toBeVisible();
  const box = await page.locator('#mappa').boundingBox();
  await page.locator('#mappa').click({ position: { x: box.width * 0.3, y: box.height * 0.5 } });
  const s = await page.evaluate(() => window.__caos.stato());
  expect(s.julia).toBe(true);
  expect(s.centro).toEqual(['0.000000', '0.000000']);
});

test('l\'immagine si esporta alla risoluzione scelta', async ({ page }) => {
  await apri(page);
  await page.locator('#risol').selectOption('1920x1080');
  const [scarico] = await Promise.all([page.waitForEvent('download'), page.locator('#png').click()]);
  const file = await scarico.path();
  const buf = require('fs').readFileSync(file);
  expect(buf.readUInt32BE(16)).toBe(1920);
  expect(buf.readUInt32BE(20)).toBe(1080);
});

test('il suggerimento sparisce al primo gesto', async ({ page }) => {
  await apri(page);
  expect(await page.evaluate(() => window.__caos.suggerimentoVisibile())).toBe(true);
  await page.locator('#tela').click({ position: { x: 100, y: 100 } });
  expect(await page.evaluate(() => window.__caos.suggerimentoVisibile())).toBe(false);
});

test('le iterazioni automatiche mostrano il valore calcolato', async ({ page }) => {
  await apri(page);
  await expect(page.locator('#itVal')).toContainText('automatiche');
});

test('il centro è su una riga a parte e si copia con un clic', async ({ page }) => {
  await apri(page, 'formula=0&centro=-0.6,0.25&scala=1.25');
  await expect(page.locator('#infoCentro')).toContainText('centro −0.6');
  await expect(page.locator('#infoCentro')).toHaveAttribute('data-copia', '-0.600000 + 0.250000i');
  await page.locator('#infoCentro').click();
  await expect(page.locator('.ok-avviso')).toContainText('0.250000i');
});

test('in Julia la riga mostra c, copiabile', async ({ page }) => {
  await apri(page, 'formula=0&modo=julia&c=-0.123,0.745&scala=1.6');
  await expect(page.locator('#infoCentro')).toContainText('c = -0.123000');
  await expect(page.locator('#infoCentro')).toHaveAttribute('data-copia', '-0.123000 + 0.745000i');
});

test.describe('su schermi ad alta densità', () => {
  test.use({ deviceScaleFactor: 2 });
  test('mentre la vista si muove disegna a risoluzione 1, poi torna piena', async ({ page }) => {
    await apri(page);
    const r = await page.evaluate(() => { const b = document.getElementById('tela').getBoundingClientRect(); return b.width; });
    const piena = await page.evaluate(() => { window.__caos.fermaMovimento(); window.__caos.dimensiona(); return window.__caos.larghezzaTela(); });
    expect(piena).toBe(Math.round(r * 2));
    await page.evaluate(() => window.__caos.segnaMovimento());
    await page.evaluate(() => window.__caos.dimensiona());
    expect(await page.evaluate(() => window.__caos.larghezzaTela())).toBe(Math.round(r));
    await page.evaluate(() => window.__caos.fermaMovimento());
    await page.evaluate(() => window.__caos.dimensiona());
    expect(await page.evaluate(() => window.__caos.larghezzaTela())).toBe(piena);
  });
});
