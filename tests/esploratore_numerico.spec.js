// @ts-check
// Esploratore Numerico (tavola pitagorica e Tartaglia): criteri di divisibilità con il loro perché,
// quadrati e cubi interi esatti, righe del triangolo che sommano 2ⁿ, mazza da hockey, diagonali di Fibonacci,
// quiz con una sola risposta giusta e numeri mai ripetuti fra una partita e l'altra.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/tavola_tart_canva0003.html?test';

async function apri(page, extra = '') {
  await page.goto(URL + extra);
  await page.waitForFunction(() => window.__esploratore);
}

test('aritmetica: criteri contro il resto, primi, quadrati, cubi, Tartaglia', async ({ page }) => {
  await apri(page);
  const e = await page.evaluate(() => {
    const X = window.__esploratore, err = [];
    const campioni = [];
    for (let n = 1; n <= 3000; n++) campioni.push(n);
    for (let i = 0; i < 400; i++) campioni.push(Math.floor(Math.random() * 1e14) + 1);
    for (const n of campioni) {
      for (const c of X.criteri(String(n))) if (c.si !== (n % c.d === 0)) err.push(`${n} ÷ ${c.d}`);
    }
    for (let n = 1; n <= 1000; n++) {
      const pr = X.divisori(n).length === 2;
      if (X.primo(n) !== pr) err.push(`primo ${n}`);
      if (X.quadrato(n) !== Number.isInteger(Math.sqrt(n))) err.push(`quadrato ${n}`);
      const prod = X.fattori(n).reduce((a, [p, k]) => a * p ** k, 1);
      if (prod !== n) err.push(`fattori ${n}`);
    }
    for (let k = 1; k <= 99; k++) { if (!X.cubo(k ** 3)) err.push(`cubo ${k}`); if (X.cubo(k ** 3 + 1)) err.push(`non cubo ${k}`); if (!X.quadrato(k * k) || X.quadrato(k * k + 1)) err.push(`quadrato ${k}`); }
    const fib = [1, 1]; for (let i = 2; i < 30; i++) fib.push(fib[i - 1] + fib[i - 2]);
    for (let n = 0; n < 25; n++) {
      let s = 0, f = 0;
      for (let k = 0; k <= n; k++) {
        s += X.binom(n, k);
        if (n > 0 && k > 0 && k < n && X.binom(n, k) !== X.binom(n - 1, k - 1) + X.binom(n - 1, k)) err.push(`Pascal ${n},${k}`);
        // mazza da hockey: la diagonale sopra somma al numero
        if (k > 0 && k < n) { let m = 0; for (let r = k - 1; r < n; r++) m += X.binom(r, k - 1); if (m !== X.binom(n, k)) err.push(`hockey ${n},${k}`); }
      }
      for (let i = 0; i <= Math.floor(n / 2); i++) f += X.binom(n - i, i);
      if (s !== 2 ** n) err.push(`somma riga ${n}`);
      if (f !== fib[n]) err.push(`Fibonacci riga ${n}: ${f} invece di ${fib[n]}`);
    }
    return err;
  });
  expect(e).toEqual([]);
});

test('quiz: una sola risposta giusta, numeri nuovi a ogni partita, seme ripetibile', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(() => {
    const X = window.__esploratore, err = [], firme = new Set();
    for (let partita = 0; partita < 8; partita++) {
      X.nuovoQuiz();
      if (X.Q.domande.length !== 10) err.push(`partita ${partita}: ${X.Q.domande.length} domande`);
      for (const d of X.Q.domande) {
        if (new Set(d.opzioni).size !== 4) err.push(`opzioni ripetute: ${d.testo}`);
        if (d.giusta < 0 || d.giusta > 3) err.push(`giusta fuori posto: ${d.testo}`);
        if (d.firma) {
          const div = +d.firma.split(':')[0];
          const buone = d.opzioni.filter((o) => +o % div === 0);
          if (buone.length !== 1 || +d.opzioni[d.giusta] % div !== 0) err.push(`${d.firma}: ${d.opzioni}`);
          if (firme.has(d.firma)) err.push(`ripetuta ${d.firma}`);
          firme.add(d.firma);
          if (/\$/.test(d.perche())) err.push('dollaro nella spiegazione');
        }
      }
    }
    // la posizione della risposta giusta cambia
    const posti = new Set(); for (let i = 0; i < 6; i++) { X.nuovoQuiz(); X.Q.domande.forEach((d) => posti.add(d.giusta)); }
    return { err, posti: posti.size, n: firme.size };
  });
  expect(r.err).toEqual([]);
  expect(r.n).toBe(40);
  expect(r.posti).toBe(4);
  // con ?seme= la classe riceve le stesse domande, anche dopo altre partite
  const prima = await (async () => { await apri(page, '&seme=42'); return page.evaluate(() => window.__esploratore.Q.domande.map((d) => d.testo + d.opzioni.join())); })();
  await apri(page, '&seme=42');
  const dopo = await page.evaluate(() => window.__esploratore.Q.domande.map((d) => d.testo + d.opzioni.join()));
  expect(dopo).toEqual(prima);
});

test('interfaccia: tavola, Tartaglia, divisibilità, quiz e abbinamenti su telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await apri(page);
  const fuori = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  // tavola: 7 × 8 = 56 compare due volte in una tavola 10 × 10 (7·8 e 8·7)
  await page.click('#griglia td[data-r="7"][data-c="8"]');
  await expect(page.locator('#isp-tavola')).toContainText('2 volte');
  // su telefono il dettaglio del numero toccato è in vista (foglio fisso in basso), non sotto tutta la tavola
  await page.fill('#lato', '20'); await page.click('#vai-tavola');
  await page.locator('#griglia td[data-r="3"][data-c="4"]').click();
  const isp = await page.locator('#isp-tavola').boundingBox();
  expect(isp && isp.y >= 0 && isp.y + isp.height <= 844).toBe(true);
  await expect(page.locator('#isp-tavola')).toContainText('12');
  await page.fill('#lato', '10'); await page.click('#vai-tavola');
  await page.click('#griglia td[data-r="7"][data-c="8"]');
  await page.check('#e-quadrati');
  expect(await page.locator('#griglia td.quadrato').count()).toBe(await page.evaluate(() => [...document.querySelectorAll('#griglia td')].filter((t) => Number.isInteger(Math.sqrt(+t.dataset.v))).length));
  await page.check('#basi-tavola input[data-base="2"]');
  await page.check('#basi-tavola input[data-base="3"]');
  expect(await page.locator('#griglia td.tinto').count()).toBe(await page.evaluate(() => [...document.querySelectorAll('#griglia td')].filter((t) => +t.dataset.v % 6 === 0).length));
  expect(await fuori()).toBe(true);
  // Tartaglia
  await page.click('[data-sez="tartaglia"]');
  await page.click('#triangolo .ct[data-n="6"][data-k="2"]');
  await expect(page.locator('#isp-tartaglia')).toContainText('1 + 2 + 3 + 4 + 5');
  expect(await page.locator('#triangolo .mazza').count()).toBe(5);
  await page.fill('#righe', '25'); await page.click('#vai-tartaglia');
  await page.check('#t-11');
  await expect(page.locator('#triangolo .riga-t').last().locator('[data-b="11"]')).toHaveText((11n ** 24n).toLocaleString('it-IT'));
  expect(await fuori()).toBe(true);
  // divisibilità
  await page.click('[data-sez="divisibilita"]');
  await page.fill('#numero', '1331'); await page.click('#analizza');
  await expect(page.locator('#esiti .esito.si')).toHaveCount(1);
  await expect(page.locator('#esiti')).toContainText('÷ 11: sì');
  // quiz: rispondere sbagliato mostra la giusta e il perché, niente penalità
  await page.click('[data-sez="quiz"]');
  const g = await page.evaluate(() => window.__esploratore.Q.domande[0].giusta);
  await expect(page.locator('#prossima')).toBeDisabled();   // sempre al suo posto, spento finché non si risponde
  await page.click(`#opzioni button[data-i="${(g + 1) % 4}"]`);
  await expect(page.locator('#opzioni .giusta')).toHaveCount(1);
  await expect(page.locator('#quiz-punti')).toHaveText('0 giuste');
  await expect(page.locator('#prossima')).toBeEnabled();
  // abbinamenti
  await page.click('[data-sez="abbina"]');
  await page.click('#col-divisori [data-d="2"]'); await page.click('#col-regole [data-r="3"]');
  await expect(page.locator('#abbina-esito')).toContainText('regola del 3');
  await page.click('#col-divisori [data-d="2"]'); await page.click('#col-regole [data-r="2"]');
  await expect(page.locator('#abbina-punti')).toHaveText('1 di 7');
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$/.test(document.querySelector('main').innerText))).toBe(false);
  expect(await fuori()).toBe(true);
  expect(errori).toEqual([]);
});
