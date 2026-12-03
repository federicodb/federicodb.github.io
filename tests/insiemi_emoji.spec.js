// @ts-check
// Logic Lab Insiemi & Venn, modalità Emoji: macrotemi, giri casuali coerenti, posa con il tocco (LIM).
const { test, expect } = require('@playwright/test');

const APP = '/content/apps/insiemi004.html';

test.describe('Insiemi: modalità Emoji', () => {
  test('ogni macrotema, con 2 e 3 insiemi, dà giri risolvibili e vari', async ({ page }) => {
    test.setTimeout(120000); // 5 temi × 2 × 6 giri completi
    const errori = [];
    page.on('pageerror', (e) => errori.push(e.message));
    await page.goto(APP);
    await page.click('#data-emoji');
    const temi = await page.$$eval('#presets-emoji [data-tema]:not(:disabled)', (bs) => bs.map((b) => b.dataset.tema));
    expect(temi.length).toBeGreaterThanOrEqual(4);
    for (const tema of temi) {
      for (const n of [2, 3]) {
        await page.click(n === 2 ? '#mode-2sets' : '#mode-3sets');
        await page.click(`[data-tema="${tema}"]`);
        const combinazioni = new Set();
        for (let i = 0; i < 6; i++) {
          await page.click('#emoji-new');
          // all'inizio tutte fuori dai cerchi
          await expect(page.locator('#emoji-cards small', { hasNotText: 'fuori dai cerchi' })).toHaveCount(0);
          await page.click('#emoji-solve');
          await page.click('#emoji-check');
          await expect(page.locator('#emoji-msg')).toHaveText(/^Tutte le \d+ emoji/);
          await expect(page.locator('#emoji-defs .emoji-def')).toHaveCount(n);
          combinazioni.add(await page.locator('#emoji-defs').innerText());
          // zone popolate: con 2 insiemi tutte e 4, con 3 almeno 6 su 8
          const zone = await page.$$eval('#emoji-cards small', (s) => new Set(s.map((x) => x.textContent)).size);
          expect(zone).toBeGreaterThanOrEqual(n === 2 ? 4 : 6);
        }
        expect(combinazioni.size).toBeGreaterThan(1);
      }
    }
    expect(errori).toEqual([]);
  });

  test('Casuale negli Insiemi: ogni insieme è esattamente {x ∈ U : proprietà}', async ({ page }) => {
    const P = {
      'pari': (n) => n % 2 === 0, 'dispari': (n) => n % 2 === 1, 'multipli di 3': (n) => n % 3 === 0,
      'multipli di 4': (n) => n % 4 === 0, 'multipli di 5': (n) => n % 5 === 0, 'primi': (n) => [2, 3, 5, 7, 11, 13].includes(n),
      'quadrati perfetti': (n) => [1, 4, 9].includes(n), 'divisori di 12': (n) => 12 % n === 0,
      'minori di 7': (n) => n < 7, 'maggiori di 8': (n) => n > 8,
    };
    await page.goto(APP);
    for (const n of [2, 3]) {
      await page.click(n === 2 ? '#mode-2sets' : '#mode-3sets');
      for (let i = 0; i < 8; i++) {
        await page.click('#randomize-btn');
        const testo = await page.textContent('#sets-problema');
        const N = Number(testo.match(/…, (\d+)\}/)[1]);
        const defs = [...testo.matchAll(/([ABC]) = numeri ([a-z0-9 ]+?)(?= ·|\.)/g)];
        expect(defs).toHaveLength(n);
        for (const [, s, l] of defs) {
          const atteso = Array.from({ length: N }, (_, k) => k + 1).filter(P[l]).join(', ');
          await expect(page.locator('#set' + s)).toHaveValue(atteso);
        }
      }
    }
  });

  test('si tocca un\'emoji nell\'elenco e poi la zona: Controlla segnala giuste e sbagliate', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(APP);
    await page.click('#data-emoji');
    await page.click('#mode-2sets');
    const carta = page.locator('.emoji-card').first();
    await carta.click();
    await expect(carta).toHaveAttribute('aria-pressed', 'true');
    const tela = await page.locator('#venn-canvas').boundingBox();
    if (!tela) throw new Error('tela assente');
    await page.mouse.click(tela.x + tela.width * 0.5, tela.y + tela.height * 0.5); // zona comune A ∩ B
    await expect(carta.locator('small')).toHaveText('A ∩ B');
    await expect(carta).toHaveAttribute('aria-pressed', 'false');
    await page.click('#emoji-check');
    await expect(page.locator('#emoji-msg')).toHaveText(/al posto giusto/);
    await expect(page.locator('.emoji-card.giusta, .emoji-card.sbagliata')).toHaveCount(await page.locator('.emoji-card').count());
  });
});
