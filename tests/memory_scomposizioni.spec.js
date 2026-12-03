// @ts-check
// Memory delle scomposizioni (cards_polinomi_memory004.html, motore del Polinomio Ignoto + kit delle app).
const { test, expect } = require('@playwright/test');
const { expectFormuleDisegnate } = require('./helpers/formule');

const APP = '/content/apps/cards_polinomi_memory004.html';

async function apri(page, liv, seme = 777) {
  await page.goto(`${APP}?test&seme=${seme}&livello=${liv}`);
  await page.waitForFunction(() => window.__memory);
}

/** Gioca a memoria perfetta: per ogni gruppo gira le sue carte. */
async function giocaTutto(page) {
  const gruppi = await page.evaluate(() => {
    const S = window.__memory.S;
    return S.gruppi.map((_, g) => S.carte.filter((c) => c.g === g).map((c) => c.id));
  });
  for (const ids of gruppi) for (const id of ids) await page.locator(`.carta[data-id="${id}"]`).click();
}

test.describe('Memory delle scomposizioni', () => {
  test('mazzi: 200 semi per livello, abbinamenti unici, scomposizioni vere e complete', async ({ page }) => {
    await apri(page, 1);
    const errori = await page.evaluate(() => {
      const out = [];
      for (let liv = 0; liv < window.__memory.LIVELLI.length; liv++) for (let s = 1; s <= 200; s++) {
        const e = window.__memory.valida(s * 104729, liv);
        if (e.length) out.push(`${liv}/${s}: ${e.join('; ')}`);
      }
      return out;
    });
    expect(errori).toEqual([]);
  });

  for (const liv of [0, 1, 2, 3, 4]) {
    test(`livello ${liv}: partita completa, stelle piene, formule disegnate`, async ({ page }) => {
      const errori = [];
      page.on('pageerror', (e) => errori.push(e.message));
      await apri(page, liv);
      await expectFormuleDisegnate(page, 'tavolo');
      await giocaTutto(page);
      await expect(page.locator('#dlg-fine')).toBeVisible();
      await expect(page.locator('.carta.presa')).toHaveCount(await page.locator('.carta').count());
      await expect(page.locator('#stelle svg.on')).toHaveCount(3);
      const S = await page.evaluate(() => ({ mosse: window.__memory.S.mosse, gruppi: window.__memory.S.gruppi.length, punti: window.__memory.S.punti }));
      expect(S.mosse).toBe(S.gruppi);
      expect(S.punti).toBeGreaterThan(100 * S.gruppi);
      expect(errori).toEqual([]);
    });
  }

  test('errore polinomio + scomposizione sbagliata: il gioco sviluppa i fattori', async ({ page }) => {
    await apri(page, 1);
    const [a, b] = await page.evaluate(() => {
      const S = window.__memory.S;
      const p = S.carte.find((c) => c.faccia === 'poli' && S.gruppi[c.g].s);
      const f = S.carte.find((c) => c.faccia === 'fatt' && c.g !== p.g && S.gruppi[c.g].s);
      return [p.id, f.id];
    });
    await page.locator(`.carta[data-id="${a}"]`).click();
    await page.locator(`.carta[data-id="${b}"]`).click();
    await expect(page.locator('#commento.no')).toContainText('Sviluppa');
    await expectFormuleDisegnate(page, 'avviso');
    await expect(page.locator('.carta.su')).toHaveCount(0);
    expect(await page.evaluate(() => window.__memory.S.combo)).toBe(0);
  });

  test('classifica: senza nome non salva e lo dice; con il nome scrive fm_lb come prima', async ({ page }) => {
    await page.addInitScript(() => { localStorage.removeItem('fm_lb'); localStorage.removeItem('fm_nick'); });
    await apri(page, 0);
    await giocaTutto(page);
    await page.click('#salva');
    await expect(page.locator('#salva-msg')).toContainText('Scrivi un nome');
    expect(await page.evaluate(() => localStorage.getItem('fm_lb'))).toBeNull();
    await page.fill('#nome', 'Ada');
    await page.click('#salva');
    const lb = await page.evaluate(() => JSON.parse(localStorage.getItem('fm_lb')));
    expect(lb).toHaveLength(1);
    expect(Object.keys(lb[0]).sort()).toEqual(['avatar', 'date', 'lvl', 'minMoves', 'moves', 'name', 'score']);
    await page.click('#al-menu');
    await expect(page.locator('#classifica')).toContainText('Ada');
  });

  test('raddoppio: carte scoperte per memorizzare, poi coperte; se finisce il tempo i punti restano', async ({ page }) => {
    await apri(page, 0);
    await giocaTutto(page);
    const prima = await page.evaluate(() => window.__memory.S.punti);
    await page.evaluate(() => { window.__memory.S.tempi = { memo: 1, gioco: 1 }; });
    await page.click('#raddoppio');
    await expect(page.locator('#cronometro')).toBeVisible();
    await expect(page.locator('.carta.su')).toHaveCount(6);
    await expect(page.locator('.carta.su')).toHaveCount(0, { timeout: 4000 });
    await expect(page.locator('#dlg-fine')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#fine-titolo')).toContainText('i punti fatti restano');
    expect(await page.evaluate(() => window.__memory.S.punti)).toBe(prima);
  });

  test('menu: tema chiaro dalla chiave orfini_theme e Gioca senza nome', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('orfini_theme', 'light'));
    await page.goto(APP);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(244, 245, 247)');
    await expectFormuleDisegnate(page, 'menu');
    await page.click('#gioca');
    await expect(page.locator('#partita')).toBeVisible();
    await page.click('[data-ok-tema]');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(0, 0, 0)');
  });
});
