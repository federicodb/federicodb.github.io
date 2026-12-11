// @ts-check
// Ogni spiegazione animata («Spiegami») segue la chiave orfini_theme: scura (nero AMOLED o il look della serie) o chiara.
// Si misura il colore vero dei pixel: fondo della pagina e fondo della tela dell'animazione.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const SPIEGAZIONI = fs.readdirSync(path.join(__dirname, '..', 'content', 'apps')).filter((f) => f.endsWith('_spiegazione.html'));

// luminanza (0-255) dei pixel veri nel punto (x, y): la schermata si decodifica nel browser stesso
const luce = async (page, x, y) => {
  const png = (await page.screenshot({ clip: { x, y, width: 4, height: 4 } })).toString('base64');
  return page.evaluate(async (b64) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(1, 1, 1, 1).data;
    return 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2];
  }, png);
};

test.describe('Spiegazioni: tema scuro e chiaro', () => {
  test('ci sono spiegazioni', () => { expect(SPIEGAZIONI.length).toBeGreaterThanOrEqual(10); });
  for (const f of SPIEGAZIONI) {
    test(f, async ({ page }) => {
      const errori = [];
      page.on('pageerror', (e) => errori.push(e.message));
      await page.setViewportSize({ width: 1100, height: 760 });
      await page.addInitScript(() => { if (!sessionStorage.getItem('gia')) { localStorage.setItem('orfini_theme', 'dark'); sessionStorage.setItem('gia', '1'); } });
      await page.goto('/content/apps/' + encodeURIComponent(f));
      await page.waitForTimeout(500);
      const scuro = await luce(page, 2, 2);
      expect(scuro, 'fondo scuro').toBeLessThan(40);
      // si sceglie il tema chiaro e si riapre la pagina
      await page.evaluate(() => localStorage.setItem('orfini_theme', 'light'));
      await page.reload();
      await page.waitForTimeout(500);
      const chiaro = await luce(page, 2, 2);
      expect(chiaro, 'fondo chiaro').toBeGreaterThan(200);
      const tela = page.locator('canvas, .palco').first();   // tela del disegno: canvas o palco di pezzi HTML (spiega_kit)
      const r = await tela.boundingBox();
      if (r) {
        const t = await luce(page, r.x + 12, r.y + 12);
        expect(t, 'tela chiara').toBeGreaterThan(170);
      }
      expect(errori).toEqual([]);
    });
  }
});

// Al tocco il browser del telefono non deve far lampeggiare la pagina (sicurezza per chi soffre di epilessia fotosensibile):
// spiegazioni e giochi della serie Arcade dichiarano -webkit-tap-highlight-color trasparente, che i pulsanti ereditano.
test('al tocco niente lampo del browser: spiegazioni e serie Arcade', async ({ page }) => {
  const ARCADE = fs.readdirSync(path.join(__dirname, '..', 'content', 'apps')).filter((f) => /^(MCD_mcm_1el_001|arcade_challenge_[^.]*(?<!_spiegazione))\.html$/.test(f));
  expect(ARCADE.length).toBeGreaterThanOrEqual(4);
  const senza = [];
  for (const f of [...SPIEGAZIONI, ...ARCADE]) {
    await page.goto('/content/apps/' + encodeURIComponent(f), { waitUntil: 'domcontentloaded' });
    const c = await page.evaluate(() => { const b = document.querySelector('button') || document.body;
      return getComputedStyle(b).getPropertyValue('-webkit-tap-highlight-color'); });
    if (c !== 'rgba(0, 0, 0, 0)') senza.push(`${f}: ${c}`);
  }
  expect(senza).toEqual([]);
});
