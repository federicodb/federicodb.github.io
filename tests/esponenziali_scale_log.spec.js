// @ts-check
// Esponenziali e scale logaritmiche (content/apps/esponenziali_scale_log.html, dicembre 2026): cinque tappe per le
// lezioni (?tappa=reale|righello|decade|carte|sfida, ?seme= per la sfida). Gancio ?test → window.__esp.
const { test, expect } = require('@playwright/test');
const { expectFormuleDisegnate } = require('./helpers/formule');

const URL = '/content/apps/esponenziali_scale_log.html?test';
const TAPPE = ['reale', 'righello', 'decade', 'carte', 'sfida'];

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text()); });
  return errori;
}
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', 'rejected'); } catch (e) { /* */ } });
});

test('ogni tappa si apre dal suo indirizzo, con le formule disegnate e senza scorrimento orizzontale sul telefono', async ({ page }) => {
  const errori = sorveglia(page);
  for (const v of [[1366, 860], [390, 844]]) {
    await page.setViewportSize({ width: v[0], height: v[1] });
    for (const t of TAPPE) {
      await page.goto(`${URL}&tappa=${t}&seme=5`);
      await page.waitForFunction(() => window.__esp);
      await expect(page.locator('.tappe [aria-current="step"]')).toHaveCount(1);
      expect(await page.evaluate(() => window.__esp.S.tappa)).toBe(t);
      await expectFormuleDisegnate(page, `${t} ${v[0]}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(v[0]);
    }
  }
  expect(errori).toEqual([]);
});

test('esponente reale: troncamenti sotto il numero, cifre che si fermano, radice della frazione ridotta', async ({ page }) => {
  await page.goto(URL + '&tappa=reale');
  await page.waitForFunction(() => window.__esp);
  const r = await page.evaluate(() => {
    const E = window.__esp, ap = E.approssimazioni(Math.PI, 4);
    return { q: ap.map((a) => a.q), den: ap.map((a) => a.den), ferme: E.cifreFerme(Math.pow(2, 3.14), Math.pow(2, Math.PI))[0] };
  });
  expect(r.q).toEqual([3, 3.1, 3.14, 3.141, 3.1415]);
  expect(r.den).toEqual([1, 10, 100, 1000, 10000]);
  expect(r.ferme).toBe('8,8');
  for (let i = 0; i < 2; i++) await page.click('#cifra');
  await expect(page.locator('#righe tr')).toHaveCount(3);
  // 3,14 = 157/50: radice cinquantesima
  await expect(page.locator('#righe tr').nth(2).locator('.katex-mathml')).toContainText('50');
  await expect(page.locator('#righe tr.ultima .ferme')).toHaveText('8,8');
  await page.click('#daccapo');
  await expect(page.locator('#righe tr')).toHaveCount(1);
});

test('righello: sull\'asse log lo stesso tratto vale sempre ×2, su quello lineare sempre +100', async ({ page }) => {
  await page.goto(URL + '&tappa=righello');
  await page.waitForFunction(() => window.__esp);
  const letture = [];
  for (const u of [0, 0.4, 0.8]) {
    await page.evaluate((x) => { const E = window.__esp; E.S.posLin = x; E.S.posLog = x; E.disegna(); }, u);
    letture.push(await page.evaluate(() => [...document.querySelectorAll('#g2 .g-righello')].map((g) => g.querySelector('text').textContent)));
  }
  for (const l of letture) expect(l).toEqual(['+100', '×2']);
  // trascinamento vero, lungo: il righello deve seguire il puntatore fino alla fine (prima si fermava al primo passo)
  await page.evaluate(() => { const E = window.__esp; E.S.posLin = 0; E.S.posLog = 0; E.disegna(); });
  const r = page.locator('#g2 .g-righello').nth(1).locator('rect');
  const b = await r.boundingBox();
  const asse = await page.locator('#g2 .g-fascia').nth(1).boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await page.mouse.move(asse.x + asse.width * 0.55, b.y + b.height / 2, { steps: 12 });
  const aMeta = await page.evaluate(() => window.__esp.S.posLog);
  await page.mouse.move(asse.x + asse.width * 0.85, b.y + b.height / 2, { steps: 12 }); await page.mouse.up();
  const quasiInFondo = await page.evaluate(() => window.__esp.S.posLog);
  expect(aMeta).toBeGreaterThan(0.35);
  expect(quasiInFondo).toBeGreaterThan(aMeta + 0.2);
  await expect(page.locator('#g2 .g-righello').nth(1).locator('text').first()).toHaveText('×2');
  // le letture sono tonde: il capo sinistro è 1, 1,25, 1,5, 2, 2,5, 3 … per una potenza di 10
  const sx = await page.locator('#g2 .g-righello').nth(1).locator('text.valore').first().textContent();
  expect(sx).toMatch(/^(1|1,25|1,5|2|2,5|3|4|5|6|7|8|9)(0{0,2})$/);
  // un tocco sull'asse lineare porta lì il righello
  const fl = await page.locator('#g2 .g-fascia').first().boundingBox();
  await page.mouse.click(fl.x + fl.width * 0.75, fl.y + fl.height / 2);
  expect(await page.evaluate(() => window.__esp.S.posLin)).toBeGreaterThan(0.6);
  // tastiera: freccia a destra = +10 sull'asse lineare
  const prima = await page.evaluate(() => window.__esp.S.posLin);
  await page.locator('#g2 .g-righello').first().focus(); await page.keyboard.press('ArrowLeft');
  expect(await page.evaluate(() => window.__esp.S.posLin)).toBeCloseTo(prima - 0.01, 6);
  await page.click('#segna');
  await expect(page.locator('#g2 .g-segnato')).toHaveCount(2);
});

test('tre carte: ogni famiglia è dritta solo sulla sua carta; formula scritta letta da nerdamer', async ({ page }) => {
  await page.goto(URL + '&tappa=carte');
  await page.waitForFunction(() => window.__esp);
  const dritte = async () => page.evaluate(() => [...document.querySelectorAll('.carta')].filter((c) => c.classList.contains('dritta')).map((c) => c.id));
  expect(await dritte()).toEqual(['carta-linlog']);
  await page.click('#famiglie [data-f="pot"]'); expect(await dritte()).toEqual(['carta-loglog']);
  await page.click('#famiglie [data-f="ret"]'); expect(await dritte()).toEqual(['carta-linlin']);
  await page.click('#famiglie [data-f="tua"]');
  await page.fill('#formula', '10/x'); expect(await dritte()).toEqual(['carta-loglog']);
  await page.fill('#formula', '3*2^x'); expect(await dritte()).toEqual(['carta-linlog']);
  await page.fill('#formula', 'x^2+1'); expect(await dritte()).toEqual([]);
  await expectFormuleDisegnate(page, 'formula tua');
});

test('sfida: numeri a mente, la carta giusta raddrizza la legge, quattro risposte diverse', async ({ page }) => {
  await page.goto(URL + '&tappa=sfida');
  await page.waitForFunction(() => window.__esp);
  const r = await page.evaluate(() => {
    const E = window.__esp, out = [];
    for (let s = 1; s <= 300; s++) {
      const L = E.nuovaLegge(s), carta = E.CARTE.find((c) => c.id === L.carta);
      out.push({ ok: E.dritta(L.f, carta, carta.xlog ? L.dom.log : L.dom.lin), altre: E.CARTE.filter((c) => c !== carta).some((c) => E.dritta(L.f, c, c.xlog ? L.dom.log : L.dom.lin)),
        opz: L.opzioni.length, distinte: new Set(L.opzioni).size, giusta: L.opzioni[L.giusta] === L.tex,
        interi: L.punti.every(([x, y]) => Number.isInteger(x) && Math.abs(y * 2 - Math.round(y * 2)) < 1e-9 && y <= 2000) });
    }
    return out;
  });
  for (const x of r) { expect(x.ok).toBe(true); expect(x.altre).toBe(false); expect(x.opz).toBe(4); expect(x.distinte).toBe(4); expect(x.giusta).toBe(true); expect(x.interi).toBe(true); }
  // giro completo
  await page.click('.risposte button >> nth=0');
  await expect(page.locator('#opzioni button')).toHaveCount(4);
  const giusta = await page.evaluate(() => window.__esp.S.sf.giusta);
  await page.click(`#opzioni button >> nth=${giusta}`);
  await expect(page.locator('#esito')).toHaveClass(/si/);
  await expect(page.locator('#punti')).toHaveText('Leggi giuste: 1 su 1');
  await expectFormuleDisegnate(page, 'sfida');
});

test('Spiegami: in testata tutta la spiegazione, nelle tre carte la scena della famiglia scelta, Esc chiude', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(URL + '&tappa=carte');
  await page.waitForFunction(() => window.__esp);
  await page.getByRole('button', { name: '▶ Spiegami', exact: true }).click();
  await expect(page.locator('#explain')).toBeVisible();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'esponenziali_scale_log_spiegazione.html?embed=1');
  await page.keyboard.press('Escape');
  await expect(page.locator('#explain')).toBeHidden();
  await page.click('#famiglie [data-f="pot"]');
  await page.getByRole('button', { name: '▶ Perché cambia forma' }).click();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'esponenziali_scale_log_spiegazione.html?embed=1#potenza');
  await page.click('#explainClose');
  await expect(page.locator('#explain')).toBeHidden();
  // nella tappa reale non c'è una scena adatta: niente pulsante
  await page.evaluate(() => window.__esp.vai('reale'));
  await expect(page.locator('#spiega-tappa')).toBeHidden();
});
