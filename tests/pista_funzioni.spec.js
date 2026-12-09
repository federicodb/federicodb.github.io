// @ts-check
// Pista di Funzioni 3D (content/apps/pista_funzioni.html, dicembre 2026): un percorso unico di livelli
// (rette, parabole, funzioni), sempre nuovi e mai ripetuti, ciascuno vinto dalla soluzione di riferimento
// e non dalla pista iniziale; formule disegnate; famiglie di funzioni riconosciute e trasformate in cursori;
// «Spiegami» collegato alla scena dell'argomento; impaginazione sul telefono.
// Il motore fisico e il generatore dei livelli sono puri: window.PistaMotore.
const { test, expect } = require('@playwright/test');

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

const URL = '/content/apps/pista_funzioni.html';
const SPIEGA = '/content/apps/pista_funzioni_spiegazione.html';

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text()); });
  return errori;
}

async function apri(page, query = '') {
  await page.goto(URL + (query ? query + '&test' : '?test'));
  await page.waitForFunction(() => window.__pista);
  await expect(page.locator('#titolo-liv')).not.toHaveText('Caricamento…');
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', 'rejected'); } catch (e) { /* */ } });
});

test('ogni livello di 3 set: la soluzione prende tutte le stelle, la pista iniziale no, nessun livello doppio', async ({ page }) => {
  test.setTimeout(240000);
  const errori = sorveglia(page);
  await apri(page);
  const ko = await page.evaluate(() => {
    const M = window.PistaMotore, out = [];
    for (const seme of [11, 2026, 777777]) {
      const livelli = M.generaSet(seme), firme = new Set();
      if (livelli.length !== M.PERCORSO.length) out.push(`seme ${seme}: ${livelli.length} livelli`);
      livelli.forEach((l) => {
        const copia = (ps) => ps.map((p) => Object.assign({}, p));
        // controllo completo, senza le scorciatoie usate durante il gioco
        if (!M.simulaTutto(l, copia(l.soluzioneRif)).vinta) out.push(`seme ${seme} ${l.id}: soluzione non vince`);
        if (M.simulaTutto(l, copia(l.iniziali)).vinta) out.push(`seme ${seme} ${l.id}: vinto in partenza`);
        if (l.soluzioneRif.length > l.par) out.push(`seme ${seme} ${l.id}: soluzione oltre il par`);
        if (firme.has(l.firma)) out.push(`seme ${seme} ${l.id}: due livelli uguali nello stesso set`);
        firme.add(l.firma);
      });
    }
    return out;
  });
  expect(ko).toEqual([]);
  expect(errori).toEqual([]);
});

test('livelli mai ripetuti: «Un altro così» e «Nuovo set» danno sempre livelli nuovi; ?seme= li fissa per la classe', async ({ page }) => {
  test.setTimeout(90000);
  const errori = sorveglia(page);
  await apri(page, '?livello=1');
  const firme = [await page.evaluate(() => window.__pista.stato.livelli.r1.firma)];
  for (let i = 0; i < 6; i++) {
    await page.locator('#btn-altro').click();
    firme.push(await page.evaluate(() => window.__pista.stato.livelli.r1.firma));
  }
  await page.locator('#btn-nuovo-set').click();
  firme.push(await page.evaluate(() => window.__pista.stato.livelli.r1.firma));
  expect(new Set(firme).size).toBe(firme.length);
  // dopo un ricaricamento il registro dei livelli visti resta: il primo livello è ancora nuovo
  await apri(page, '?livello=1');
  expect(firme).not.toContain(await page.evaluate(() => window.__pista.stato.livelli.r1.firma));

  const conSeme = async () => { await apri(page, '?seme=4242&livello=9'); return page.evaluate(() => window.__pista.stato.livelli.p4.firma); };
  expect(await conSeme()).toBe(await conSeme());
  expect(errori).toEqual([]);
});

test('percorso progressivo: frecce, «Vai a» un argomento, mappa completa', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page, '?livello=1');
  await expect(page.locator('#titolo-liv')).toContainText('1.');
  await page.locator('#btn-succ').click();
  await expect(page.locator('#titolo-liv')).toContainText('2.');
  await page.locator('#sel-argomento').selectOption({ label: 'Funzioni · goniometriche' });
  await expect(page.locator('#cap-badge')).toHaveText('Funzioni · goniometriche');
  await expect(page.locator('#titolo-liv')).toContainText('seno');
  const tot = await page.evaluate(() => window.PistaMotore.PERCORSO.length);
  await page.locator('#piega-percorso summary').click();
  await expect(page.locator('#mappa-livelli .gemma')).toHaveCount(tot);
  expect(errori).toEqual([]);
});

test('Nerdamer e famiglie: dalla formula ai cursori', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page, '?argomento=f1');
  const scrivi = async (testo) => {
    const card = page.locator('.curva-card').first();
    await card.locator('.nerd-riga input').fill(testo);
    await card.locator('.nerd-riga button').click();
    return card;
  };
  const casi = [
    ['abs(2x - 4) + 1', 'con modulo', 3, ['2', '2', '1']],
    ['3/sqrt(x - 1) - 2', 'irrazionale fratta', 3, ['3', '1', '-2']],
    ['4/(x + 2)', 'razionale fratta', 3, ['4', '-2', '0']],
    ['-1,5 sin(x) + 2', 'goniometrica', 3, ['-1.5', '0', '2']],
    ['x^3 - 3x', 'razionale intera di grado 3', 4, null],
    ['2sqrt(5 - x)', 'irrazionale intera', 3, ['2', '5', '0']]
  ];
  for (const [testo, classe, cursori, valori] of casi) {
    const card = await scrivi(testo);
    await expect(card.locator('.curva-meta')).toContainText(classe);
    await expect(card.locator('.param')).toHaveCount(cursori);
    if (valori) expect(await card.locator('.param input[type="number"]').evaluateAll((els) => els.map((e) => e.value))).toEqual(valori);
  }
  // un cursore riscrive la formula
  const card = await scrivi('0.5*abs(x - 2) - 1');
  await card.locator('.param').nth(2).getByRole('button', { name: 'Aumenta k' }).click();
  await expect(card.locator('.nerd-riga input')).toHaveValue('0.5*abs(x - 2) - 0.5');
  // una formula sbagliata spiega che cosa non va
  await scrivi('2x + ');
  await expect(page.locator('.nerd-err').first()).not.toBeEmpty();
  expect(errori).toEqual([]);
});

test('formule disegnate con KaTeX, niente LaTeX in chiaro, in ogni mondo', async ({ page }) => {
  const errori = sorveglia(page);
  for (const arg of ['r3', 'p6', 'f3', 'f5']) {
    await apri(page, '?argomento=' + arg);
    await expect(page.locator('.curva-tex .katex').first()).toBeVisible();
    expect(await page.locator('.katex-error').count()).toBe(0);
    const testo = await page.locator('main').innerText();
    expect(testo).not.toMatch(/\$|\\frac|\\le|\\quad|\\sqrt|\\left/);
  }
  expect(errori).toEqual([]);
});

test('Spiegami: testata = spiegazione intera, pannello = scena dell’argomento', async ({ page }) => {
  test.setTimeout(150000);
  const errori = sorveglia(page);
  await apri(page);
  const frame = page.locator('#explainFrame');

  await page.locator('.ok-testata [data-explain]').click();
  await expect(page.locator('#explain')).toBeVisible();
  await expect(frame).toHaveAttribute('src', 'pista_funzioni_spiegazione.html?embed=1');
  await page.locator('#explainClose').click();
  await expect(page.locator('#explain')).toBeHidden();

  const attese = { r2: 'rette', p1: 'vertice', p3: 'apertura', p5: 'classica', p6: 'radici', p7: 'dominio', p12: 'piste', f2: 'funzioni', f6: 'onde' };
  for (const [arg, scena] of Object.entries(attese)) {
    await apri(page, '?argomento=' + arg);
    await page.locator('#piega-aiuto summary').click();
    await page.locator('#btn-spiega-livello').click();
    await expect(frame).toHaveAttribute('src', `pista_funzioni_spiegazione.html?embed=1#${scena}`);
    await page.keyboard.press('Escape');
    await expect(page.locator('#explain')).toBeHidden();
  }
  expect(errori).toEqual([]);
});

test('spiegazione: ogni scena è raggiungibile con #id e le stelle disegnate vengono prese', async ({ page }) => {
  const errori = sorveglia(page);
  await page.goto(SPIEGA + '?test');
  await page.waitForFunction(() => window.__spiegazione);
  const r = await page.evaluate(() => {
    const { SC, stelle } = window.__spiegazione;
    return {
      ids: SC.map((s) => s.id), durata: SC.at(-1).b,
      contigue: SC.every((s, i) => i === 0 || s.a === SC[i - 1].b),
      prese: Object.entries(stelle).filter(([, v]) => !v.every((s) => s[2] < 10)).map(([k]) => k),
    };
  });
  expect(r.ids).toEqual(['intro', 'rette', 'vertice', 'apertura', 'classica', 'radici', 'dominio', 'piste', 'funzioni', 'onde', 'moto', 'end']);
  expect(r.durata).toBeGreaterThanOrEqual(60);
  expect(r.durata).toBeLessThanOrEqual(110);
  expect(r.contigue).toBe(true);
  expect(r.prese).toEqual([]);
  for (const id of ['rette', 'funzioni', 'onde', 'dominio']) {
    await page.goto(`${SPIEGA}?embed=1#${id}`);
    await expect(page.locator('.chap[aria-current="true"]')).toHaveCount(1);
  }
  expect(errori).toEqual([]);
});

test('riquadro della parabola: vertice, radici, scomposta solo se esatta, dominio a parte; niente scorrimento orizzontale', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const errori = sorveglia(page);
  await apri(page, '?argomento=p5');
  const card = page.locator('.curva-card').first();
  const meta = card.locator('.curva-meta');
  const scrivi = async (t) => { await card.locator('.nerd-riga input').fill(t); await card.locator('.nerd-riga button').click(); };
  await scrivi('0.5(x-2)(x+4)');
  await expect(meta.locator('dt')).toHaveText(['Vertice', 'Asse y', 'Radici', 'Scomposta']);
  await scrivi('0.25x^2 - 2');
  await expect(meta.locator('dt')).toHaveText(['Vertice', 'Asse y', 'Radici', 'Scomposta']);   // righe fisse
  await expect(meta.locator('dd').nth(2).locator('.katex-html .sqrt')).toHaveCount(1);
  await expect(meta.locator('dd').nth(3).locator('.katex-html .sqrt')).toHaveCount(2);         // (x − 2√2)(x + 2√2)
  await scrivi('x^2 + 1');
  await expect(meta).toContainText('nessuna');
  await expect(meta.locator('dt')).toHaveText(['Vertice', 'Asse y', 'Radici', 'Scomposta']);
  const dom = card.locator('.dominio-check input');
  if (!(await dom.isChecked())) await dom.check();
  await expect(meta.locator('dt').last()).toHaveText('Dominio');
  await expect(card.locator('.curva-tex .katex-mathml')).not.toContainText('≤');
  const r = await page.evaluate(() => ({
    pagina: document.documentElement.scrollWidth - innerWidth,
    scorrono: [...document.querySelectorAll('.curva-card *')].filter((e) => !e.closest('.katex-mathml') && e.tagName !== 'INPUT' && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible').length,
  }));
  expect(r).toEqual({ pagina: 0, scorrono: 0 });
  expect(errori).toEqual([]);
});

test('telefono: pista sopra i comandi, ferma scorrendo, cursori subito sotto il livello', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = sorveglia(page);
  await apri(page, '?argomento=f1');
  const m = await page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    return { testata: r('.ok-testata').bottom, scenaTop: r('.scena').top, scenaBottom: r('.scena').bottom, comandi: r('.comandi').top, cursori: r('.curva-card .parametri-grid').bottom };
  });
  expect(m.scenaTop - m.testata).toBeLessThan(30);        // nessun vuoto tra testata e pista
  expect(m.comandi).toBeGreaterThanOrEqual(m.scenaBottom); // la pista non copre i comandi
  expect(m.cursori).toBeLessThan(844 * 2);                 // pista, livello e cursori in meno di due schermate
  await page.evaluate(() => window.scrollTo(0, 900));
  const dopo = await page.evaluate(() => document.querySelector('.scena').getBoundingClientRect().top);
  expect(dopo).toBeGreaterThanOrEqual(0);                  // sticky sotto la testata
  expect(dopo).toBeLessThan(160);
  expect(errori).toEqual([]);
});

test('grafica: cielo in parallasse a strati (fermo con «Riduci effetti»), biglie a istanze, nei due temi e in 3D', async ({ page }) => {
  const errori = sorveglia(page);
  const spost = () => page.evaluate(() => Object.fromEntries(window.__pista.cielo.strati.map((s) => [s.st.nome, s.u.spost.value.toArray()])));
  await apri(page, '?argomento=p1');
  expect(await page.evaluate(() => window.__pista.cielo.strati.map((s) => s.st.nome))).toEqual(['lontane', 'nebulosa', 'medie', 'vicine']);
  // il puntatore sposta gli strati vicini più di quelli lontani
  const box = await page.locator('#tela-wrap').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(1500);
  const a = await spost();
  await page.mouse.move(box.x + box.width * 0.95, box.y + box.height / 2);
  await page.waitForTimeout(1500);
  const b = await spost();
  const dVicine = Math.abs(b.vicine[0] - a.vicine[0]), dLontane = Math.abs(b.lontane[0] - a.lontane[0]);
  expect(dVicine).toBeGreaterThan(0.2);
  expect(dVicine).toBeGreaterThan(dLontane * 3);
  // lancio: le biglie sono istanze di un solo InstancedMesh
  await page.locator('#btn-lancia').click();
  await expect.poll(() => page.evaluate(() => window.__pista.instBiglie.count)).toBeGreaterThan(2);
  // Vista 3D e tema chiaro: si ridisegna senza errori, il cielo resta (stelle d'inchiostro)
  await page.locator('#btn-vista-3d').click();
  await page.waitForTimeout(400);
  await page.locator('[data-ok-tema]').click();
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.__pista.cielo.strati.length)).toBe(4);

  // Riduci effetti: il cielo resta fermo
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await apri(page, '?argomento=p1');
  const c = await spost();
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.waitForTimeout(1200);
  expect(await spost()).toEqual(c);
  expect(errori).toEqual([]);
});

test('il riquadro della formula non cambia altezza al variare dei parametri: i cursori restano fermi', async ({ page }) => {
  for (const vista of [{ width: 1366, height: 900 }, { width: 360, height: 760 }]) {
    await page.setViewportSize(vista);
    await apri(page, '?argomento=p5');
    const card = page.locator('.curva-card').first();
    await card.locator('.nerd-riga input').fill('0.5x^2 + 2x - 0.5');
    await card.locator('.nerd-riga button').click();
    const misura = () => card.evaluate((c) => [c.querySelector('.curva-formula').getBoundingClientRect().height, c.querySelector('.parametri-grid').getBoundingClientRect().top - c.getBoundingClientRect().top]);
    const prima = await misura();
    const piu = card.locator('.param').nth(2).locator('button').last();
    for (let i = 0; i < 6; i++) {          // c da −0,5 a 2,5: radici irrazionali, intere, doppie, nessuna
      await piu.click();
      const ora = await misura();
      expect(Math.abs(ora[0] - prima[0]), `altezza del riquadro a ${vista.width}px`).toBeLessThan(1);
      expect(Math.abs(ora[1] - prima[1]), `posizione dei cursori a ${vista.width}px`).toBeLessThan(1);
    }
  }
});
