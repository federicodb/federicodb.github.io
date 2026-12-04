// @ts-check
// Chaos Lab: il calcolo è preciso, ogni sistema con i suoi parametri resta limitato, le note dicono il vero
// (soglia di Lorenz, raddoppio del periodo di Rössler) e l'effetto farfalla misura il tasso di crescita giusto.
const { test, expect } = require('@playwright/test');

const URL = '/content/apps/attrattori_001_dec25.html?test';

async function apri(page) {
  await page.goto(URL);
  await page.waitForFunction(() => window.__caos);
  await page.evaluate(() => { window.__caos.fermo = true; });
}

test('Runge-Kutta del quarto ordine: errore che scala come h⁴', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(() => {
    const { SISTEMI, rk4 } = window.__caos, T = SISTEMI.lorenz, p = { sigma: 10, rho: 28, beta: 8 / 3 };
    const fino = (h, tFin) => { let s = [1, 1, 1]; for (let i = 0; i < Math.round(tFin / h); i++) s = rk4(T.f, s, p, h); return s; };
    const rif = fino(0.0001, 1), e = (h) => { const s = fino(h, 1); return Math.hypot(s[0] - rif[0], s[1] - rif[1], s[2] - rif[2]); };
    return { e1: e(0.01), e2: e(0.005), passo: e(T.dt) };
  });
  // dimezzando il passo l'errore si divide per circa 16
  // (nel caos il fattore oscilla attorno a 16: si chiede almeno il terzo ordine)
  expect(r.e1 / r.e2).toBeGreaterThan(8);
  expect(r.e1 / r.e2).toBeLessThan(64);
  expect(r.passo).toBeLessThan(1e-5);
});

test('ogni sistema con i parametri di partenza e ai limiti dei cursori resta limitato', async ({ page }) => {
  await apri(page);
  const out = await page.evaluate(() => {
    const { SISTEMI, rk4 } = window.__caos, e = [];
    for (const [nome, T] of Object.entries(SISTEMI)) {
      const base = Object.fromEntries(Object.entries(T.p).map(([k, v]) => [k, v[0]]));
      const prove = [base];
      for (const [k, v] of Object.entries(T.p)) { prove.push({ ...base, [k]: v[1] }); prove.push({ ...base, [k]: v[2] }); }
      prove.forEach((p, n) => {
        let s = T.inizio.slice(), max = 0;
        for (let i = 0; i < 20000; i++) { s = rk4(T.f, s, p, T.dt); max = Math.max(max, ...s.map(Math.abs)); if (!(max < 1e4)) break; }
        if (!(max < 1e4)) e.push(`${nome} ${JSON.stringify(p)}: scappa`);
      });
      // con i parametri di partenza il moto non si ferma su un punto
      let s = T.inizio.slice();
      for (let i = 0; i < 4000; i++) s = rk4(T.f, s, base, T.dt);
      const v = Math.hypot(...T.f(s[0], s[1], s[2], base));
      if (v < 1e-3) e.push(`${nome}: fermo`);
    }
    return e;
  });
  // il controllo di fuga avvisa invece di disegnare NaN: qui elenchiamo i casi che lo fanno scattare (nessuno)
  expect(out).toEqual([]);
});

test('Lorenz: sotto la soglia ρ_H la traiettoria si ferma nel punto C, sopra no', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(() => {
    const { SISTEMI, rk4 } = window.__caos, T = SISTEMI.lorenz;
    const fine = (rho) => {
      const p = { sigma: 10, rho, beta: 8 / 3 }; let s = [1, 1, 1];
      for (let i = 0; i < 60000; i++) s = rk4(T.f, s, p, T.dt);
      return { s, v: Math.hypot(...T.f(s[0], s[1], s[2], p)), c: Math.sqrt(p.beta * (rho - 1)) };
    };
    const sotto = fine(20), sopra = fine(28);
    const nota = T.nota({ sigma: 10, rho: 28, beta: 8 / 3 });
    return { sotto, sopra, nota };
  });
  expect(r.sotto.v).toBeLessThan(1e-4);
  expect(Math.abs(Math.abs(r.sotto.s[0]) - r.sotto.c)).toBeLessThan(1e-3);
  expect(r.sotto.s[2]).toBeCloseTo(19, 3);
  expect(r.sopra.v).toBeGreaterThan(1);
  expect(r.nota).toContain('24{,}74');
});

test('Rössler: con c = 2,5 · 3,5 · 4 · 5,7 i massimi di x sono 1 · 2 · 4 · tanti', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(() => {
    const { SISTEMI, rk4 } = window.__caos, T = SISTEMI.rossler;
    const massimi = (c) => {
      const p = { a: 0.2, b: 0.2, c }; let s = [1, 1, 0];
      for (let i = 0; i < 40000; i++) s = rk4(T.f, s, p, T.dt);   // transitorio
      const m = []; let prima = s, ora = rk4(T.f, s, p, T.dt);
      for (let i = 0; i < 60000; i++) {
        const dopo = rk4(T.f, ora, p, T.dt);
        if (ora[0] > prima[0] && ora[0] >= dopo[0]) m.push(Math.round(ora[0] * 100) / 100);
        prima = ora; ora = dopo;
      }
      return new Set(m.map((x) => x.toFixed(1))).size;
    };
    return [2.5, 3.5, 4, 5.7].map(massimi);
  });
  expect(r.slice(0, 3)).toEqual([1, 2, 4]);
  expect(r[3]).toBeGreaterThan(10);
});

test('effetto farfalla su Lorenz: la crescita misurata è vicina all’esponente di Lyapunov (0,906)', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(() => {
    const C = window.__caos;
    C.S.delta = 1e-9;
    C.lanciaFarfalla();
    for (let i = 0; i < 2000; i++) C.passo();   // 2000 fotogrammi da 4 passi: t = 40
    const m = C.crescita(), sep = C.S.dist.find(([, l]) => l > 0);
    return { lambda: m * Math.LN10, sep: sep && sep[0], visibile: document.getElementById('farfalla-grafico').getBoundingClientRect().height };
  });
  expect(r.lambda).toBeGreaterThan(0.6);
  expect(r.lambda).toBeLessThan(1.2);
  expect(r.sep).toBeGreaterThan(10);
  expect(r.sep).toBeLessThan(40);
  expect(r.visibile).toBeGreaterThan(80);
});

test('file: OBJ con vertici e linee, STL largo 100 mm', async ({ page }) => {
  await apri(page);
  const r = await page.evaluate(() => {
    const C = window.__caos;
    for (let i = 0; i < 600; i++) C.passo();
    const o = C.obj(), v = (o.match(/^v /gm) || []).length, l = (o.match(/^l /gm) || []).length;
    const dv = new DataView(C.stl()), n = dv.getUint32(80, true);
    let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let t = 0; t < n; t++) for (let k = 1; k < 4; k++) for (let a = 0; a < 3; a++) {
      const x = dv.getFloat32(84 + t * 50 + k * 12 + a * 4, true); lo[a] = Math.min(lo[a], x); hi[a] = Math.max(hi[a], x);
    }
    return { v, l, n, byte: dv.byteLength, dim: hi.map((h, a) => h - lo[a]), zmin: lo[2] };
  });
  expect(r.v).toBeGreaterThan(2000);
  expect(r.l).toBe(r.v - 1);
  expect(r.byte).toBe(84 + 50 * r.n);
  // 100 mm più il diametro del tubo (1,6 mm)
  expect(Math.max(...r.dim)).toBeGreaterThan(100);
  expect(Math.max(...r.dim)).toBeLessThan(102);
});

test('comandi, formule disegnate e telefono', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => window.__caos);
  for (const s of ['rossler', 'chen', 'aizawa', 'halvorsen', 'lorenz']) {
    await page.selectOption('#sistema', s);
    await expect(page.locator('#parametri input')).toHaveCount(await page.evaluate((k) => Object.keys(window.__caos.SISTEMI[k].p).length, s));
  }
  await page.locator('#p-rho').fill('20');
  await expect(page.locator('#nota')).toContainText('si ferma');
  await page.click('#farfalla');
  await expect(page.locator('#farfalla-testo')).toContainText('Partenza');
  expect(await page.locator('.katex-error').count()).toBe(0);
  expect(await page.evaluate(() => /\$/.test(document.querySelector('main').innerText))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const h = await page.locator('#scena').boundingBox();
  expect(h && h.height).toBeGreaterThan(400);
  expect(errori).toEqual([]);
});
