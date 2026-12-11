// @ts-check
// Spiegazioni animate di Tavola pitagorica 3D, Sistemi lineari e Proporzionalità:
// il pulsante apre la finestra con la scena giusta, Esc la chiude, ?embed=1#scena parte da quella scena.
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
    try { localStorage.setItem('orfini_cookie_consent', JSON.stringify({ necessary: true, analytics: false, functional: false, timestamp: '2026-01-01' })); } catch (e) { /* */ }
  });
});

const SCENE = {
  tavola_pitagorica_3d: ['intro', 'altezza', 'simmetria', 'diagonale', 'logaritmica', 'stampa', 'end'],
  sistemi_lineari_interattivi: ['intro', 'grafico', 'casi', 'sostituzione', 'confronto', 'riduzione', 'cramer', 'end'],
  proporzionalita_diretta_inversa: ['intro', 'd', 'i', 'n', 'prevedi', 'end'],
  polinomio_ignoto: ['intro', 'domande', 'dimezza', 'confessione', 'tessere', 'duello', 'end'],
  tartaglia_3d: ['intro', 'storia', 'regola', 'righe', 'scelte', 'hockey', 'fibonacci', 'multipli', 'end'],
  esponenziali_scale_log: ['intro', 'righello', 'esponenziale', 'potenza', 'retta', 'end'],
  prospettiva_geometrie_impossibili: ['intro', 'proiezione', 'chiave', 'coperto', 'ponte', 'risolutore', 'end']
};

test('Polinomio Ignoto: Spiegami in testata e nel banco delle tessere, Esc chiude', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/content/apps/polinomio_ignoto.html?test&seme=4242&livello=1');
  await page.waitForFunction(() => window.__ignoto && window.katex);
  await page.getByRole('button', { name: '▶ Spiegami', exact: true }).click();
  await expect(page.locator('#explain')).toBeVisible();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'polinomio_ignoto_spiegazione.html?embed=1');
  await page.keyboard.press('Escape');
  await expect(page.locator('#explain')).toBeHidden();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'about:blank');
  // dal banco delle tessere: la finestra si apre sopra il banco, sulla scena delle tessere
  const id = await page.evaluate(() => window.__ignoto.S.T.carte.find((c) => c.tipo === 'sp' && !c.comune).id);
  await page.click('#tessere');
  await page.click(`.carta[data-id="${id}"]`);
  await page.getByRole('button', { name: '▶ Spiegami le tessere' }).click();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'polinomio_ignoto_spiegazione.html?embed=1#tessere');
  await page.click('#explainClose');
  await expect(page.locator('#explain')).toBeHidden();
  await expect(page.locator('#dlg-tessere')).toBeVisible();
});

test('Tartaglia 3D: Spiegami in testata e sul percorso scelto, Esc chiude', async ({ page }) => {
  await page.goto('/content/apps/tartaglia_3d.html?test');
  await page.waitForFunction(() => window.__tartaglia && window.__tartaglia.pronto);
  await page.getByRole('button', { name: '▶ Spiegami', exact: true }).click();
  await expect(page.locator('#explain')).toBeVisible();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'tartaglia_3d_spiegazione.html?embed=1');
  await page.keyboard.press('Escape');
  await expect(page.locator('#explain')).toBeHidden();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'about:blank');
  await page.click('[data-modulo="hockey"]');
  await page.getByRole('button', { name: '▶ Spiegami questo percorso' }).click();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'tartaglia_3d_spiegazione.html?embed=1#hockey');
  await page.click('#explainClose');
  await expect(page.locator('#explain')).toBeHidden();
});

for (const [app, scene] of Object.entries(SCENE)) {
  test(`${app}: ogni scena si apre dal suo indirizzo`, async ({ page }) => {
    const errori = sorveglia(page);
    await page.goto(`/content/apps/${app}_spiegazione.html?test`);
    await page.waitForFunction(() => !!window.__spiegazione);
    const ids = await page.evaluate(() => window.__spiegazione.SC.map((s) => s.id));
    expect(ids).toEqual(scene);
    for (const id of scene.slice(1)) {
      await page.goto(`/content/apps/${app}_spiegazione.html?embed=1&test&s=${id}#${id}`);
      await page.waitForFunction(() => !!window.__spiegazione);
      // la scena corrente è quella chiesta: lo dice il capitolo attivo
      await expect(page.locator('.chap[aria-current="true"]')).toHaveCount(1);
      const attivo = await page.locator('.chap[aria-current="true"]').textContent();
      const atteso = await page.evaluate((x) => window.__spiegazione.SC.find((s) => s.id === x).label, id);
      expect(attivo).toBe(atteso);
    }
    expect(errori).toEqual([]);
  });
}

test('Sistemi: Spiegami questo metodo apre la scena del metodo scelto, Esc chiude', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/content/apps/sistemi_lineari_interattivi.html');
  await page.locator('#btn-cramer').click();
  await page.getByRole('button', { name: '▶ Spiegami questo metodo' }).click();
  await expect(page.locator('#explain')).toBeVisible();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'sistemi_lineari_interattivi_spiegazione.html?embed=1#cramer');
  await page.keyboard.press('Escape');
  await expect(page.locator('#explain')).toBeHidden();
  await page.getByRole('button', { name: '▶ Spiegami', exact: true }).click();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'sistemi_lineari_interattivi_spiegazione.html?embed=1');
});

test('Proporzionalità: Spiegami questo legame segue il legame scelto', async ({ page }) => {
  await page.goto('/content/apps/proporzionalita_diretta_inversa.html');
  await page.locator('.mode[data-mode="i"]').click();
  await page.getByRole('button', { name: '▶ Spiegami questo legame' }).click();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'proporzionalita_diretta_inversa_spiegazione.html?embed=1#i');
  await page.locator('#explainClose').click();
  await expect(page.locator('#explain')).toBeHidden();
});

test('Tavola: il pulsante del pannello apre la spiegazione intera', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/content/apps/tavola_pitagorica_3d.html');
  await page.getByRole('button', { name: '▶ Spiegami come funziona' }).click();
  await expect(page.locator('#explainFrame')).toHaveAttribute('src', 'tavola_pitagorica_3d_spiegazione.html?embed=1');
  await expect(page.frameLocator('#explainFrame').locator('canvas')).toBeVisible();
});
