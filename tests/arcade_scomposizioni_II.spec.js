// @ts-check
// Arcade Challenge: Scomposizioni II (Ruffini, MCD e mcm, frazioni algebriche).
// Il generatore (allenamento/js/engine/polygen.js) ha i suoi test in allenamento/tests/polygen.test.mjs:
// qui si prova l'app: partite complete in ogni livello e fase, formule disegnate, codice di verifica,
// sblocchi, aiuto a pagamento, bonus a mente, seme per la classe, tema chiaro, layout stabile sul telefono.
const { test, expect } = require('@playwright/test');
const { expectFormuleDisegnate } = require('./helpers/formule');

const APP = '/content/apps/arcade_challenge_scomposizioni_II.html';
const pronta = (page) => page.waitForFunction(() => window.__sc2 && document.documentElement.dataset.pronto && window.renderMathInElement);

async function apri(page, query = '') {
  await page.goto(APP + '?test');
  await page.evaluate(() => localStorage.clear());
  await page.goto(APP + '?test' + query);
  await pronta(page);
}
/** completa la domanda corrente dal gancio, passo per passo: l'ultima risposta giusta o sbagliata */
const rispondi = (page, giusta = true) => page.evaluate((giusta) => window.__sc2.risolvi(giusta), giusta);
/** sceglie con le mani (clic) l'opzione giusta o una sbagliata del passo corrente, poi conferma */
async function passoConLeMani(page, giusta = true) {
  const k = await page.evaluate((giusta) => window.__sc2.R.passi[window.__sc2.R.k].opzioni.findIndex((o) => o.corretta === giusta), giusta);
  await page.locator('#opzioni .opt-btn').nth(k).click();
  await page.click('#conferma');
}

test.describe('Arcade Challenge: Scomposizioni II', () => {
  test('ogni livello e fase: partita completa, formule disegnate, errori contati, codice verificabile', async ({ page }) => {
    test.setTimeout(180000);
    const errori = [];
    page.on('pageerror', (e) => errori.push(e.message));
    await apri(page);
    const livelli = await page.evaluate(() => window.__sc2.LIVELLI.map((L) => !!L.boss));
    for (let lv = 0; lv < livelli.length; lv++) for (const fase of livelli[lv] ? [3] : [1, 2, 3]) {
      await page.evaluate(([lv, fase]) => window.__sc2.avvia('P', lv, fase), [lv, fase]);
      for (let q = 0; q < 10; q++) {
        if (q % 3 === 0) await expectFormuleDisegnate(page, `livello ${lv}.${fase}, domanda ${q}`);
        await rispondi(page, q !== 4);
        if (q === 4) {
          await expect(page.locator('#sheet')).toHaveClass(/bad/);
          await expectFormuleDisegnate(page, `soluzione ${lv}.${fase}`);
        }
        await page.evaluate(() => window.__sc2.prossima());
      }
      await expect(page.locator('#s-end')).toHaveClass(/active/);
      await expectFormuleDisegnate(page, `resoconto ${lv}.${fase}`);
      // 9 giuste su 10: fase superata con 2 stelle, un errore nel diario
      await expect(page.locator('.star.on')).toHaveCount(2);
      await expect(page.locator('.diary .drow')).toHaveCount(1);
    }
    // il codice dell'ultima partita si verifica nell'Area Docente
    await page.evaluate(() => document.querySelector('[data-act="mappa"]').click());
    await page.click('[data-go="home"]');
    await page.click('#lbBtn');
    const voce = await page.evaluate(() => JSON.parse(localStorage.getItem('mi_sc2_lb'))[0]);
    const codice = await page.evaluate((v) => window.__sc2.K.codice(window.__sc2.SALE, v.n, v.m, v.l, v.s, v.d), voce);
    await page.locator('.teacher summary').click();
    await page.fill('#vName', voce.n); await page.fill('#vScore', String(voce.s)); await page.fill('#vDate', voce.d); await page.fill('#vCode', codice);
    await page.click('#vBtn');
    await expect(page.locator('#vRes')).toContainText('Codice autentico');
    await page.fill('#vScore', String(voce.s + 1)); await page.click('#vBtn');
    await expect(page.locator('#vRes')).toContainText('non corrispondente');
    expect(errori).toEqual([]);
  });

  test('Ruffini guidato con le mani: candidati, P(a) in ordine, scegli e conferma, scomposizione', async ({ page }) => {
    await apri(page);
    await page.click('[data-modo="percorso"]');
    // all'inizio è aperta solo la prima fase del richiamo
    await expect(page.locator('.fase:not([disabled])')).toHaveCount(1);
    await page.evaluate(() => window.__sc2.avvia('P', 1, 1, { nuovo: true }));
    const ru = await page.evaluate(() => { const r = window.__sc2.R.es.ruffini; return { pos: r.pos, cand: r.candidati.slice(0, r.pos), radice: r.radice }; });
    // il primo passo chiede i candidati; un tocco seleziona soltanto, la conferma risponde
    await expect(page.locator('#passo')).toContainText(/quali numeri provi/i);
    await expect(page.locator('#conferma')).toBeDisabled();
    await passoConLeMani(page);
    // poi P(a) per ogni candidato, in ordine: ogni prova resta sulla lavagna come gettone
    for (let k = 0; k < ru.pos; k++) {
      await expect(page.locator('#passo')).toContainText('quanto vale');
      await expect(page.locator('#lavagna .aiuto-riga')).toBeVisible();   // in fase 1 la sostituzione è scritta
      await passoConLeMani(page);
      await expect(page.locator('#lavagna .gettone')).toHaveCount(k + 1);
    }
    await expect(page.locator('#lavagna .gettone.zero')).toHaveCount(1);
    // la tabella si riempie una casella alla volta: la casella da riempire lampeggia
    const tab = page.locator('#lavagna table.ru');
    await expect(tab).toBeVisible();
    let caselle = 0;
    while (await page.evaluate(() => window.__sc2.R.passi[window.__sc2.R.k].attiva)) {
      await expect(tab.locator('td.attiva')).toHaveCount(1);
      await passoConLeMani(page);
      caselle++;
    }
    expect(caselle).toBe(2 * (await page.evaluate(() => window.__sc2.R.es.ruffini.coeffs.length - 1)));
    await expect(tab.locator('td.resto')).toHaveText('0');
    await passoConLeMani(page);   // la scomposizione
    await expect(page.locator('#sheet')).toHaveClass(/ok/);
    await expect(page.locator('#scoreVal')).not.toHaveText('0');
    await page.click('#shBtn');
    await expect(page.locator('#prog i.ok')).toHaveCount(1);
    await expectFormuleDisegnate(page, 'Ruffini guidato');
  });

  test('un passo sbagliato: si legge il perché, si va avanti, niente punti e niente serie', async ({ page }) => {
    await apri(page);
    await page.evaluate(() => window.__sc2.avvia('P', 1, 2, { nuovo: true }));
    await passoConLeMani(page, false);   // candidati sbagliati
    await expect(page.locator('#lavagna .avviso-passo')).toContainText('termine noto');
    await expect(page.locator('#conferma')).toHaveText(/Avanti/);
    await page.click('#conferma');
    await rispondi(page, true);
    await expect(page.locator('#sheet')).toHaveClass(/bad/);
    await expect(page.locator('#shPts')).toContainText('passaggio era sbagliato');
    expect(await page.evaluate(() => [window.__sc2.R.punti, window.__sc2.R.serie, window.__sc2.R.errori.C || window.__sc2.R.errori.E3])).toEqual([0, 0, 1]);
  });

  test('catene: in fase 1 la tecnica a ogni passo, in fase 2 i passi si aprono con l\'Aiuto, in fase 3 solo il risultato', async ({ page }) => {
    await apri(page);
    const passi = await page.evaluate(() => {
      const A = window.__sc2, out = {};
      for (const f of [1, 2, 3]) { A.avvia('P', 2, f, { nuovo: true }); out[f] = [A.R.passi.length, A.R.es.passaggi.length]; }
      return out;
    });
    expect(passi[1][0]).toBeGreaterThan(passi[1][1]);   // un passo per tecnica (più Ruffini) e il risultato
    expect(passi[2][0]).toBe(1);
    expect(passi[3][0]).toBe(1);
    await page.evaluate(() => window.__sc2.avvia('P', 2, 1, { nuovo: true }));
    await expect(page.locator('#passo')).toContainText('da dove parti');
    await passoConLeMani(page);
    await expect(page.locator('#lavagna .passi-fatti li:not(.no)')).toHaveCount(1);
    await page.evaluate(() => window.__sc2.avvia('P', 2, 2, { nuovo: true }));
    await page.click('#hintBtn');
    await expect(page.locator('#passo')).toContainText('da dove parti');
    expect(await page.evaluate(() => window.__sc2.R.passi.length)).toBeGreaterThan(1);
  });

  test('fase 2: l\'aiuto costa 10 monete; fase 3: bonus a mente solo senza aiuto', async ({ page }) => {
    await apri(page);
    await page.evaluate(() => window.__sc2.avvia('P', 3, 2));
    await expect(page.locator('#lavagna .testa')).toContainText('Aiuto chiuso');
    const prima = await page.evaluate(() => window.__sc2.P.coins);
    await page.click('#hintBtn');
    await expect(page.locator('#hintBtn')).toHaveCount(0);
    await expect(page.locator('#lavagna .aiuto-riga')).toBeVisible();
    expect(await page.evaluate(() => window.__sc2.P.coins)).toBe(prima - 10);
    // a mente: stessa domanda, con e senza aiuto
    const punti = await page.evaluate(() => {
      const A = window.__sc2, out = [];
      for (const aiuto of [false, true]) {
        A.avvia('P', 3, 3, { nuovo: true });
        if (aiuto) A.chiediAiuto();
        A.risolvi(true);
        out.push(A.R.punti);
      }
      return out;
    });
    expect(punti[0]).toBe(Math.round(punti[1] * 1.2));
  });

  test('ripasso rapido: sei domande, il percorso si apre fino al primo errore', async ({ page }) => {
    await apri(page);
    await page.click('[data-modo="ripasso"]');
    for (let q = 0; q < 6; q++) { await rispondi(page, q !== 3); await page.click('#shBtn'); }
    await expect(page.locator('.end-sub')).toContainText('livello 3');
    await expect(page.locator('.ripasso-esiti div')).toHaveCount(6);
    await page.click('[data-act="mappa"]');
    // livelli 0-3 aperti alla fase 1, il 4 no
    expect(await page.evaluate(() => [0, 1, 2, 3, 4].map((l) => window.__sc2.sbloccato(l, 1)))).toEqual([true, true, true, true, false]);
  });

  test('indirizzo per la classe: ?lv=&fase=&seme= apre il livello e dà a tutti gli stessi esercizi', async ({ page }) => {
    await apri(page, '&lv=4&fase=3&seme=2027');
    await expect(page.locator('#s-game')).toHaveClass(/active/);
    const a = await page.evaluate(() => { const A = window.__sc2; return [A.R.lv, A.R.fase, A.R.es.testo]; });
    await page.reload(); await pronta(page);
    const b = await page.evaluate(() => window.__sc2.R.es.testo);
    expect(a.slice(0, 2)).toEqual([4, 3]);
    expect(b).toBe(a[2]);
  });

  for (const [w, h] of [[390, 844], [360, 640], [1366, 768]]) {
    test(`${w}×${h}: la partita sta nello schermo, niente scorrimento, risposte sempre allo stesso posto`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await apri(page);
      const posti = new Set();
      // offsetTop/offsetHeight: l'animazione d'ingresso della schermata (scale) non conta
      const misura = () => page.evaluate(() => {
        const o = document.querySelector('#opzioni'), d = document.documentElement;
        let y = 0; for (let e = o; e; e = e.offsetParent) y += e.offsetTop;   // dall'alto della pagina
        return { posto: `${y}/${o.offsetHeight}`, scorre: d.scrollHeight > innerHeight + 1 || d.scrollWidth > innerWidth + 1 };
      });
      for (const [lv, fase] of [[1, 1], [1, 3], [2, 1], [4, 1], [5, 2], [7, 3]]) {
        await page.evaluate(([lv, fase]) => window.__sc2.avvia('P', lv, fase), [lv, fase]);
        for (let q = 0; q < 2; q++) {
          // passo per passo fino alla risposta finale: la tabella di Ruffini cresce dentro la lavagna
          while (await page.evaluate(() => window.__sc2.R.stato === 'input' && window.__sc2.R.k < window.__sc2.R.passi.length - 1)) {
            const m = await misura(); posti.add(m.posto); expect(m.scorre, `${lv}.${fase}`).toBe(false);
            await passoConLeMani(page);
          }
          const m = await misura(); posti.add(m.posto); expect(m.scorre).toBe(false);
          await rispondi(page); await page.evaluate(() => window.__sc2.prossima());
        }
      }
      expect([...posti]).toHaveLength(1);
    });
  }

  test('tema chiaro comune alla serie, dal pulsante e dalla chiave orfini_theme', async ({ page }) => {
    const errori = [];
    page.on('pageerror', (e) => errori.push(e.message));
    await page.goto(APP);
    await page.evaluate(() => localStorage.setItem('orfini_theme', 'dark'));
    await page.reload();
    const filtro = () => page.evaluate(() => getComputedStyle(document.documentElement).filter);
    expect(await filtro()).toBe('none');
    await page.click('.topbar [data-ok-tema]');
    expect(await filtro()).toContain('invert');
    expect(await page.evaluate(() => localStorage.getItem('orfini_theme'))).toBe('light');
    expect(await page.evaluate(() => document.querySelectorAll('.em-dritta').length)).toBeGreaterThan(3);
    await page.click('.topbar [data-ok-tema]');
    expect(await filtro()).toBe('none');
    expect(errori).toEqual([]);
  });
});
