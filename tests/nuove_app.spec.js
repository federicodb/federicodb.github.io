// @ts-check
// App del 28 novembre 2026: Tavola pitagorica 3D, Sistemi lineari, Accelerazione tecnologica.
// Tavola: mesh di stampa chiusa e orientata, modalità metà, limiti delle stampanti.
// Sistemi: casi degeneri (0x + 0y = c), confronto sulle x, modalità "Prima indovina".
// Accelerazione: tappe escluse dalla regressione, formula disegnata con KaTeX.
const { test, expect } = require('@playwright/test');

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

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
    } catch (e) { /* */ }
  });
});

test.describe('Tavola pitagorica 3D', () => {
  const URL = '/content/apps/tavola_pitagorica_3d.html?test';

  async function apri(page) {
    await page.goto(URL);
    await page.waitForFunction(() => !!window.__tavola, null, { timeout: 30000 });
  }

  // ogni spigolo orientato compare una volta sola e il suo opposto esiste: solido chiuso e coerente
  async function analizza(page) {
    return page.evaluate(() => {
      const { verts, tris } = window.__tavola.buildPrintMeshData();
      const dir = new Map();
      let doppi = 0, degeneri = 0, volume = 0;
      for (const t of tris) {
        const [a, b, c] = t.map((i) => verts[i]);
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const area = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
        if (area < 1e-9) degeneri++;
        volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
        for (let k = 0; k < 3; k++) {
          const key = t[k] + '>' + t[(k + 1) % 3];
          if (dir.has(key)) doppi++;
          dir.set(key, true);
        }
      }
      let senzaOpposto = 0;
      for (const key of dir.keys()) {
        const [p, q] = key.split('>');
        if (!dir.has(q + '>' + p)) senzaOpposto++;
      }
      // pezzi separati: triangoli uniti quando condividono uno spigolo
      const padre = tris.map((_, i) => i);
      const trova = (x) => { while (padre[x] !== x) { padre[x] = padre[padre[x]]; x = padre[x]; } return x; };
      const primo = new Map();
      tris.forEach((t, i) => {
        for (let k = 0; k < 3; k++) {
          const u = t[k], w = t[(k + 1) % 3];
          const key = u < w ? u + '-' + w : w + '-' + u;
          if (primo.has(key)) padre[trova(i)] = trova(primo.get(key)); else primo.set(key, i);
        }
      });
      const componenti = new Set(tris.map((_, i) => trova(i))).size;
      const eulero = verts.length - dir.size / 2 + tris.length;
      return { doppi, senzaOpposto, degeneri, volume, componenti, eulero, triangoli: tris.length };
    });
  }


  // volume atteso, calcolato a parte su una griglia da 0,5 mm (tutti i tagli cadono su multipli di 0,5 mm):
  // colonne alte x·y mm sopra la base da 2 mm; tra due colonne un solco largo 1 mm, pieno fino a 1 mm
  // sotto la cima della più bassa; verso il bordo niente solco
  function volumeAtteso(N, meta) {
    const c = 10, M = 2, base = 2, res = 0.5, side = N * c + 2 * M, n = side / res;
    const info = (pos) => {
      const p = pos - M;
      if (p < 0 || p >= N * c) return null;
      const k = Math.floor(p / c) + 1, r = p - (k - 1) * c;
      if (r < 0.5 && k > 1) return [k - 1, k];
      if (r > c - 0.5 && k < N) return [k, k + 1];
      return [k];
    };
    const hc = (x, y) => (meta && x > y ? base : base + x * y);
    let v = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const a = info((i + 0.5) * res), b = info((j + 0.5) * res);
      let h;
      if (!a || !b) h = base;
      else if (a.length === 1 && b.length === 1) h = hc(a[0], b[0]);
      else { const hs = []; for (const x of a) for (const y of b) hs.push(hc(x, y)); h = Math.max(base, Math.min(...hs) - 1); }
      v += h * res * res;
    }
    return v;
  }

  test('la mesh di stampa è un solido chiuso con il volume giusto', async ({ page }) => {
    const errori = sorveglia(page);
    await apri(page);
    const m = await analizza(page);
    expect(m.doppi).toBe(0);
    expect(m.senzaOpposto).toBe(0);
    expect(m.degeneri).toBe(0);
    expect(m.componenti).toBe(1);
    expect(m.eulero).toBe(2);
    // 10×10, passo 10 mm, scala 1×: il volume della mesh coincide con quello calcolato a parte
    expect(Math.abs(m.volume - volumeAtteso(10, false))).toBeLessThan(1e-3);
    expect(errori).toEqual([]);
  });

  test('solo metà: si stampano le colonne con Y ≥ X, il solido resta chiuso', async ({ page }) => {
    await apri(page);
    await page.locator("#toggle-half").check();
    const m = await analizza(page);
    expect(m.senzaOpposto).toBe(0);
    expect(m.doppi).toBe(0);
    expect(m.componenti).toBe(1);
    let somma = 0;
    for (let x = 1; x <= 10; x++) for (let y = x; y <= 10; y++) somma += x * y;
    expect(somma).toBe(1705);
    expect(Math.abs(m.volume - volumeAtteso(10, true))).toBeLessThan(1e-3);
  });

  test('nessuna combinazione produce parti isolate o buchi', async ({ page }) => {
    await apri(page);
    for (const [N, passo, scala, meta] of [[5, '12', '1.5', false], [13, '8', '0.5', true], [20, '8', '0.25', false], [20, '12', '0.5', true]]) {
      await page.evaluate(([N, passo, scala, meta]) => {
        window.__tavola.state.gridSize = N;
        window.__tavola.state.half = meta;
        document.getElementById('print-step').value = passo;
        document.getElementById('print-zscale').value = scala;
      }, [N, passo, scala, meta]);
      const m = await analizza(page);
      expect(m, `${N}×${N} passo ${passo} scala ${scala} metà ${meta}`).toMatchObject({ doppi: 0, senzaOpposto: 0, degeneri: 0, componenti: 1, eulero: 2 });
      expect(m.volume).toBeGreaterThan(0);
    }
  });

  test('una tavola che non entra blocca l\'export e "Adatta al piatto" la fa entrare', async ({ page }) => {
    await apri(page);
    await page.locator('#grid-size-slider').fill('20');
    await page.locator('#print-printer').selectOption('mini');
    await expect(page.locator('#printer-fit')).toHaveText('Non entra nella A1 mini');
    await expect(page.locator('#btn-export-3mf')).toBeDisabled();
    await expect(page.locator('#print-advice')).toContainText('troppo alta');
    await page.locator('#btn-fit').click();
    await expect(page.locator('#printer-fit')).toHaveText('Entra nella A1 mini');
    await expect(page.locator('#btn-export-3mf')).toBeEnabled();
    await expect(page.locator('#print-zscale')).toHaveValue('0.25');
    await expect(page.locator('#print-step')).toHaveValue('8');
  });

  test('l\'export 3MF scarica un file del nome atteso', async ({ page }) => {
    await apri(page);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-export-3mf').click()]);
    expect(dl.suggestedFilename()).toBe('tavola_pitagorica_10x10.3mf');
  });

  test('scala logaritmica: ogni ×10 sale di 2, e ogni colonna è la somma delle due di bordo (regolo)', async ({ page }) => {
    const errori = sorveglia(page);
    await apri(page);
    const h = await page.evaluate(() => {
      const H = window.__tavola.altezzaU, out = { scarti: 0 };
      for (let x = 1; x <= 20; x++) for (let y = 1; y <= 20; y++) {
        // tolto il gradino di 0,2: h(x, y) = h(x, 1) + h(1, y)
        const d = (H(x, y, 'log') - 0.2) - ((H(x, 1, 'log') - 0.2) + (H(1, y, 'log') - 0.2));
        if (Math.abs(d) > 1e-9) out.scarti++;
      }
      out.uno = H(1, 1, 'log'); out.dieci = H(2, 5, 'log'); out.cento = H(10, 10, 'log');
      out.gemelle = H(2, 8, 'log') - H(4, 4, 'log');
      out.lineare = H(3, 4, 'lineare');
      return out;
    });
    expect(h.scarti).toBe(0);
    expect(h.uno).toBeCloseTo(0.2, 9);
    expect(h.dieci).toBeCloseTo(2.2, 9);
    expect(h.cento).toBeCloseTo(4.2, 9);
    expect(Math.abs(h.gemelle)).toBeLessThan(1e-9);
    expect(h.lineare).toBeCloseTo(1.2, 9);

    // il pulsante cambia scala, testi e indirizzo
    await page.locator('#scala-log').click();
    await expect(page.locator('#scala-log')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#scala-lineare')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#scala-nota')).toContainText('10 → 2,2');
    expect(new globalThis.URL(page.url()).searchParams.get('scala')).toBe('log');
    // 10 × 10, scala 1×: colonna più alta 4,2 unità = 42 mm, più la base da 2 mm
    expect(await page.evaluate(() => window.__tavola.getPrintConfig().totalH)).toBeCloseTo(44, 6);

    // passando sopra 2 × 8 l'ispettore mostra il regolo
    await page.waitForTimeout(900); // fine del passaggio animato tra le scale
    const [px, py] = await page.evaluate(() => window.__tavola.punto(2, 8));
    await page.mouse.move(px, py + 3);
    await expect(page.locator('#insp-equation')).toHaveText('2 × 8 = 16');
    await expect(page.locator('#insp-log')).toContainText('log 16 = log 2 + log 8');
    expect(errori).toEqual([]);
  });

  test('scala logaritmica: si apre da ?scala=log, la mesh di stampa resta chiusa e il file lo dice', async ({ page }) => {
    await page.goto(URL + '&scala=log');
    await page.waitForFunction(() => !!window.__tavola, null, { timeout: 30000 });
    await expect(page.locator('#scala-log')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => window.__tavola.state.scala)).toBe('log');
    for (const [N, passo, scala, meta] of [[10, '10', '1', false], [5, '12', '1.5', false], [20, '8', '0.25', true], [20, '12', '0.5', false]]) {
      await page.evaluate(([N, passo, scala, meta]) => {
        window.__tavola.state.gridSize = N;
        window.__tavola.state.half = meta;
        document.getElementById('print-step').value = passo;
        document.getElementById('print-zscale').value = scala;
      }, [N, passo, scala, meta]);
      const m = await analizza(page);
      expect(m, `log ${N}×${N} passo ${passo} scala ${scala} metà ${meta}`).toMatchObject({ doppi: 0, senzaOpposto: 0, degeneri: 0, componenti: 1, eulero: 2 });
      expect(m.volume).toBeGreaterThan(0);
    }
    await page.evaluate(() => { window.__tavola.state.gridSize = 10; window.__tavola.state.half = false; document.getElementById('print-step').value = '10'; document.getElementById('print-zscale').value = '1'; window.__tavola.updatePrintDims(); });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-export-3mf').click()]);
    expect(dl.suggestedFilename()).toBe('tavola_pitagorica_log_10x10.3mf');
  });
});

test.describe('Sistemi lineari', () => {
  const URL = '/content/apps/sistemi_lineari_interattivi.html';

  async function imposta(page, v) {
    await page.evaluate((v) => {
      ['a1', 'b1', 'c1', 'a2', 'b2', 'c2'].forEach((id, i) => { document.getElementById(id).value = v[i]; });
      window.updateAll(true);
    }, v);
  }

  test('i casi degeneri non diventano rette parallele o coincidenti', async ({ page }) => {
    const errori = sorveglia(page);
    await page.goto(URL);
    const titolo = page.locator('#statusTitle');
    await expect(titolo).toHaveText('Determinato · Incidenti');
    await imposta(page, [0, 0, 3, 1, 1, 2]);
    await expect(titolo).toHaveText('Impossibile · Equazione mai vera');
    await imposta(page, [0, 0, 0, 1, 1, 2]);
    await expect(titolo).toHaveText('Indeterminato · Resta una sola retta');
    await imposta(page, [0, 0, 0, 0, 0, 0]);
    await expect(titolo).toHaveText('Indeterminato · Tutto il piano');
    await imposta(page, [1, -2, 2, 1, -2, -3]);
    await expect(titolo).toHaveText('Impossibile · Parallele distinte');
    await imposta(page, [2, -1, 1, 4, -2, 2]);
    await expect(titolo).toHaveText('Indeterminato · Coincidenti');
    await expect(page.locator('.katex-error')).toHaveCount(0);
    expect(errori).toEqual([]);
  });

  test('con una retta verticale il confronto si fa sulle x', async ({ page }) => {
    await page.goto(URL);
    await imposta(page, [1, 0, 2, 1, 1, 5]);
    await page.locator('#btn-confronto').click();
    await expect(page.locator('#stepsArea')).toContainText('Una retta è verticale');
    await expect(page.locator('#stepsArea .katex-error')).toHaveCount(0);
  });

  test('passaggi numerati e senza errori in ogni metodo, anche con Nuovo sistema', async ({ page }) => {
    const errori = sorveglia(page);
    await page.goto(URL);
    const sistemi = [[2, 1, 1, 1, 3, -7], [1, -2, 2, 1, -2, -3], [2, -1, 1, 4, -2, 2], [1, 5, 2, 3, 7, 8], [0, 2, 4, 3, 0, 9], [1, 0, 2, 1, 1, 5]];
    for (const m of ['sostituzione', 'confronto', 'riduzione', 'cramer']) {
      await page.locator('#btn-' + m).click();
      for (const v of sistemi) {
        await imposta(page, v);
        await expect(page.locator('#stepsArea .passi li').first()).toBeVisible();
        expect(await page.locator('.katex-error').count(), `${m} ${v}`).toBe(0);
      }
    }
    // la verifica finale c'è quando il sistema è determinato
    await page.locator('#btn-sostituzione').click();
    await imposta(page, [2, 1, 1, 1, 3, -7]);
    await expect(page.locator('#stepsArea')).toContainText('Verifica');
    // Nuovo sistema: coefficienti piccoli, soluzione intera se determinato
    for (let i = 0; i < 30; i++) {
      const s = await page.evaluate(() => { window.nuovoSistema(); return window._currentSys; });
      expect(Math.max(...[s.a1, s.b1, s.a2, s.b2].map(Math.abs))).toBeLessThanOrEqual(15);
      if (s.status === 'determinato') {
        expect(Number.isInteger(s.xNum) && Number.isInteger(s.yNum)).toBe(true);
      }
      expect(await page.locator('.katex-error').count()).toBe(0);
    }
    expect(errori).toEqual([]);
  });

  test('Prima indovina copre la soluzione finché non si sceglie', async ({ page }) => {
    await page.goto(URL);
    await page.locator('#guessBtn').click();
    await expect(page.locator('#guessBox')).toBeVisible();
    await expect(page.locator('#statusBox')).toHaveClass(/veiled/);
    await page.getByRole('button', { name: 'Impossibile', exact: true }).click();
    await expect(page.locator('#guessFeedback')).toContainText('Non proprio');
    await expect(page.locator('#statusBox')).not.toHaveClass(/veiled/);
    // un sistema nuovo richiede una nuova scelta
    await imposta(page, [1, -2, 2, 1, -2, -3]);
    await expect(page.locator('#statusBox')).toHaveClass(/veiled/);
    await page.getByRole('button', { name: 'Impossibile', exact: true }).click();
    await expect(page.locator('#guessFeedback')).toContainText('Giusto');
  });
});

test.describe('Accelerazione tecnologica', () => {
  const URL = '/content/apps/curva_di_accelerazione_tecnologica.html';

  test('escludere una tappa cambia la retta, la formula resta disegnata', async ({ page }) => {
    const errori = sorveglia(page);
    await page.goto(URL);
    await page.locator('#viewSeg button[data-view="loglog"]').click();
    const fit = page.locator('#fit');
    await expect(fit.locator('.katex')).toHaveCount(1);
    const prima = await fit.innerText();
    await expect(page.locator('#fitInfo')).toContainText('retta su 13 intervalli');

    await page.locator('#strip .chip').last().click();
    await page.locator('#exclBtn').click();
    await expect(page.locator('#exclBtn')).toHaveText('Rimetti nella retta');
    await expect(page.locator('#fitInfo')).toContainText('retta su 12 intervalli, 1 tappa esclusa');
    expect(await fit.innerText()).not.toBe(prima);

    await page.locator('#resetExcl').click();
    await expect(page.locator('#fitInfo')).toHaveText('retta su 13 intervalli');
    await expect(page.locator('.katex-error')).toHaveCount(0);
    expect(errori).toEqual([]);
  });

  test('nella vista Racconto il pulsante di esclusione non compare', async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator('#viewSeg button[data-view="narrative"]')).toHaveText('Racconto');
    await expect(page.locator('#exclBtn')).toBeHidden();
  });
});
