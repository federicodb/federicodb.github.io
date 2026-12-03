// @ts-check
// Il Polinomio Ignoto: motore (tabelloni validi e distinguibili) e partita completa con le mani dello studente.
const { test, expect } = require('@playwright/test');
const { expectFormuleDisegnate } = require('./helpers/formule');

const APP = '/content/apps/polinomio_ignoto.html';

test.describe('Il Polinomio Ignoto', () => {
  test('motore: 300 tabelloni per livello, scomposizioni vere e complete, sospetti distinguibili', async ({ page }) => {
    await page.goto(APP + '?test');
    const errori = await page.evaluate(async () => {
      const C = await import('/content/apps/polinomio_ignoto_js/casi.js');
      const out = [];
      for (let liv = 0; liv < 3; liv++) for (let seme = 1; seme <= 300; seme++) {
        const e = C.valida(seme * 7919, liv);
        if (e.length) out.push(`${liv}/${seme}: ${e.join('; ')}`);
      }
      return out;
    });
    expect(errori).toEqual([]);
  });

  for (const liv of [0, 1, 2]) {
    test(`partita completa al livello ${liv}: domande, scagionati, accusa, confessione`, async ({ page }) => {
      const errori = [];
      page.on('pageerror', (e) => errori.push(e.message));
      await page.addInitScript(() => localStorage.removeItem('orfini_polinomio_ignoto_v1'));
      await page.goto(`${APP}?test&seme=${4242 + liv}&livello=${liv}`);
      await page.waitForFunction(() => window.__ignoto);
      await expectFormuleDisegnate(page, 'tabellone');

      // una carta senza domande non si scagiona
      await page.locator('.carta').first().click();
      await expect(page.locator('.carta.giu')).toHaveCount(0);

      for (let giro = 0; giro < 40; giro++) {
        const passo = await page.evaluate(() => {
          const G = window.__ignoto;
          const vivi = G.S.T.carte.filter(G.consistente);
          if (vivi.length === 1) return null;
          // domanda che divide meglio i sospetti ancora possibili
          let meglio = null, punti = -1;
          for (const d of G.S.T.domande) {
            if (G.S.risposte.some((r) => r.d === d)) continue;
            const si = vivi.filter((c) => d.f(c)).length;
            const p = Math.min(si, vivi.length - si);
            if (p > punti) { punti = p; meglio = d.id; }
          }
          return meglio;
        });
        if (passo === null) break;
        await page.locator(`[data-domanda="${passo}"]`).click();
        await expect(page.locator(`[data-domanda="${passo}"]`)).toHaveAttribute('data-risposta', /si|no/);
        // tocca tutti i sospetti in piedi: quelli compatibili rimbalzano, gli altri cadono
        const ids = await page.evaluate(() => window.__ignoto.S.T.carte.filter((c) => !window.__ignoto.S.giu.has(c.id)).map((c) => c.id));
        for (const id of ids) await page.locator(`.carta[data-id="${id}"]`).click();
        const ok = await page.evaluate(() => {
          const G = window.__ignoto;
          return G.S.T.carte.every((c) => G.S.giu.has(c.id) === !G.consistente(c));
        });
        expect(ok).toBe(true);
      }
      await expect(page.locator('.carta:not(.giu)')).toHaveCount(1);
      await expectFormuleDisegnate(page, 'verbale e messaggi');

      await page.click('#accusa');
      await page.locator('.carta:not(.giu)').click();
      await expect(page.locator('#dlg-confessione')).toBeVisible();
      await expect(page.locator('.opzione[data-tipo="giusta"]')).toHaveCount(1);
      const sbagliata = page.locator('.opzione:not([data-tipo="giusta"])').first();
      await sbagliata.click();
      await expect(page.locator('#conf-esito')).toContainText('Riprova');
      await expectFormuleDisegnate(page, 'confessione');
      await page.locator('.opzione[data-tipo="giusta"]').click();
      await expect(page.locator('#conf-rivela')).toBeVisible();
      await expect(page.locator('#riv-nome')).not.toBeEmpty();
      await expectFormuleDisegnate(page, 'rivelazione');
      const archivio = await page.evaluate(() => JSON.parse(localStorage.getItem('orfini_polinomio_ignoto_v1')));
      expect(archivio.casi).toBe(1);
      expect(archivio.serie).toBe(0); // una confessione sbagliata: la serie riparte
      expect(errori).toEqual([]);
    });
  }

  test('accusa sbagliata: il sospetto cade, nessuna confessione', async ({ page }) => {
    await page.goto(`${APP}?test&seme=99&livello=0`);
    await page.waitForFunction(() => window.__ignoto);
    const innocente = await page.evaluate(() => window.__ignoto.S.T.carte.find((c) => c.id !== window.__ignoto.S.T.colpevole).id);
    await page.click('#accusa');
    await page.locator(`.carta[data-id="${innocente}"]`).click();
    await expect(page.locator(`.carta[data-id="${innocente}"]`)).toHaveClass(/giu/);
    await expect(page.locator('#dlg-confessione')).toBeHidden();
    await expect(page.locator('#messaggio')).toContainText('Innocente');
  });

  test('stesso seme, stesso caso (Caso del giorno per tutta la classe)', async ({ page }) => {
    const leggi = async () => {
      await page.goto(`${APP}?test&seme=20261203&livello=1`);
      await page.waitForFunction(() => window.__ignoto);
      return page.evaluate(() => window.__ignoto.S.T.carte.map((c) => c.tex).join('|') + '#' + window.__ignoto.S.T.colpevole);
    };
    expect(await leggi()).toBe(await leggi());
  });

  test('tema chiaro e scuro dalla chiave orfini_theme', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('orfini_theme', 'light'));
    await page.goto(APP);
    const sfondo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(sfondo).toBe('rgb(244, 245, 247)');
    await page.click('[data-ok-tema]');
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(0, 0, 0)');
  });
});
