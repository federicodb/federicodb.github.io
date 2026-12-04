// @ts-check
// Stabilità dell'impaginazione nelle app revisionate: cambiando scenario, valori, modalità o testo
// i riquadri indicati non devono spostarsi né cambiare misura (tolleranza 1 px), su desktop e su telefono.
// Ciò che può crescere (tavole, elenchi) sta in fondo e non compare nell'elenco dei riquadri fissi.
const { test, expect } = require('@playwright/test');

const VISTE = [[1280, 860], [390, 844]];

/** @type {{ nome: string, url: string, prima?: string[], fissi: string[], azioni: string[] }[]} */
const APP = [
  {
    nome: 'Logic Lab',
    url: '/content/apps/logica_booleana.html?test',
    fissi: ['.result-banner', '#result-pill', '#kind-badge', '.ord-circuito', '.ord-espr', '#expr-display', '.keypad', '#key-r', '.ord-prop', '.ord-scenari'],
    azioni: ['[data-scenario="bando"]', '[data-scenario="digcomp"]', '[data-scenario="officina"]', '[data-scenario="implicazione"]', '[data-scenario="demorgan"]',
      '#random-btn', '#random-btn', '#vars-3', '#vars-2', '#val-p', '#val-q', '#clear-btn', '[data-tok="p"]|[data-tok="∧"]', '[data-tok="q"]',
      '#negate-all-btn', '[data-tok="("]', '#vars-3|[data-tok="r"]|[data-tok="⇔"]|[data-tok="p"]|[data-tok="∨"]|[data-tok="q"]'],
  },
  {
    nome: 'Logic Lab, Nel lavoro',
    url: '/content/apps/logica_booleana.html?test',
    prima: ['#tab-lavoro'],
    fissi: ['#case-list', '#case-detail', '#case-detail > .chip-btn:last-child'],
    azioni: [...Array(15).keys()].flatMap((i) => [`.case-item[data-i="${i}"]`, '#case-detail .val-toggle >> nth=0', '#case-detail .val-toggle >> nth=-1']),
  },
];

async function misura(page, fissi) {
  return page.evaluate((sel) => sel.map((s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return [r.x, r.y + scrollY, r.width, r.height].map((v) => Math.round(v));
  }), fissi);
}

for (const app of APP) {
  for (const [w, h] of VISTE) {
    test(`${app.nome}: riquadri fermi durante l'uso (${w}px)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(app.url);
      await page.waitForLoadState('load');
      for (const c of app.prima || []) await page.click(c);
      await page.waitForTimeout(300);
      const base = await misura(page, app.fissi);
      expect(base.every(Boolean), 'tutti i riquadri esistono').toBe(true);
      const salti = [];
      for (const a of app.azioni) {
        for (const c of a.split('|')) await page.click(c);
        await page.waitForTimeout(60);
        const ora = await misura(page, app.fissi);
        app.fissi.forEach((s, i) => {
          const d = ora[i].map((v, k) => Math.abs(v - base[i][k]));
          if (Math.max(...d) > 1) salti.push(`${a} → ${s} Δ(x,y,w,h)=${d.join(',')}`);
        });
      }
      expect(salti).toEqual([]);
    });
  }
}
