// @ts-check
// Kit delle app (content/assets/kit/): ogni app che lo usa si legge bene nei due temi.
// Contrasto WCAG AA di ogni testo visibile: 4,5:1, oppure 3:1 per i testi grandi (≥ 24 px o ≥ 18,7 px in grassetto).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const APPS = fs.readdirSync(path.join(__dirname, '..', 'content', 'apps'))
  .filter((f) => f.endsWith('.html'))
  .filter((f) => fs.readFileSync(path.join(__dirname, '..', 'content', 'apps', f), 'utf8').includes('assets/kit/app-kit.js'))
  // la serie Arcade prende dal kit solo il pulsante del tema: il suo tema chiaro è la pagina scura capovolta
  // (tema-spiegazione.js, stessi contrasti), con pulsanti e logo a gradiente che questa misura non sa leggere;
  // lo verifica tests/arcade_challenge.spec.js
  .filter((f) => !fs.readFileSync(path.join(__dirname, '..', 'content', 'apps', f), 'utf8').includes('assets/kit/tema-spiegazione.js'));

function contrasti() {
  const rgb = (s) => {
    let m = s.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    m = s.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/);
    if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : +m[4]];
    return null;
  };
  const lum = ([r, g, b]) => {
    const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const sopra = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const sfondo = (el) => {
    const strati = [];
    for (let n = el; n; n = n.parentElement) {
      const c = rgb(getComputedStyle(n).backgroundColor);
      if (c && c[3] > 0) { strati.push(c); if (c[3] >= 1) break; }
    }
    let base = [0, 0, 0, 1];
    if (!strati.length || strati[strati.length - 1][3] < 1) base = rgb(getComputedStyle(document.body).backgroundColor) || base;
    return strati.reverse().reduce((acc, c) => sopra(c, acc), base);
  };
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('script,style,.katex-mathml,[aria-hidden="true"],:disabled,.giu,dialog:not([open]),[hidden]')) continue;
    const testo = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
    if (!testo) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
    let trasparente = false;
    for (let n = el; n; n = n.parentElement) if (+getComputedStyle(n).opacity < 1) { trasparente = true; break; }
    if (trasparente) continue;
    const cs = getComputedStyle(el);
    const fg = rgb(cs.color);
    if (!fg) continue;
    const bg = sfondo(el);
    const a = lum(sopra(fg, bg)), b = lum(bg);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const px = parseFloat(cs.fontSize), grassetto = +cs.fontWeight >= 700;
    const minimo = px >= 24 || (grassetto && px >= 18.66) ? 3 : 4.5;
    if (ratio < minimo) out.push(`${ratio.toFixed(2)} < ${minimo}: «${testo.slice(0, 40)}» (${el.tagName.toLowerCase()}.${el.className})`);
  }
  return [...new Set(out)];
}

test.describe('Kit delle app: contrasto nei due temi', () => {
  test('ci sono app che usano il kit', () => { expect(APPS.length).toBeGreaterThanOrEqual(2); });
  for (const app of APPS) {
    for (const tema of ['dark', 'light']) {
      test(`${app} · tema ${tema === 'dark' ? 'scuro' : 'chiaro'}`, async ({ page }) => {
        const errori = [];
        page.on('pageerror', (e) => errori.push(e.message));
        await page.addInitScript((t) => localStorage.setItem('orfini_theme', t), tema);
        await page.goto(`/content/apps/${app}`);
        // networkidle sotto carico a volte non arriva mai (pagine WebGL su SwiftShader): un tetto, poi i font caricati
        await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(300);
        expect(await page.evaluate(() => document.documentElement.classList.contains('theme-light'))).toBe(tema === 'light');
        expect(await page.evaluate(contrasti)).toEqual([]);
        expect(errori).toEqual([]);
      });
    }
  }
});
