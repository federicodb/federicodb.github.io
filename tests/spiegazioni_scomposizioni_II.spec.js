// @ts-check
// Spiegazioni animate di Arcade Challenge: Scomposizioni II (Ruffini, MCD e mcm, frazioni algebriche).
// Gli esempi vengono da polygen.js: si provano ogni scena dal suo indirizzo, «Nuovo esempio» con più semi
// (formule disegnate, nessun pezzo fuori dal palco 1280×720), Esc nella finestra del gioco, il pulsante «Spiegami».
const { test, expect } = require('@playwright/test');
const { expectFormuleDisegnate } = require('./helpers/formule');

const DIR = '/content/apps/';
const PAGINE = {
  ruffini: ['intro', 'perche', 'candidati', 'prove', 'tabella', 'catena', 'end'],
  mcd_mcm: ['intro', 'interi', 'polinomi', 'opposti', 'coefficienti', 'completo', 'end'],
  frazioni: ['intro', 'fattori', 'ce', 'semplifica', 'denominatore', 'end'],
};
const file = (k) => `arcade_challenge_scomposizioni_II_${k}_spiegazione.html`;

/** pezzi visibili della scena che escono dal palco (coordinate logiche) */
const fuori = (page) => page.evaluate(async () => {
  const S = window.__spiegazione, out = [];
  for (const sc of S.SC) {
    S.t = sc.b - 0.5;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const T = document.getElementById('tela').getBoundingClientRect(), k = T.width / 1280;
    for (const el of document.querySelectorAll(`.strato[data-scena="${sc.id}"] .pz`)) {
      if (+el.style.opacity < 0.5) continue;
      const q = el.getBoundingClientRect();
      if ((q.left - T.left) / k < 0 || (q.right - T.left) / k > 1280 || (q.top - T.top) / k < 0 || (q.bottom - T.top) / k > 720) out.push(`${sc.id}: ${el.textContent.slice(0, 30)}`);
    }
  }
  return out;
});

test.describe('Spiegazioni di Scomposizioni II', () => {
  for (const [k, scene] of Object.entries(PAGINE)) {
    test(`${k}: scene, nuovo esempio, formule, palco`, async ({ page }) => {
      test.setTimeout(90000);
      const errori = [];
      page.on('pageerror', (e) => errori.push(e.message));
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(DIR + file(k) + '?test');
      await page.waitForFunction(() => window.__spiegazione);
      expect(await page.evaluate(() => window.__spiegazione.SC.map((s) => s.id))).toEqual(scene);
      await expectFormuleDisegnate(page);
      expect(await fuori(page)).toEqual([]);
      // «Nuovo esempio»: cambia l'esempio, il tempo resta dov'è
      const prima = await page.evaluate(() => [window.__spiegazione.seme, document.getElementById('tx').textContent]);
      await page.click('#nuovo');
      const dopo = await page.evaluate(() => [window.__spiegazione.seme, document.getElementById('tx').textContent]);
      expect(dopo[0]).not.toBe(prima[0]);
      expect(dopo[1]).not.toBe(prima[1]);
      for (const s of [3, 41, 997]) {
        await page.evaluate((s) => window.__spiegazione.nuovo(s), s);
        await expectFormuleDisegnate(page);
        expect(await fuori(page), `seme ${s}`).toEqual([]);
      }
      // ogni scena dal suo indirizzo, come la apre il gioco
      for (const id of scene) {
        await page.goto(DIR + file(k) + `?embed=1&test&scena=${id}#${id}`);
        await page.waitForFunction(() => window.__spiegazione);
        await expect(page.locator('.chap[aria-current="true"]')).toHaveText(await page.evaluate((id) => window.__spiegazione.SC.find((s) => s.id === id).label, id));
      }
      expect(errori).toEqual([]);
    });
  }

  test('il gioco apre la spiegazione del livello; Esc la chiude', async ({ page }) => {
    await page.goto(DIR + 'arcade_challenge_scomposizioni_II.html?test');
    await page.waitForFunction(() => window.__sc2 && document.documentElement.dataset.pronto);
    await page.click('[data-modo="percorso"]');
    const attesi = { 1: file('ruffini'), 2: file('ruffini') + '#catena', 3: file('mcd_mcm'), 5: file('frazioni') };
    for (const [lv, src] of Object.entries(attesi)) {
      await page.locator(`[data-explain="${lv}"]`).click();
      await expect(page.locator('#explain')).toBeVisible();
      expect(await page.locator('#explainFrame').getAttribute('src')).toBe(src.replace(/(#.*)?$/, (h) => '?embed=1' + h));
      const fr = page.frameLocator('#explainFrame');
      await expect(fr.locator('.strato:visible .katex').first()).toBeVisible();
      await fr.locator('body').press('Escape');
      await expect(page.locator('#explain')).toBeHidden();
    }
    await expect(page.locator('[data-explain="6"]')).toHaveCount(0);
  });
});
