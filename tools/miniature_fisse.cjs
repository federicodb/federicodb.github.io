// Miniature "fisse" (<meta name="miniatura" content="fissa">): un momento d'uso scelto a mano per ogni app,
// catturato nel tema richiesto. thumbnails.py non le tocca; si rifanno con questo file.
//
//   node tools/miniature_fisse.cjs chiaro            → content/assets/thumbnails/<app>.chiaro.webp (tutte)
//   node tools/miniature_fisse.cjs scuro percentuali_001 fibonacci_anim
//
// Serve il sito su http://127.0.0.1:8092 (python3 -m http.server 8092), oppure MINIATURE_URL=…
// Le app solo scure (AstroMath, Tetracubi, la bicicletta) non sono qui: hanno una sola miniatura.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RADICE = path.resolve(__dirname, '..');
const BASE = (process.env.MINIATURE_URL || 'http://127.0.0.1:8092') + '/content/apps/';
const attesa = (p, ms) => p.waitForTimeout(ms);
const valore = (sel, v) => async (p) => { await p.locator(sel).fill(String(v)); await p.locator(sel).dispatchEvent('input'); };

// giochi a carte: si girano le prime n coppie vere (aggancio ?test), poi una carta resta scoperta
const COPPIE = (gancio, chiave, n) => async (p) => {
  await p.$eval('#gioca', (e) => e.click()); await attesa(p, 600);
  const gruppi = await p.evaluate(([g, k]) => { const m = new Map(); window[g].S.carte.forEach((c, i) => { const v = c[k]; if (!m.has(v)) m.set(v, []); m.get(v).push(i); }); return [...m.values()]; }, [gancio, chiave]);
  for (const gr of gruppi.slice(0, n)) { for (const i of gr) { await p.$eval(`#tavolo .carta:nth-child(${i + 1})`, (e) => e.click()); await attesa(p, 250); } await attesa(p, 1400); }
  const resto = gruppi.slice(n).flat();
  if (resto.length) { await p.$eval(`#tavolo .carta:nth-child(${resto[0] + 1})`, (e) => e.click()); await attesa(p, 900); }
};
const CARTE = (n) => async (p) => {
  await p.$eval('#gioca', (e) => e.click()); await attesa(p, 500);
  for (let i = 0; i < n; i++) { await p.$eval(`#tavolo .carta:nth-child(${i + 1})`, (e) => e.click()); await attesa(p, 150); await p.$eval(`#tavolo .carta:nth-child(${i + 3})`, (e) => e.click()); await attesa(p, 1300); }
};

// Frattali (caos_frattali): compone nella pagina le due tele in un'immagine sola, larga w e alta h
// (la stessa composizione, a 1200×630, è la copertina della nota del Journal)
const COMPONI_FRATTALI = async ([w, h]) => {
  document.getElementById('suggerimento').hidden = true;
  const caos = document.getElementById('tela');
  const a = new Image(); a.src = caos.toDataURL('image/png'); await a.decode();
  document.querySelector('[data-motore="classici"]').click();
  await new Promise((r) => setTimeout(r, 200));
  const F = window.__frattali; F.imposta('sierpinski', 3, true);
  F.adatta(); F.disegna();
  const cl = document.getElementById('cl-tela');
  const b = new Image(); b.src = cl.toDataURL('image/png'); await b.decode();
  const c = document.createElement('canvas'); c.id = 'miniatura-composta'; c.width = w; c.height = h;
  c.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:99999`;
  const x = c.getContext('2d');
  const copri = (im, dx = 0) => { const k = Math.max(w / im.width, h / im.height); x.drawImage(im, (w - im.width * k) / 2 + dx, (h - im.height * k) / 2, im.width * k, im.height * k); };
  copri(a);
  x.save(); x.beginPath(); x.moveTo(w * 0.58, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(w * 0.42, h); x.closePath(); x.clip();
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); copri(b, w * 0.22); x.restore();
  x.strokeStyle = 'rgba(236,236,241,.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.58, 0); x.lineTo(w * 0.42, h); x.stroke();
  document.body.appendChild(c);
};

// app: { q: query, v: [larghezza, altezza], passi, el: selettore da fotografare (assente = schermata), gl: WebGL vero, gpu: WebGPU (Vulkan), rapporto: ritaglio }
const APPS = {
  cards_polinomi_memory004: { q: '?test&seme=9', passi: COPPIE('__memory', 'g', 2) },
  card_frazioni_algebriche_005: { q: '?test&seme=9', passi: COPPIE('__ce', 'coppia', 3) },
  gioco_sin_cos_01: { q: '?test&seme=9', passi: CARTE(6) },
  memory_1el_numeri_004: { q: '?test&seme=9', passi: CARTE(6) },
  math_underground003_4el: { q: '?seme=4', passi: async (p) => { await p.click('#tab-viaggio'); await attesa(p, 1200); } },
  percentuali_001: {},
  scale_logaritmiche: { passi: async (p) => { await p.click('[data-asse="y"][data-scala="logarithmic"]'); await attesa(p, 900); } },
  polinomio_ignoto: { q: '?test&seme=777&livello=1', passi: async (p) => { await p.evaluate(() => { [...document.querySelectorAll('[data-domanda]')].slice(0, 2).map((b) => b.dataset.domanda).forEach((id) => window.__ignoto.chiedi(id)); }); await attesa(p, 800); } },
  // Scomposizioni II: MCD e mcm a vista in fase 1, i fattori incolonnati in tessere colorate e la risposta scelta
  arcade_challenge_scomposizioni_II: { q: '?test&lv=3&fase=1&seme=7', passi: async (p) => {
    await p.waitForFunction(() => window.__sc2?.R && window.renderMathInElement);
    await p.evaluate(() => { const A = window.__sc2; A.seleziona(A.R.passi[A.R.k].opzioni.findIndex((o) => o.corretta)); });
    await attesa(p, 900); } },
  corrente_4el_sincos: { passi: async (p) => { await p.$eval('#vm', (e) => { e.value = 325; e.dispatchEvent(new Event('input', { bubbles: true })); }); await attesa(p, 1500); } },
  phi_is_irrational_01: { q: '?test', v: [1100, 760], el: '.scena', passi: async (p) => { await p.waitForFunction(() => window.__phi); await p.evaluate(() => window.__phi.updateSystemToTime(2 * Math.PI * 13.3)); await attesa(p, 800); await p.evaluate(() => { const a = document.querySelector('.aiuto'); if (a) a.hidden = true; }); } },
  fibonacci_anim: { v: [1100, 760], el: '.scena', passi: async (p) => { await p.locator('#n-spirale').fill('8'); await attesa(p, 2500); } },
  esaustione_01: { q: '?test', v: [1100, 700], el: '.scena', passi: async (p) => { await p.waitForFunction(() => window.__esaustione); await p.locator('#n-slider').fill('7'); await attesa(p, 400); } },
  // Frattali: i due motori in un'immagine, l'esploratore (Mandelbrot) a sinistra e le figure classiche (Sierpiński con i
  // buchi colorati per livello) a destra, divisi in diagonale. Viste fisse, niente autopilota.
  caos_frattali: { q: '?test&formula=0&centro=-0.74364388,0.13182590&scala=0.02&pal=1&it=400', v: [1366, 900], gl: true, el: '#miniatura-composta',
    passi: async (p) => { await attesa(p, 500); await p.evaluate(COMPONI_FRATTALI, [1200, 800]); await attesa(p, 300); } },
  // Cinematismi: solo la vista 3D del meccanismo (la pagina intera, alta, in miniatura non si legge)
  ruota_quadrata_cinematismi: { v: [1280, 860], el: '#view', gl: true, passi: async (p) => { await attesa(p, 2500); } },
  operazioni_polinomi_graph: { q: '?op=div&p=x^2%2Bx-2&q=x^2-1', v: [1400, 900], el: '#piano', rapporto: 0.625 },
  voto_cosapevole: null, // nome con il punto: vedi sotto
  sketch_to_pattern_gemini_005: { v: [1200, 800], el: '#pattern', passi: async (p) => { await p.click('#esempio'); await attesa(p, 500); } },
  mercatore_correzione_001_gemini_worksproperly: { v: [1200, 800], el: '.mappa', passi: async (p) => { await attesa(p, 800); await p.click('[data-prova="304"]'); await attesa(p, 500); } },
  scomp_3d_grafica_002: { q: '?modello=cube_bin', v: [1366, 900], el: '#tela', gl: true, passi: async (p) => { await attesa(p, 800); await valore('#esplosione', 45)(p); await attesa(p, 600); } },
  'visualizzatore polinomi 2d 3d 001': { q: '?grado=3&c=1,6,11,6', v: [1366, 900], el: '#tela', gl: true, passi: async (p) => { await attesa(p, 800); await valore('#esplosione', 35)(p); await attesa(p, 600); } },
  // scomposizione giusta: il solido si ricompone
  polinomi_challenge_v2_pro: { q: '?test&seme=7', v: [1366, 900], el: '#tela', centro: 0.5, gl: true, passi: async (p) => {
    await p.waitForFunction(() => window.__sfida); await attesa(p, 800);
    await p.evaluate(() => { const G = window.__sfida; document.getElementById('risposta').value = G.S.p.sol; G.controlla(); });
    await attesa(p, 3000); } },
  proporzionalita_diretta_inversa: { v: [1366, 900], passi: async (p) => { await p.click('.mode[data-mode="i"]'); await attesa(p, 900); } },
  fractions_lab_001: { q: '?a=3/4&b=2/3&op=mul', v: [1280, 900], el: '.colonne > section.ok-pannello', rapporto: 0.625, dallAlto: true },
  sistemi_lineari_interattivi: { v: [1366, 800] },
  tavola_pitagorica_3d: { v: [1366, 800], gl: true, passi: async (p) => { await attesa(p, 2500); } },
  insiemi004: { el: '.canvas-wrap' },
  // i dispari del triangolo (Sierpiński) in scala logaritmica
  tartaglia_3d: { q: '?test&percorso=multipli&righe=16&scala=log', v: [1600, 820], el: '#tela', gl: true, passi: async (p) => { await p.waitForFunction(() => window.__tartaglia); await p.addStyleTag({ content: '.didascalia, .aiuto-scena, .comandi-scena { display: none !important; }' }); await attesa(p, 1200); } },
  // Pista di Funzioni: la cascata sull'onda del seno con la soluzione di riferimento, biglie in volo verso le stelle
  pista_funzioni: { q: '?test&seme=4242&argomento=f6', v: [1280, 800], el: '#tela-wrap', gl: true, passi: async (p) => {
    await p.waitForFunction(() => window.__pista && document.querySelector('.curva-card'));
    await p.addStyleTag({ content: '.hud-alto, .hud-basso, .esito-box { display: none !important; }' });
    await p.evaluate(() => { const P = window.__pista, liv = P.stato.livelli[window.PistaMotore.PERCORSO[P.stato.pos].id];
      P.stato.parabole = liv.soluzioneRif.map((c) => Object.assign({}, c)); P.ricostruisciCurve3D(); P.avviaLancio(); });
    await attesa(p, 1250); } },
  attrattori_001_dec25: { el: '#scena', passi: async (p) => { await attesa(p, 5000); } },
  'parabola e disequazioni di secondo grado maggio 2026': { passi: async (p) => { await attesa(p, 1500); } },
  curva_di_accelerazione_tecnologica: { v: [1600, 1000] },
  // la vista 3D è scura nei due temi: le due miniature mostrano lo stesso pezzo
  // Esponenziali e scale log: le tre carte con y = 2^x, dritta su Lin-Log
  // Prospettiva: un livello di Meriggio (due meccanismi, varco in vista), senza righe e comandi sopra la tela
  prospettiva_geometrie_impossibili: { q: '?test&seme=3&set=meriggio&livello=6', v: [960, 600], el: '#campo', passi: async (p) => {
    await p.waitForFunction(() => window.__prospettiva);
    await p.evaluate(() => { document.querySelector('.hud').hidden = true; document.querySelector('.barra').hidden = true; });
    await attesa(p, 900); } },
  esponenziali_scale_log: { q: '?test&tappa=carte', v: [1400, 900], el: '#scena', rapporto: 0.625, dallAlto: true, passi: async (p) => { await p.waitForFunction(() => window.__esp); await attesa(p, 600); } },
  laboratorio_tpms: { q: '?test', v: [1280, 800], el: '#view', rapporto: 0.625, gpu: true, passi: async (p) => {
    await p.waitForFunction(() => /Pieno/.test(document.getElementById('frac').textContent), null, { timeout: 30000 });
    await p.addStyleTag({ content: '.top .hint { display: none !important; }' });
    await p.mouse.move(445, 400); await p.mouse.wheel(0, 260); await attesa(p, 1500); } },
  fullcontrol_studio: { v: [1280, 800], el: 'canvas', gl: true, passi: async (p) => { await attesa(p, 25000); } },
  // FuncLab vive su AI Studio, nell'iframe: esempio già pronto (non chiama Gemini), somme di Darboux di x² su [0; 3]
  functions_lab_008: { v: [1280, 853], passi: async (p) => {
    await p.click('#gateGo');
    const f = p.frameLocator('iframe');
    const campo = f.locator('input[aria-label^="Espressione"]');
    await campo.waitFor({ timeout: 30000 }); await attesa(p, 1500);
    const chiudi = f.locator('[aria-label="Chiudi tutor"]'); if (await chiudi.count()) await chiudi.click();
    await campo.fill('x^2 con somma superiore e inferiore da 0 a 3'); await campo.press('Enter');
    await attesa(p, 3000); } },
};
delete APPS.voto_cosapevole;
APPS['voto_cosapevole.2.5'] = { q: '?seme=3', v: [1440, 900], el: '.centro', rapporto: 0.75, dallAlto: true, passi: async (p) => { await p.evaluate(() => { document.querySelector('.ok-testata').style.position = 'static'; }); } };

(async () => {
  const tema = process.argv[2];
  if (!['chiaro', 'scuro'].includes(tema)) { console.error('uso: node tools/miniature_fisse.cjs chiaro|scuro [app…]'); process.exit(2); }
  const solo = process.argv.slice(3);
  const chiave = tema === 'chiaro' ? 'light' : 'dark';
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'miniature-'));
  const browser = await chromium.launch();
  const browserGl = await chromium.launch({ args: ['--use-angle=gl'] });
  let browserGpu = null; // WebGPU solo se serve (Laboratorio TPMS)
  for (const [app, r] of Object.entries(APPS)) {
    if (solo.length && !solo.includes(app)) continue;
    const [w, h] = r.v || [1280, 800];
    if (r.gpu && !browserGpu) browserGpu = await chromium.launch({ args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan'] });
    const ctx = await (r.gpu ? browserGpu : r.gl ? browserGl : browser).newContext({ viewport: { width: w, height: h }, colorScheme: chiave });
    await ctx.addInitScript((k) => { try { localStorage.setItem('orfini_theme', k); localStorage.setItem('orfini_cookie_consent', 'rejected'); } catch (e) {} }, chiave);
    const p = await ctx.newPage();
    try {
      await p.goto(BASE + encodeURI(app) + '.html' + (r.q || ''));
      await attesa(p, 1500);
      if (r.passi) await r.passi(p);
      const png = path.join(tmp, 'm.png');
      if (!r.el) await p.screenshot({ path: png });
      else {
        // coordinate della pagina intera: un ritaglio sotto il bordo dello schermo non resta tagliato
        const box = await p.locator(r.el).first().evaluate((e) => { const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height }; });
        if (r.centro) { // solo la parte centrale (scene 3D con l'oggetto piccolo in mezzo)
          const cw = box.width * r.centro, ch = Math.min(box.height, cw * 0.625);
          await p.screenshot({ path: png, fullPage: true, clip: { x: box.x + (box.width - cw) / 2, y: box.y + (box.height - ch) / 2, width: cw, height: ch } });
        } else if (r.rapporto) {
          const alta = box.width * r.rapporto;
          await p.screenshot({ path: png, fullPage: true, clip: { x: box.x, y: box.y + (r.dallAlto ? 0 : Math.max(0, (box.height - alta) / 2)), width: box.width, height: Math.min(alta, box.height) } });
        } else await p.locator(r.el).first().screenshot({ path: png });
      }
      const out = path.join(RADICE, 'content/assets/thumbnails', app + (tema === 'chiaro' ? '.chiaro.webp' : '.webp'));
      execFileSync('magick', [png, '-resize', '600x400', '-quality', '82', out]);
      console.log('fatta', path.relative(RADICE, out));
    } catch (e) {
      console.log('NON fatta', app, '-', e.message.split('\n')[0]);
    }
    await ctx.close();
  }
  await browser.close(); await browserGl.close(); if (browserGpu) await browserGpu.close();
  fs.rmSync(tmp, { recursive: true, force: true });
})();
