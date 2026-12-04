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

  test('tessere: ogni sospetto con fattori di primo grado ha il suo rettangolo completo, nessun irriducibile ne ha uno', async ({ page }) => {
    await page.goto(APP + '?test');
    const r = await page.evaluate(async () => {
      const C = await import('/content/apps/polinomio_ignoto_js/casi.js');
      const T = await import('/content/apps/polinomio_ignoto_js/tessere.js');
      const out = { senza: [], irr: [], provati: 0 };
      const visti = new Set();
      for (let liv = 0; liv < 3; liv++) for (let seme = 1; seme <= 60; seme++) {
        for (const c of C.tabellone(seme * 104729, liv).carte) {
          if (T.fuoriBanco(c) || visti.has(c.tex)) continue;
          visti.add(c.tex);
          const coeff = T.coefficienti(c.p);
          let completo = null;
          const [k0, k1] = T.LIMITI.k, [p0, p1] = T.LIMITI.p, [q0, q1] = T.LIMITI.q;
          for (let k = k0; k <= k1 && !completo; k++) for (let a = p0; a <= p1; a++) for (let b = q0; b <= q1; b++) for (let d = p0; d <= p1; d++) for (let e = q0; e <= q1; e++) {
            const conf = { k, l1: { p: a, q: b }, l2: { p: d, q: e } };
            if (T.confronta(coeff, conf).completo) { completo = conf; break; }
          }
          // ha fattori di primo grado (o è di primo grado): il rettangolo esiste e la sua scomposizione è quella giusta
          const lineare = c.s && c.s.f.every(({ p }) => [...p.keys()].every((key) => Number(key.split(',')[0]) <= 1));
          if (lineare && !completo) out.senza.push(c.tex);
          if (!c.s && completo) out.irr.push(c.tex);
          if (completo) out.provati++;
        }
      }
      return out;
    });
    expect(r.senza).toEqual([]);
    expect(r.irr).toEqual([]);
    expect(r.provati).toBeGreaterThan(150);
  });

  test('tessere: dal banco si prova un sospetto e la finestra resta ferma', async ({ page }) => {
    await page.goto(APP + '?test&seme=4242&livello=1');
    await page.waitForFunction(() => window.__ignoto && window.katex);
    const id = await page.evaluate(() => window.__ignoto.S.T.carte.find((c) => c.tipo === 'sp' && !c.comune).id);
    // x² + 7x + 10 = (x + 2)(x + 5) in questo caso
    expect(await page.evaluate((i) => window.__ignoto.S.T.carte[i].tex, id)).toBe('x^{2}+7x+10');
    await page.click('#tessere');
    await page.click(`.carta[data-id="${id}"]`);
    await expect(page.locator('#dlg-tessere')).toBeVisible();
    const scatola = () => page.evaluate(() => ['#tes-disegno', '#tes-conti', '#tes-esito', '[data-campo="l2.q"]']
      .map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(','); }));
    const prima = await scatola();
    for (let i = 0; i < 2; i++) await page.click('[data-campo="l1.q"] [data-d="1"]');
    for (let i = 0; i < 5; i++) await page.click('[data-campo="l2.q"] [data-d="1"]');
    await expect(page.locator('#tes-esito')).toContainText('Provato');
    await expect(page.locator('#tes-esito')).toContainText('completa');
    expect(await scatola()).toEqual(prima);
    await expectFormuleDisegnate(page, '#dlg-tessere');
    // un sospetto in due lettere o di terzo grado non apre il banco: lo dice il messaggio
    await page.click('#tes-chiudi');
    const fuori = await page.evaluate(() => { const { S, T } = window.__ignoto; const c = S.T.carte.find((x) => T.fuoriBanco(x)); return c ? c.id : -1; });
    if (fuori >= 0) {
      await page.click('#tessere');
      await page.click(`.carta[data-id="${fuori}"]`);
      await expect(page.locator('#dlg-tessere')).toBeHidden();
      await expect(page.locator('#messaggio')).toContainText('Per lui usa le domande');
    }
  });

  test('duello: il computer domanda sul tuo sospetto, corregge le risposte sbagliate e accusa quando ne resta uno', async ({ page }) => {
    const errori = [];
    page.on('pageerror', (e) => errori.push(e.message));
    await page.goto(APP + '?test&seme=31337&livello=0&modo=duello');
    await page.waitForFunction(() => window.__ignoto && window.katex);
    await expect(page.locator('#sfida')).toBeVisible();
    await expect(page.locator('.carta.mia')).toHaveCount(1);
    await expect(page.locator('[data-cpu="si"]')).toBeDisabled();
    const r = await page.evaluate(async () => {
      const G = window.__ignoto, S = G.S;
      const attendi = () => new Promise((ok) => setTimeout(ok, 20));
      const log = { domandeCpu: 0, corrette: 0, bloccato: false, mioDiverso: S.mio !== S.T.colpevole };
      // il giocatore chiede sempre la stessa prima domanda utile e sbaglia apposta la prima risposta al computer
      let sbaglia = true;
      for (let giro = 0; giro < 30 && S.fase === 'indagine'; giro++) {
        const fatte = new Set(S.risposte.map((x) => x.d));
        const poss = S.T.carte.filter(G.consistente);
        // senza domande utili ne usa una a vuoto: passa comunque il turno al computer
        const d = S.T.domande.find((q) => !fatte.has(q) && poss.some((c) => q.f(c)) && poss.some((c) => !q.f(c)))
          || S.T.domande.find((q) => !fatte.has(q));
        if (!d) break;
        G.chiedi(d.id);
        await attendi();
        if (S.fase !== 'indagine') break;
        const q = S.cpu.attesa;
        if (!q) break;
        log.domandeCpu++;
        // finché il computer aspetta, il giocatore non può fare un'altra domanda
        const prima = S.risposte.length;
        const altra = S.T.domande.find((x) => !S.risposte.some((y) => y.d === x));
        if (altra) { G.chiedi(altra.id); if (S.risposte.length !== prima) log.bloccato = true; }
        const giusta = q.f(S.T.carte[S.mio]);
        G.rispondiCpu(sbaglia ? !giusta : giusta);
        if (sbaglia) { log.corrette = S.cpu.sviste; log.testo = document.querySelector('#sfida-corpo').textContent; sbaglia = false; }
        // il computer ha ricevuto la risposta vera: il tuo sospetto è sempre tra i suoi possibili
        if (!S.cpu.risposte.every((x) => x.d.f(S.T.carte[S.mio]) === x.si)) log.falso = true;
      }
      log.fine = S.fase;
      return log;
    });
    expect(r.mioDiverso).toBe(true);
    expect(r.domandeCpu).toBeGreaterThan(0);
    expect(r.bloccato).toBe(false);
    expect(r.corrette).toBe(1);
    expect(r.testo).toContain('Attento');
    expect(r.falso).toBeUndefined();
    // senza mai accusare, prima o poi il computer trova il tuo sospetto
    expect(r.fine).toBe('chiuso');
    await expect(page.locator('.carta.rivelato')).toHaveCount(1);
    await expect(page.locator('#sfida-corpo')).toContainText('Ha vinto lui');
    await expectFormuleDisegnate(page, '#sfida');
    expect(errori).toEqual([]);
  });

  test('squadre: una domanda a testa, accusa sbagliata passa la mano, accusa giusta vince il caso', async ({ page }) => {
    await page.goto(APP + '?test&seme=4242&livello=0&modo=squadre');
    await page.waitForFunction(() => window.__ignoto && window.katex);
    await expect(page.locator('#sfida-corpo')).toContainText('squadra A');
    await page.click('#domande .domanda >> nth=0');
    await expect(page.locator('#sfida-corpo')).toContainText('squadra B');
    const innocente = await page.evaluate(() => window.__ignoto.S.T.carte.find((c) => c.id !== window.__ignoto.S.T.colpevole).id);
    await page.click('#accusa');
    await page.click(`.carta[data-id="${innocente}"]`);
    await expect(page.locator('#sfida-corpo')).toContainText('Accusa sbagliata');
    await expect(page.locator('#sfida-corpo')).toContainText('squadra A');
    const colpevole = await page.evaluate(() => window.__ignoto.S.T.colpevole);
    await page.click('#accusa');
    await page.click(`.carta[data-id="${colpevole}"]`);
    await page.locator('#conf-opzioni .opzione[data-tipo="giusta"]').click();
    await expect(page.locator('#riv-nota')).toContainText('Caso alla squadra A');
    await expect(page.locator('#riv-quest a[href*="allenamento/#/lezione/scomposizioni/1"]')).toHaveCount(1);
    await expect(page.locator('#sfida-punti')).toHaveText('A 1 · B 0');
  });

  test('telefono: domande e verbale nel foglio in basso, che si richiude dopo la domanda', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(APP + '?test&seme=777&livello=0');
    await page.waitForFunction(() => window.__ignoto && window.katex);
    await expect(page.locator('#domande')).toBeHidden();
    await expect(page.locator('#accusa')).toBeInViewport();
    await page.click('#apri-domande');
    await expect(page.locator('#domande .domanda').first()).toBeVisible();
    await page.click('#domande .domanda >> nth=1');
    await expect(page.locator('#domande')).toBeHidden();
    await expect(page.locator('#apri-domande')).toHaveAttribute('aria-expanded', 'false');
    // le carte non finiscono sotto il foglio: l'ultima riga del riquadro è sopra il suo bordo
    const ok = await page.evaluate(() => document.querySelector('.sospetti').getBoundingClientRect().height >= 300);
    expect(ok).toBe(true);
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
