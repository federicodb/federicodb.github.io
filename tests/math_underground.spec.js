// @ts-check
// Math Underground (math_underground003_4el.html): ogni Viaggio ha otto funzioni nuove, una per capolinea,
// tutte diverse anche per nerdamer (forma canonica e differenza espansa), mai ripetute dal viaggio precedente;
// il dominio dichiarato coincide con i punti in cui la funzione esiste; bivi sbagliati spiegati, mai penalità.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/math_underground003_4el.html';

test('viaggi: funzioni casuali, distinte per nerdamer, domini giusti, formule disegnate', async ({ page }) => {
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__underground && window.nerdamer);
  const out = await page.evaluate(() => {
    const U = window.__underground, e = [], forme = new Set(), insiemi = new Set();
    let prima = [];
    for (let s = 1; s <= 250; s++) {
      const v = U.viaggio(s, prima);
      if (v.length !== 8) e.push(`seme ${s}: ${v.length} funzioni`);
      if (new Set(v.map((f) => f.fam)).size !== 8) e.push(`seme ${s}: capolinea ripetuti`);
      for (const f of v) {
        if (prima.includes(f.can)) e.push(`seme ${s}: ${f.expr} già nel viaggio precedente`);
        if (f.can !== window.nerdamer(f.expr).expand().toString()) e.push('forma canonica: ' + f.expr);
        forme.add(f.can);
        // tre risposte diverse, una giusta
        if (new Set(f.opzioni).size !== 3 || f.opzioni[f.giusta] !== f.dom.tex) e.push('opzioni: ' + f.opzioni.join(' | '));
        for (const t of ['y = ' + f.tex, ...f.opzioni]) { try { katex.renderToString(t, { throwOnError: true }); } catch (x) { e.push('formula: ' + t); } }
        // il dominio dichiarato è esattamente dove la funzione esiste
        for (let x = -9.87; x < 9.9; x += 0.0731) {
          const y = f.f(x);
          // NaN = fuori dominio (e^1000 è solo un numero troppo grande, non un buco)
          if (!Number.isNaN(y) !== f.dom.dentro(x)) { e.push(`${f.expr}: dominio ${f.dom.tex} sbagliato in x = ${x.toFixed(3)}`); break; }
        }
        // la funzione disegnata è quella che nerdamer legge nella formula
        for (const x of [-3, -2, -1, 1, 2, 3, 5, 7]) {
          const y = f.f(x); if (!Number.isFinite(y) || Math.abs(y) < 0.05 || Math.abs(y) > 1e6) continue;
          const n = Number(window.nerdamer(f.expr).evaluate({ x: String(x) }).text('decimals'));
          if (Number.isFinite(n) && Math.abs(n - y) > 1e-6 * Math.max(1, Math.abs(y))) e.push(`${f.expr} in ${x}: ${y} ≠ ${n}`);
        }
      }
      for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) if (U.equivalenti(v[i].expr, v[j].expr)) e.push(`seme ${s}: ${v[i].expr} ≡ ${v[j].expr}`);
      prima = v.map((f) => f.can);
      insiemi.add(prima.slice().sort().join(' ; '));
    }
    return { errori: [...new Set(e)].slice(0, 20), diverse: forme.size, viaggi: insiemi.size };
  });
  expect(out.errori).toEqual([]);
  expect(out.viaggi).toBe(250);                // nessun viaggio uguale a un altro
  expect(out.diverse).toBeGreaterThan(700);   // su 2000 funzioni estratte
});

test('due partite di fila hanno funzioni diverse', async ({ page }) => {
  await page.goto(URL + '?test&modo=viaggio');
  await page.waitForFunction(() => window.__underground && window.__underground.S.funzioni.length === 8);
  const prima = await page.evaluate(() => window.__underground.S.funzioni.map((f) => f.can));
  await page.reload();
  await page.waitForFunction(() => window.__underground && window.__underground.S.funzioni.length === 8);
  const seconda = await page.evaluate(() => window.__underground.S.funzioni.map((f) => f.can));
  expect(seconda.filter((c) => prima.includes(c))).toEqual([]);
  const salvate = await page.evaluate(() => JSON.parse(localStorage.getItem('orfini_underground_v1')).ultime.length);
  expect(salvate).toBe(16);
});

test('un viaggio intero: bivio sbagliato spiegato e riprovato, dominio, fine', async ({ page }) => {
  await page.goto(URL + '?test&seme=5&modo=viaggio');
  await page.waitForFunction(() => window.__underground && window.__underground.S.funzioni.length === 8);
  for (let k = 0; k < 8; k++) {
    await expect(page.locator('#v-fermata')).toHaveText(`Fermata ${k + 1} di 8`);
    const rotta = await page.evaluate(() => { const U = window.__underground; return U.ROTTE[U.S.funzioni[U.S.i].fam]; });
    if (k === 0) {   // al primo bivio la strada sbagliata: spiegazione e si riprova
      const sbagliato = await page.evaluate((r) => window.__underground.BIVI.alg_vs_tra.rami.map((x) => x[0]).find((x) => !r.includes(x)), rotta);
      await page.click(`#v-risposte [data-ramo="${sbagliato}"]`);
      await expect(page.locator('#v-esito')).toContainText('Non da qui');
      await expect(page.locator(`#v-risposte [data-ramo="${sbagliato}"]`)).toBeDisabled();
    }
    for (const ramo of rotta.slice(1)) await page.click(`#v-risposte [data-ramo="${ramo}"]`);
    await expect(page.locator('#v-esito')).toContainText('Capolinea');
    await expect(page.locator('#v-risposte button')).toHaveCount(3);
    const giusta = await page.evaluate(() => { const U = window.__underground; return U.S.funzioni[U.S.i].giusta; });
    await page.click(`#v-risposte [data-k="${giusta}"]`);
    await expect(page.locator('#v-esito')).toContainText('Giusto');
    await expect(page.locator('#v-tela-box')).toBeVisible();
    await page.click('#v-avanti');
  }
  await expect(page.locator('#dlg-fine')).toBeVisible();
  await expect(page.locator('#fine-punti')).toHaveText('39 / 40');
  expect(await page.locator('.katex-error').count()).toBe(0);
});

test('scheda di un capolinea: grafico, dominio che segue il cursore', async ({ page }) => {
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__underground);
  await page.click('[data-nodo="log"]');
  await expect(page.locator('#sc-titolo')).toHaveText('Funzioni logaritmiche');
  await expect(page.locator('#sc-dominio annotation')).toHaveText('x > 0');
  await page.locator('#r-a').fill('2');
  await expect(page.locator('#sc-dominio annotation')).toHaveText('x > 2');
  await expect(page.locator('#sc-formula annotation')).toHaveText('y = \\ln(x - 2)');
  await page.click('[data-nodo="int_vs_frac"] circle');
  await expect(page.locator('#dlg-bivio')).toBeVisible();
  await expect(page.locator('#b-titolo')).toHaveText('Denominatori');
});

test('su telefono mappa e biglietto stanno nello schermo, nessuno scorrimento laterale', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(URL + '?test&seme=3&modo=viaggio');
  await page.waitForFunction(() => window.__underground && window.__underground.S.funzioni.length === 8);
  const r = await page.evaluate(() => ({ largo: document.documentElement.scrollWidth, vista: innerWidth,
    mappa: document.getElementById('mappa').getBoundingClientRect().height }));
  expect(r.largo).toBeLessThanOrEqual(r.vista);
  expect(r.mappa).toBeGreaterThan(300);
  await expect(page.locator('#v-risposte button').first()).toBeVisible();
});
