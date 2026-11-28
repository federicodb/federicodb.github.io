// @ts-check
// Minigioco della pagina 404 («Fuori dominio», sito/gioco404.js): partenza, salto, scontro,
// record salvato, ripartenza, formule tutte disegnate da KaTeX, Spazio sui link non avvia il gioco.
// Gancio di prova: 404.html?test → window.__gioco404.
const { test, expect } = require('@playwright/test');

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text()); });
  return errori;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('orfini_cookie_consent', JSON.stringify({ necessary: true, analytics: false, functional: false, timestamp: '2026-01-01' }));
      localStorage.removeItem('orfini_404_record');
    } catch (e) { /* */ }
  });
});

async function apri(page) {
  await page.goto('/404.html?test');
  await page.waitForFunction(() => !!window.__gioco404);
}

test('la pagina si apre in attesa, con la battuta disegnata e i link al sito', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page);
  await expect(page.locator('#pista')).toHaveAttribute('data-fase', 'attesa');
  await expect(page.locator('#stato-titolo')).toHaveText('Fuori dominio');
  await expect(page.locator('#riprova')).toBeHidden();
  await expect(page.locator('.math-joke .katex')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Torna alla Home' })).toBeVisible();
  expect(errori).toEqual([]);
});

test('ogni formula del gioco è disegnata da KaTeX senza errori', async ({ page }) => {
  await apri(page);
  const esito = await page.evaluate(() => {
    const g = window.__gioco404;
    const tutte = [...g.LIV1, ...g.LIV2, ...g.LIV3, ...g.VOLO];
    const box = document.createElement('div');
    document.body.appendChild(box);
    const male = [];
    for (const tex of tutte) {
      box.innerHTML = '';
      katex.render(tex, box, { throwOnError: false });
      if (box.querySelector('.katex-error') || !box.querySelector('.katex')) male.push(tex);
    }
    box.remove();
    return { quante: tutte.length, male };
  });
  expect(esito.quante).toBeGreaterThan(40);
  expect(esito.male).toEqual([]);
});

test('Spazio avvia e fa saltare, i punti crescono', async ({ page }) => {
  await apri(page);
  await page.locator('#pista').focus();
  await page.keyboard.down('Space');
  await expect(page.locator('#pista')).toHaveAttribute('data-fase', 'corsa');
  expect(await page.evaluate(() => window.__gioco404.st.giocatore.inAria)).toBe(true);
  await page.keyboard.up('Space');
  await page.waitForTimeout(800);
  const punti = Number(await page.locator('#punti').textContent());
  expect(punti).toBeGreaterThan(0);
  await expect(page.locator('#stato-gioco')).toBeHidden();
});

test('lo scontro chiude la partita, salva il record e Riprova riparte', async ({ page }) => {
  await apri(page);
  await page.evaluate(() => { const g = window.__gioco404; g.parti(); g.st.dist = 120 / 0.025; });
  // un ostacolo proprio davanti all'astromatemauta: il prossimo fotogramma lo colpisce
  await page.evaluate(() => {
    const g = window.__gioco404;
    g.aggiungiOstacolo();
    const o = g.st.ostacoli[g.st.ostacoli.length - 1];
    o.x = 40; o.y = 168 - o.h;
  });
  await expect(page.locator('#pista')).toHaveAttribute('data-fase', 'fine');
  await expect(page.locator('#stato-titolo')).toHaveText('Fuori dominio');
  await expect(page.locator('#stato-testo')).toContainText('Nuovo record');
  const rec = await page.evaluate(() => Number(localStorage.getItem('orfini_404_record')));
  expect(rec).toBeGreaterThanOrEqual(120);
  // subito dopo lo scontro un tasto non fa ripartire per sbaglio
  await page.keyboard.press('Space');
  await expect(page.locator('#pista')).toHaveAttribute('data-fase', 'fine');
  await page.locator('#riprova').click();
  await expect(page.locator('#pista')).toHaveAttribute('data-fase', 'corsa');
  await expect(page.locator('#record')).toHaveText(/REC 00\d{3}/);
});

test('abbassato passa sotto un ostacolo a mezz\'aria, in piedi no', async ({ page }) => {
  await apri(page);
  const esito = await page.evaluate(() => {
    const g = window.__gioco404;
    g.parti();
    const alto = (b) => b.y;
    const inPiedi = g.scatolaGiocatore();
    g.abbassati(true);
    const giu = g.scatolaGiocatore();
    g.abbassati(false);
    g.fine();
    // l'ostacolo «medio» ha la base 31 unità sopra il suolo (168)
    return { cimaInPiedi: alto(inPiedi), cimaGiu: alto(giu), base: 168 - 31 };
  });
  expect(esito.cimaInPiedi).toBeLessThan(esito.base);
  expect(esito.cimaGiu).toBeGreaterThan(esito.base);
});

test('Spazio su un link non avvia il gioco', async ({ page }) => {
  await apri(page);
  await page.getByRole('link', { name: 'Journal' }).focus();
  await page.evaluate(() => document.querySelector('a[href="/journal/"]').addEventListener('click', (e) => e.preventDefault()));
  await page.keyboard.press('Space');
  await expect(page.locator('#pista')).toHaveAttribute('data-fase', 'attesa');
});

test('telefono: tasti Salta e Abbassati, niente scorrimento orizzontale', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto('/404.html?test');
  await page.waitForFunction(() => !!window.__gioco404);
  await expect(page.locator('#tasto-salta')).toBeVisible();
  await expect(page.locator('#stato-testo')).toContainText('Tocca la pista');
  await page.locator('#tasto-salta').tap();
  await expect(page.locator('#pista')).toHaveAttribute('data-fase', 'corsa');
  const largo = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(largo).toBeLessThanOrEqual(0);
  await ctx.close();
});
