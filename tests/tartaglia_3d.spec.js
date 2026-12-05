// @ts-check
// Tartaglia 3D (content/apps/tartaglia_3d.html, dicembre 2026): coefficienti e altezze, i cinque percorsi
// (regola, righe, mazza da hockey, Fibonacci, multipli), comandi e indirizzo, mesh di stampa chiusa e orientata.
// Gancio ?test → window.__tartaglia.
const { test, expect } = require('@playwright/test');

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

const URL = '/content/apps/tartaglia_3d.html?test';

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text()); });
  return errori;
}

async function apri(page, query = '') {
  await page.goto(URL + query);
  await page.waitForFunction(() => window.__tartaglia && window.__tartaglia.pronto, null, { timeout: 30000 });
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', 'rejected'); } catch (e) { /* */ } });
});

test('coefficienti e altezze: regola della somma, righe che sommano a 2ⁿ, scala logaritmica come nella Tavola', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page);
  const r = await page.evaluate(() => {
    const T = window.__tartaglia;
    let regola = true, righe = true;
    for (let n = 1; n < 32; n++) {
      let s = 0;
      for (let k = 0; k <= n; k++) {
        s += T.C(n, k);
        if (k > 0 && k < n && T.C(n, k) !== T.C(n - 1, k - 1) + T.C(n - 1, k)) regola = false;
        if (T.C(n, k) !== T.C(n, n - k)) regola = false;
      }
      if (s !== 2 ** n) righe = false;
    }
    return {
      regola, righe, c42: T.C(4, 2), c3115: T.C(31, 15),
      log1: T.altezzaU(0, 0, 'log'), log10: T.altezzaU(10, 1, 'log'),
      log20: T.altezzaU(6, 3, 'log'), // C(6,3) = 20
      linMax: T.altezzaU(7, 3, 'lineare', 8), linUno: T.altezzaU(7, 0, 'lineare', 8),
    };
  });
  expect(r.regola).toBe(true);
  expect(r.righe).toBe(true);
  expect(r.c42).toBe(6);
  expect(r.c3115).toBe(300540195);
  expect(r.log1).toBeCloseTo(0.2, 9);
  expect(r.log10).toBeCloseTo(2.2, 9);            // C(10,1) = 10: ogni ×10 sale di 2
  expect(r.log20).toBeCloseTo(0.2 + 2 * Math.log10(20), 9);
  expect(r.linMax).toBeCloseTo(6, 9);              // la colonna più alta (35 nella riga 7) misura 6 unità
  expect(r.linUno).toBeCloseTo(6 / 35, 9);
  expect(errori).toEqual([]);
});

test('i percorsi accendono le colonne giuste e scrivono il conto giusto', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page);
  const T = (f, ...a) => page.evaluate(([f, a]) => window.__tartaglia[f](...a), [f, a]);
  const ruoli = () => page.evaluate(() => window.__tartaglia.ruoli());
  const accese = (r, ruolo) => Object.entries(r).filter(([, v]) => v === ruolo).map(([k]) => k).sort();

  // la regola: 6 = 3 + 3
  await T('seleziona', 4, 2);
  let r = await ruoli();
  expect(accese(r, 'somma')).toEqual(['4,2']);
  expect(accese(r, 'addendo')).toEqual(['3,1', '3,2']);
  await expect(page.locator('#didascalia')).toHaveText('Riga 4, posto 2: 6');
  await expect(page.locator('#f-regola .katex')).toBeVisible();

  // righe: tutta la riga 5, somma 32
  await page.click('[data-modulo="righe"]');
  await T('seleziona', 5, 1);
  r = await ruoli();
  expect(accese(r, 'addendo')).toEqual(['5,0', '5,1', '5,2', '5,3', '5,4', '5,5']);
  await expect(page.locator('#didascalia')).toHaveText('Riga 5: la somma è 32 = 2⁵');
  await expect(page.locator('#cur-k')).toBeHidden();

  // mazza da hockey: 1 + 2 + 3 + 4 = 10 = C(5,2)
  await page.click('[data-modulo="hockey"]');
  await T('seleziona', 5, 2);
  r = await ruoli();
  expect(accese(r, 'somma')).toEqual(['5,2']);
  expect(accese(r, 'addendo')).toEqual(['1,1', '2,1', '3,1', '4,1']);
  expect(await page.locator('#f-hockey .katex-mathml annotation').textContent()).toBe('1 + 2 + 3 + 4 = 10');

  // Fibonacci: diagonale 6 → 1 + 5 + 6 + 1 = 13
  await page.click('[data-modulo="fibonacci"]');
  await page.locator('#sel-d').fill('6');
  r = await ruoli();
  expect(accese(r, 'addendo')).toEqual(['3,3', '4,2', '5,1', '6,0']);
  await expect(page.locator('#didascalia')).toHaveText('Diagonale 6: 1 + 5 + 6 + 1 = 13');
  await expect(page.locator('#cur-n')).toBeHidden();

  // multipli di 2 con 16 righe: la riga 15 è tutta dispari, 81 colonne piene su 136
  await page.click('[data-modulo="multipli"]');
  await page.click('[data-righe="16"]');
  r = await ruoli();
  expect(Object.keys(r).length).toBe(136);
  expect(Object.values(r).filter((v) => v === 'resto1').length).toBe(81);
  for (let k = 0; k <= 15; k++) expect(r[`15,${k}`]).toBe('resto1');
  await expect(page.locator('#didascalia')).toHaveText('Multipli di 2: 81 colonne piene su 136');
  await page.click('[data-m="3"]');
  r = await ruoli();
  expect(r['3,1']).toBe('sagoma'); // 3 è multiplo di 3
  expect(r['4,1']).toBe('resto1'); // 4 = 3 + 1
  expect(r['4,2']).toBe('sagoma'); // 6
  expect(errori).toEqual([]);
});

test('comandi, indirizzo e tocco su una colonna', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page, '&righe=10&scala=log&percorso=righe');
  expect(await page.evaluate(() => [window.__tartaglia.stato.R, window.__tartaglia.stato.scala, window.__tartaglia.stato.modulo])).toEqual([10, 'log', 'righe']);
  await expect(page.locator('[data-scala="log"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-pannello="righe"]')).toBeVisible();
  await expect(page.locator('[data-pannello="regola"]')).toBeHidden();
  await expect(page.locator('#nota-scala a')).toHaveAttribute('href', 'tavola_pitagorica_3d.html?scala=log');

  await page.click('[data-scala="lineare"]');
  await page.click('[data-modulo="regola"]');
  expect(new globalThis.URL(page.url()).searchParams.get('scala')).toBe(null);
  expect(new globalThis.URL(page.url()).searchParams.get('percorso')).toBe('regola');

  // il posto k non supera mai la riga n
  await page.locator('#sel-n').fill('3');
  expect(await page.locator('#sel-k').getAttribute('max')).toBe('3');

  // un tocco sulla punta la sceglie (la riga 0 non è mai coperta da altre colonne)
  const p = await page.evaluate(() => window.__tartaglia.punto(0, 0));
  await page.mouse.click(p.x, p.y);
  await expect(page.locator('#didascalia')).toHaveText('Riga 0, posto 0: 1');
  // formule disegnate, nessun dollaro rimasto nel testo
  expect(await page.locator('.comandi').innerText()).not.toMatch(/\$|\\binom/);
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(errori).toEqual([]);
});

test('stampa: un solo solido chiuso e orientato, multipli al livello della base, limiti delle stampanti', async ({ page }) => {
  await apri(page);
  const analisi = await page.evaluate(() => {
    const T = window.__tartaglia, out = [];
    for (const [R, scala, percorso, passo] of [[4, 'lineare', 'regola', '10'], [8, 'log', 'regola', '8'], [9, 'lineare', 'hockey', '12'], [16, 'log', 'multipli', '6']]) {
      T.setRighe(R); T.setScala(scala); T.setModulo(percorso);
      document.getElementById('passo').value = passo;
      const { verts, tris } = T.meshStampa();
      const dir = new Map();
      let degeneri = 0, volume = 0;
      for (const t of tris) {
        if (new Set(t).size < 3) degeneri++;
        for (let i = 0; i < 3; i++) { const k = t[i] + '>' + t[(i + 1) % 3]; dir.set(k, (dir.get(k) || 0) + 1); }
        const [a, b, c] = t.map((i) => verts[i]);
        volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
      }
      let aperti = 0;
      for (const [k, n] of dir) { const [a, b] = k.split('>'); if (n !== 1 || dir.get(b + '>' + a) !== 1) aperti++; }
      const zMax = Math.max(...verts.map((v) => v[2]));
      out.push({ R, scala, percorso, aperti, degeneri, volume, zMax, attesa: T.configStampa().altezza });
    }
    return out;
  });
  for (const a of analisi) {
    expect(a.aperti, JSON.stringify(a)).toBe(0);
    expect(a.degeneri).toBe(0);
    expect(a.volume).toBeGreaterThan(0);
    expect(a.zMax).toBeCloseTo(a.attesa, 2);
  }

  // multipli di 2: la colonna di 6 (riga 4) resta alla base, quella di 5 (riga 5) no
  const quote = await page.evaluate(() => {
    const T = window.__tartaglia;
    T.setRighe(8); T.setScala('log'); T.setModulo('multipli');
    document.getElementById('passo').value = '10';
    const { verts } = T.meshStampa();
    // centro della cima: riga n al posto k sta in x = 2 + 10·(k + (R − 1 − n)/2) + 5, y = 2 + 10·n + 5
    const cima = (n, k) => Math.max(...verts.filter((v) => Math.abs(v[0] - (2 + 10 * (k + (7 - n) / 2) + 5)) < 4.4 && Math.abs(v[1] - (2 + 10 * n + 5)) < 4.6).map((v) => v[2]));
    return { sei: cima(4, 2), cinque: cima(5, 1), nome: T.nomeFile('3mf') };
  });
  expect(quote.sei).toBeCloseTo(2, 3);
  expect(quote.cinque).toBeCloseTo(2 + (0.2 + 2 * Math.log10(5)) * 10, 2);
  expect(quote.nome).toBe('tartaglia_log_8righe_senza_multipli_di_2.3mf');

  // 32 righe a passo 10 non entrano nella A1: export bloccato e Adatta al piatto trova una misura che entra
  await page.click('[data-modulo="regola"]');
  await page.evaluate(() => window.__tartaglia.setRighe(32));
  await page.selectOption('#passo', '10');
  await expect(page.locator('#esporta-3mf')).toBeDisabled();
  await expect(page.locator('#adatta')).toBeVisible();
  await page.click('#adatta');
  await expect(page.locator('#esporta-3mf')).toBeEnabled();
  await expect(page.locator('#stampa-misure')).toContainText('entra nella A1');

  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#esporta-stl')]);
  expect(download.suggestedFilename()).toBe('tartaglia_log_32righe.stl');
});

test('palette delle celle: cambiano i colori, restano nell\'indirizzo e nella scelta salvata', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page, '&percorso=multipli&m=5&righe=8');
  // con i multipli di 5 le colonne della riga 0 hanno resto 1: colore dei resti, non della palette; si guarda la regola
  await page.click('[data-modulo="regola"]');
  const prima = await page.evaluate(() => window.__tartaglia.colore(7, 3));
  await page.selectOption('#colori', 'fuoco');
  const dopo = await page.evaluate(() => window.__tartaglia.colore(7, 3));
  expect(dopo).not.toBe(prima);
  expect(new globalThis.URL(page.url()).searchParams.get('colori')).toBe('fuoco');
  // per riga: due colonne della stessa riga hanno lo stesso colore, due righe vicine no
  await page.selectOption('#colori', 'righe');
  const [a, b, c] = await page.evaluate(() => [window.__tartaglia.colore(7, 0), window.__tartaglia.colore(7, 6), window.__tartaglia.colore(6, 0)]);
  expect(a).toBe(b);
  expect(a).not.toBe(c);
  // la scelta resta alla visita successiva
  await page.goto('/content/apps/tartaglia_3d.html?test');
  await page.waitForFunction(() => window.__tartaglia && window.__tartaglia.pronto);
  await expect(page.locator('#colori')).toHaveValue('righe');
  expect(errori).toEqual([]);
});

