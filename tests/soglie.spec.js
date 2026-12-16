// Automi e particelle (soglie_particelle_automa_cellulare.html): sul kit del sito, la tavolozza della tela segue il tema
const { test, expect } = require('@playwright/test');

test('la tela segue il tema: una tavolozza per lo scuro e una per il chiaro, salvate a parte', async ({ page }) => {
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.addInitScript(() => { if (!sessionStorage.getItem('giro')) { sessionStorage.setItem('giro', '1'); localStorage.setItem('orfini_theme', 'dark'); localStorage.removeItem('orfini.soglie.aspetto'); } });
  await page.goto('/content/apps/soglie_particelle_automa_cellulare.html');
  await page.waitForFunction(() => window.__soglie);
  await expect(page.locator('.ok-testata .ok-indietro')).toBeVisible();
  expect(await page.evaluate(() => window.__soglie.attiva())).toBe('grafite');
  // tema chiaro: la tela passa alla tavolozza «Carta»
  await page.locator('[data-ok-tema]').click();
  await expect(page.locator('html')).toHaveClass(/theme-light/);
  expect(await page.evaluate(() => window.__soglie.attiva())).toBe('carta');
  // una scelta nel tema chiaro non tocca quella dello scuro
  await page.locator('#btog').click();
  await page.locator('#tb-asp').click();
  await page.locator('.pal:has(input[value="abisso"])').click();
  expect(await page.evaluate(() => [window.__soglie.A.pal, window.__soglie.A.palChiaro])).toEqual(['grafite', 'abisso']);
  await page.reload();
  await page.waitForFunction(() => window.__soglie);
  expect(await page.evaluate(() => window.__soglie.attiva())).toBe('abisso');
  await page.locator('[data-ok-tema]').click();
  expect(await page.evaluate(() => window.__soglie.attiva())).toBe('grafite');
  expect(errori).toEqual([]);
});
