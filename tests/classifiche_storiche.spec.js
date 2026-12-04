// @ts-check
// Le classifiche già salvate nei browser (chiavi e formato delle versioni precedenti dei giochi)
// devono restare leggibili dopo le revisioni: le voci vecchie compaiono e l'archivio non viene riscritto all'apertura.
const { test, expect } = require('@playwright/test');

const GIOCHI = [
  { url: '/content/apps/memory_1el_numeri_004.html', lb: 'mm_lb', nick: 'mm_nick', avatar: 'mm_avatar', coppie: false },
  { url: '/content/apps/gioco_sin_cos_01.html', lb: 'gm_lb', nick: 'gm_nick', avatar: 'gm_avatar', coppie: true },
  { url: '/content/apps/card_frazioni_algebriche_005.html', lb: 'ce_match_lb', nick: 'ce_nick', avatar: 'ce_avatar', coppie: true },
  { url: '/content/apps/cards_polinomi_memory004.html', lb: 'fm_lb', nick: 'fm_nick', avatar: 'fm_avatar', coppie: true },
];

for (const g of GIOCHI) {
  test(`classifica storica conservata: ${g.url.split('/').pop()}`, async ({ page }) => {
    // voci nel formato delle versioni React precedenti (date con toLocaleDateString() senza locale)
    const voci = [
      { name: 'Ada Storica', avatar: '🦊', score: 1870, lvl: 'Livello vecchio', date: '3/11/2025', ...(g.coppie ? { moves: 14, minMoves: 8 } : {}) },
      { name: 'Bruno Storico', avatar: '🐼', score: 940, lvl: 'Altro livello', date: '12/1/2026', ...(g.coppie ? { moves: 22, minMoves: 10 } : {}) },
    ];
    const archivio = JSON.stringify(voci);
    await page.addInitScript(({ g, archivio }) => {
      if (sessionStorage.getItem('seminato')) return;
      sessionStorage.setItem('seminato', '1');
      localStorage.setItem(g.lb, archivio);
      localStorage.setItem(g.nick, 'Ada Storica');
      localStorage.setItem(g.avatar, '🦊');
    }, { g, archivio });
    const errori = [];
    page.on('pageerror', (e) => errori.push(e.message));
    await page.goto(g.url);
    await page.waitForLoadState('load');
    await page.waitForTimeout(500);
    const testo = await page.locator('#classifica').textContent();
    expect(testo).toContain('Ada Storica');
    expect(testo).toContain('Bruno Storico');
    expect(testo).toContain('1870');
    // aprire il gioco non tocca l'archivio
    expect(await page.evaluate((k) => localStorage.getItem(k), g.lb)).toBe(archivio);
    expect(await page.evaluate((k) => localStorage.getItem(k), g.nick)).toBe('Ada Storica');
    expect(errori).toEqual([]);
  });
}
