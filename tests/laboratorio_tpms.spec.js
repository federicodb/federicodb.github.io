// @ts-check
// Laboratorio TPMS (content/apps/laboratorio_tpms.html, dicembre 2026): stampante Bambu Lab, materiale e misure del
// pezzo stampato («Rigenera»: cambia il solido, cella e pareti restano in mm; «Scala tutto»: fattore k sull'esportazione),
// 3MF centrato sul piatto, telefono senza scorrimento orizzontale. Gancio ?test → window.__tpms.
// L'anteprima e l'esportazione vera chiedono WebGPU: in headless arriva con Vulkan; dove manca, quei test si saltano.
const { test, expect } = require('@playwright/test');

test.use({ launchOptions: { args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan'] } });

const URL = '/content/apps/laboratorio_tpms.html?test';

function sorveglia(page) {
  const errori = [];
  page.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errori.push('console: ' + m.text()); });
  return errori;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('orfini_cookie_consent', 'rejected'); localStorage.removeItem('orfini_tpms_v1'); } catch (e) { /* */ } });
});

async function apri(page) {
  await page.goto(URL);
  await page.waitForFunction(() => window.__tpms, null, { timeout: 15000 });
}

test('misure del pezzo: ingombri dei solidi, Rigenera, Scala tutto e ritorno', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page);
  const r = await page.evaluate(() => {
    const T = window.__tpms, out = {};
    T.scegli('mode', 0); T.scegli('solid', 0); T.S.R = 40; T.scegli('R', 40);
    out.cubo = T.misureUscita();                              // lato 2R/√3
    T.scegli('solid', 1); out.sfera = T.misureUscita();       // 2R
    T.scegli('solid', 3); out.toro = T.misureUscita();        // 1,88R × 0,6R
    T.scegli('solid', 6);
    const cella = T.S.cell, spessore = T.S.thick;
    T.impostaMisura(0, 150);
    out.rigenera = { m: T.misureUscita(), R: T.S.R, cella: T.S.cell, spessore: T.S.thick, k: T.S.outK };
    T.scegli('outMode', 1);
    T.impostaMisura(2, 75);
    out.scala = { m: T.misureUscita(), R: T.S.R, k: T.S.outK, cons: T.consigliStampa().map((c) => c[1]).join(' | ') };
    T.scegli('outMode', 0);                                   // la misura stampata resta, il fattore passa nel solido
    out.ritorno = { m: T.misureUscita(), R: T.S.R, k: T.S.outK };
    out.cellaSpessore = [cella, spessore];
    return out;
  });
  const R = 40;
  r.cubo.forEach((v) => expect(v).toBeCloseTo(2 * R / Math.sqrt(3), 3));
  r.sfera.forEach((v) => expect(v).toBeCloseTo(2 * R, 3));
  expect(r.toro[0]).toBeCloseTo(1.88 * R, 3); expect(r.toro[2]).toBeCloseTo(0.6 * R, 3);
  expect(r.rigenera.m[0]).toBeCloseTo(150, 1);
  expect(r.rigenera.k).toBe(1);
  expect([r.rigenera.cella, r.rigenera.spessore]).toEqual(r.cellaSpessore);
  expect(r.scala.m[2]).toBeCloseTo(75, 1);
  expect(r.scala.k).toBeCloseTo(0.5, 3);
  expect(r.scala.R).toBeCloseTo(r.rigenera.R, 6);
  expect(r.scala.cons).toMatch(/moltiplicata per 0,50/);
  expect(r.ritorno.m[2]).toBeCloseTo(75, 1);
  expect(r.ritorno.k).toBe(1);
  expect(r.ritorno.R).toBeCloseTo(r.rigenera.R / 2, 2);
  expect(errori).toEqual([]);
});

test('stampanti: entra / non entra, Adatta al piatto, avvisi di materiale', async ({ page }) => {
  const errori = sorveglia(page);
  await apri(page);
  await page.evaluate(() => { const T = window.__tpms; T.scegli('mode', 0); T.scegli('solid', 1); T.impostaMisura(0, 200); });
  await page.selectOption('#stampante', 'mini');
  await expect(page.locator('#stampaFit')).toContainText('non entra nella A1 mini');
  await expect(page.locator('#stampaFit')).toHaveClass(/no/);
  await expect(page.locator('#exp3mf')).toBeDisabled();
  await page.click('#adatta');
  await expect(page.locator('#stampaFit')).toContainText('170 × 170 × 170 mm · entra nella A1 mini');
  expect(await page.inputValue('#outX')).toBe('170');
  // tabella stampanti come nelle altre app con stampa 3D
  const st = await page.evaluate(() => window.__tpms.STAMPANTI);
  expect([st.mini.piatto, st.a1.piatto, st.p2s.piatto, st.p2s.z]).toEqual([180, 256, 238, 256]);
  // ABS su una stampante aperta: avviso; sulla P2S no
  await page.selectOption('#pmat', '3');
  await expect(page.locator('#stampaConsigli')).toContainText('imbarca');
  await page.selectOption('#stampante', 'p2s');
  await expect(page.locator('#stampaConsigli')).not.toContainText('imbarca');
  // parete sottile in «Scala tutto»
  await page.evaluate(() => { const T = window.__tpms; T.scegli('pmat', 0); T.scegli('variant', 0); T.scegli('outMode', 1); T.impostaMisura(0, 40); });
  await expect(page.locator('#stampaConsigli')).toContainText('ne servono almeno 0,8');
  expect(errori).toEqual([]);
});

test('3MF: unità mm, pezzo al centro del piatto della stampante scelta; STL con la stessa mesh', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(async () => {
    const T = window.__tpms;
    // tetraedro di prova, appoggiato e centrato da preparaMesh
    const mesh = { V: new Float32Array([10, 10, 5, 30, 10, 5, 10, 30, 5, 10, 10, 25]), T: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), nv: 4, nt: 4 };
    const mis = T.preparaMesh(mesh, 2);
    const xml = new TextDecoder().decode(T.modello3MF(mesh, 'Prova <1>', T.STAMPANTI.mini));
    const zip = await T.crea3MF(mesh, 'Prova', T.STAMPANTI.a1);
    const stl = T.toSTL(mesh);
    return { mis, V: [...mesh.V], xml, pk: [zip[0], zip[1]], stlN: new DataView(stl.buffer).getUint32(80, true), stlLen: stl.length };
  });
  expect(r.mis).toEqual([40, 40, 40]);
  expect(Math.min(r.V[2], r.V[5], r.V[8], r.V[11])).toBe(0);
  expect(r.xml).toContain('unit="millimeter"');
  expect(r.xml).toContain('transform="1 0 0 0 1 0 0 0 1 90 90 0"');
  expect(r.xml).toContain('Prova &lt;1&gt;');
  expect((r.xml.match(/<triangle /g) || []).length).toBe(4);
  expect(r.pk).toEqual([0x50, 0x4b]);
  expect(r.stlN).toBe(4); expect(r.stlLen).toBe(84 + 4 * 50);
});

test('telefono: scena ferma sotto la testata, niente scorrimento orizzontale, nei due temi', async ({ page }) => {
  const errori = sorveglia(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const tema of ['dark', 'light']) {
    await page.addInitScript((t) => { try { localStorage.setItem('orfini_theme', t); } catch (e) { /* */ } }, tema);
    await apri(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const top = await page.evaluate(() => document.getElementById('view').getBoundingClientRect().top);
    const testata = await page.evaluate(() => document.querySelector('.ok-testata').getBoundingClientRect().bottom);
    expect(Math.abs(top - testata)).toBeLessThan(8);
  }
  expect(errori).toEqual([]);
});

test('con WebGPU: anteprima, poi STL scaricato con le misure scritte e base a quota zero', async ({ page }) => {
  test.setTimeout(120000);
  await apri(page);
  const gpu = await page.waitForFunction(() => window.__tpms.pronta() || document.getElementById('msg').classList.contains('on'), null, { timeout: 20000 }).then(() => page.evaluate(() => window.__tpms.pronta()));
  test.skip(!gpu, 'WebGPU non disponibile in questo Chromium');
  await page.waitForFunction(() => /Pieno/.test(document.getElementById('frac').textContent), null, { timeout: 30000 });
  await page.evaluate(() => { const T = window.__tpms; T.scegli('mode', 0); T.scegli('solid', 0); T.scegli('N', 96); T.impostaMisura(0, 60); });
  await page.waitForTimeout(1500);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.click('#exp')]);
  expect(dl.suggestedFilename()).toMatch(/^giroide_cubo_60x60x60mm_a1_pla\.stl$/);
  const fs = require('fs');
  const buf = fs.readFileSync(await dl.path());
  const n = buf.readUInt32LE(80);
  expect(buf.length).toBe(84 + n * 50);
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let t = 0; t < n; t++) for (let v = 0; v < 3; v++) for (let a = 0; a < 3; a++) {
    const x = buf.readFloatLE(84 + t * 50 + 12 + v * 12 + a * 4); if (x < mn[a]) mn[a] = x; if (x > mx[a]) mx[a] = x;
  }
  expect(mn[2]).toBeCloseTo(0, 3);
  expect(mx[0] - mn[0]).toBeCloseTo(60, 0);
  expect((mn[0] + mx[0]) / 2).toBeCloseTo(0, 1);
});

test('senza WebGPU dentro un\'altra app Android: invito ad aprire in Chrome', async ({ browser }) => {
  const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9a; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36' });
  const page = await ctx.newPage();
  await page.addInitScript(() => { delete Navigator.prototype.gpu; });
  await page.goto(URL);
  await expect(page.locator('#msg')).toHaveClass(/on/);
  await expect(page.locator('#msgT')).toHaveText('Aprire la pagina in Chrome');
  await expect(page.locator('#msgA a')).toHaveAttribute('href', /^intent:\/\/.*laboratorio_tpms\.html.*package=com\.android\.chrome;end$/);
  await ctx.close();
});

test('GPU disconnessa: si riparte con la grafica leggera e si torna a quella piena', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => {
    const o = GPUAdapter.prototype.requestDevice;
    GPUAdapter.prototype.requestDevice = async function (...a) { const d = await o.apply(this, a); window.__dev = d; return d; };
    if (!sessionStorage.getItem('giro')) { sessionStorage.setItem('giro', '1'); localStorage.removeItem('orfini_tpms_gpu_leggera'); }
  });
  await apri(page);
  const gpu = await page.waitForFunction(() => window.__tpms.pronta() || document.getElementById('msg').classList.contains('on'), null, { timeout: 20000 }).then(() => page.evaluate(() => window.__tpms.pronta()));
  test.skip(!gpu, 'WebGPU non disponibile in questo Chromium');
  await page.evaluate(() => window.__dev.destroy());
  await expect(page.locator('#msgT')).toHaveText('La GPU si è disconnessa');
  await page.locator('#msgA button').click();
  await page.waitForFunction(() => window.__tpms && window.__tpms.pronta(), null, { timeout: 20000 });
  await expect(page.locator('#gpuMsg')).toContainText('grafica leggera');
  expect(await page.locator('#N').inputValue()).toBe('64');
  await expect(page.locator('#msg')).not.toHaveClass(/on/);
  await page.locator('#gpuMsg button.link').click();
  await page.waitForFunction(() => window.__tpms && window.__tpms.pronta(), null, { timeout: 20000 });
  await expect(page.locator('#gpuMsg')).not.toContainText('grafica leggera');
  expect(await page.evaluate(() => localStorage.getItem('orfini_tpms_gpu_leggera'))).toBeNull();
});
