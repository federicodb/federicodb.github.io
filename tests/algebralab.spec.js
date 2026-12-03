// @ts-check
// AlgebraLab 3D (scomp_3d_grafica_002.html): area o volume dei pezzi = valore del polinomio, nessun pezzo sovrapposto,
// cursori nei limiti, striscia della somma per differenza, formule disegnate nei due temi.
const { test, expect } = require('@playwright/test');
const URL = '/content/apps/scomp_3d_grafica_002.html';

test('ogni modello: pezzi rimasti = valore del polinomio, senza sovrapposizioni', async ({ page }) => {
  await page.goto(URL + '?test');
  await page.waitForFunction(() => window.__algebralab);
  const errori = await page.evaluate(() => {
    const A = window.__algebralab, out = [];
    for (const m of A.MODELLI) {
      const giri = [];
      const scorri = (i, p) => {
        if (i === m.par.length) { giri.push({ ...p }); return; }
        const q = m.par[i], mx = typeof q[3] === 'function' ? q[3](p) : q[3];
        for (let v = q[2]; v <= mx + 1e-9; v += q[4]) scorri(i + 1, { ...p, [q[0]]: v });
      };
      scorri(0, {});
      for (const p of giri) {
        const mis = A.misura(m, p), val = m.valore(p);
        if (Math.abs(mis - val) > 1e-9) out.push(`${m.id} ${JSON.stringify(p)}: pezzi ${mis}, polinomio ${val}`);
        const pz = m.pezzi(p).filter((z) => !z.via);
        for (let i = 0; i < pz.length; i++) for (let j = i + 1; j < pz.length; j++) {
          const a = pz[i], c = pz[j];
          const o = [['x', 'w'], ['y', 'h'], ['z', 'd']].map(([k, l]) => Math.min(a[k] + a[l], c[k] + c[l]) - Math.max(a[k], c[k]));
          if (o.every((v) => v > 1e-9)) out.push(`${m.id} ${JSON.stringify(p)}: ${a.et} e ${c.et} sovrapposti`);
        }
      }
    }
    return out;
  });
  expect(errori).toEqual([]);
});

test('somma per differenza: la striscia spostata chiude il rettangolo (a+b)(a−b)', async ({ page }) => {
  await page.goto(URL + '?test&modello=sum_diff');
  await page.waitForFunction(() => window.__algebralab);
  const r = await page.evaluate(() => {
    const A = window.__algebralab; A.sposta(100);
    const THREE = window.THREE, box = new THREE.Box3();
    A.gruppo().children.filter((o) => !o.userData.pezzo.via).forEach((o) => { o.updateMatrixWorld(true); box.expandByObject(o); });
    const d = new THREE.Vector3(); box.getSize(d);
    const p = A.S.par.sum_diff; return { w: d.x, h: d.y, a: p.a, b: p.b };
  });
  expect(r.w).toBeCloseTo(r.a + r.b, 1);
  expect(r.h).toBeCloseTo(r.a - r.b, 1);
});

test('cursori nei limiti, formule disegnate, tema chiaro senza errori', async ({ page }) => {
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto(URL + '?test&modello=sum_diff');
  await page.waitForFunction(() => window.__algebralab);
  // b non può superare a − 1: abbassando a, b si adegua
  await page.evaluate(() => { window.__algebralab.imposta('b', 5); window.__algebralab.imposta('a', 3); });
  expect(await page.evaluate(() => window.__algebralab.S.par.sum_diff.b)).toBe(2);
  await expect(page.locator('#cursori input[data-par="b"]')).toHaveAttribute('max', '2');
  for (const id of ['sq_bin_con', 'trin_not', 'racc_tot', 'racc_parz', 'cube_bin', 'prod_3_bin', 'sum_cubes', 'diff_cubes']) {
    await page.evaluate((id) => window.__algebralab.scegli(id), id);
    await expect(page.locator('#identita .katex').first()).toBeVisible();
    expect(await page.locator('#identita').evaluate((e) => /\$|\\[a-z]/.test(e.innerText) || !!e.querySelector('.katex-error'))).toBe(false);
  }
  await page.locator('[data-ok-tema]').click();
  await expect(page.locator('html')).toHaveClass(/theme-light/);
  await page.locator('#modelli button').first().click();
  expect(errori).toEqual([]);
});
