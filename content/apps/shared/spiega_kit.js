// spiega_kit.js — motore comune delle spiegazioni animate con formule KaTeX (Scomposizioni II).
// Stesso contratto delle altre spiegazioni del sito (vedi MCD_mcm_spiegazione.html):
//  - SC = [{ id, label, a, b, c, cap }]: scene con inizio e fine in secondi; cap(E) è il sottotitolo (HTML con $…$);
//  - ogni scena ha un costruttore (strato, E, h) → disegna(u): crea i pezzi una volta, poi a ogni fotogramma
//    ne imposta opacità e posizione in funzione del tempo locale u. Nessuno stato nascosto: la barra funziona;
//  - ?embed=1 (dentro il gioco: parte da sola, Esc chiude), #id (parte da quella scena e si ferma alla fine),
//    ?test → window.__spiegazione, ?seme= per un esempio preciso;
//  - «Nuovo esempio»: l'esempio viene da polygen.js con un altro seme; il tempo resta dov'è.

/* ---------- aiuti per le scene ---------- */
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const prog = (u, a, b) => clamp((u - a) / (b - a));
export const eo = (p) => 1 - Math.pow(1 - p, 3);
export const lerp = (a, b, k) => a + (b - a) * k;

/** Formula KaTeX dentro un elemento (KaTeX locale, caricato dalla pagina) */
export function tex(el, s, display = false) {
  try { window.katex.render(s, el, { throwOnError: false, displayMode: display }); } catch { el.textContent = s; }
  return el;
}
/** Testo con formule fra $…$ (sottotitoli, didascalie) */
export function conFormule(el, html) {
  el.innerHTML = html;
  if (window.renderMathInElement) window.renderMathInElement(el, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false });
  return el;
}
/**
 * Un pezzo sul palco: { x, y, al: 'c'|'l'|'r', size, col, cls, tex, html, text, w, h, style }
 * x, y in coordinate logiche (1280×720); al dice quale punto del pezzo sta in (x, y).
 */
export function pezzo(strato, o) {
  const el = document.createElement('div');
  el.className = `pz ${o.al || 'c'} ${o.cls || ''}`;
  el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
  if (o.size) el.style.fontSize = o.size + 'px';
  if (o.col) el.style.color = o.col;
  if (o.w) el.style.width = o.w + 'px';
  if (o.h) el.style.height = o.h + 'px';
  if (o.style) for (const [k, v] of Object.entries(o.style)) { if (k.startsWith('--')) el.style.setProperty(k, v); else el.style[k] = v; }
  if (o.tex != null) tex(el, o.tex);
  else if (o.html != null) conFormule(el, o.html);
  else if (o.text != null) el.textContent = o.text;
  el.style.opacity = 0;
  strato.appendChild(el);
  return el;
}
/** Mostra un pezzo: p da 0 a 1 (dissolvenza con piccolo rialzo), dx/dy spostamento, s scala */
export function vedi(el, p, { dx = 0, dy = 0, s = 1, sale = 14 } = {}) {
  p = clamp(p);
  el.style.opacity = p;
  const base = el.classList.contains('c') ? 'translate(-50%,-50%)' : el.classList.contains('r') ? 'translate(-100%,-50%)' : 'translate(0,-50%)';
  const k = s * (0.92 + 0.08 * eo(p));
  el.style.transform = `${base} translate(${dx}px,${dy + (1 - eo(p)) * sale}px) scale(${k})`;
  el.style.visibility = p > 0 ? 'visible' : 'hidden';
}
/** Il messaggio attivo fra più didascalie [[tempo, html, colore], …] nello stesso punto */
export function didascalie(strato, lista, x, y, size = 24) {
  const els = lista.map(([, html, col]) => pezzo(strato, { x, y, size, col, cls: 'dida', html }));
  return (u) => {
    let cur = -1; lista.forEach((m, i) => { if (u >= m[0]) cur = i; });
    els.forEach((el, i) => vedi(el, i === cur ? prog(u, lista[i][0], lista[i][0] + 0.4) : 0, { sale: 6 }));
  };
}

/* ---------- motore ---------- */
export function avvia({ SC, costruttori, esempio, semeIniziale, titolo }) {
  const $ = (id) => document.getElementById(id);
  const TOTAL = SC[SC.length - 1].b;
  const qs = new URLSearchParams(location.search);
  const EMBED = qs.has('embed'), TEST = qs.has('test');
  if (EMBED) document.documentElement.classList.add('embed');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palco = $('palco'), tela = $('tela');
  let E = null, seme = qs.get('seme') || semeIniziale;
  const strati = {}, disegni = {};

  function prepara() {
    E = esempio(seme);
    tela.innerHTML = '';
    for (const sc of SC) {
      const s = document.createElement('div'); s.className = 'strato'; s.dataset.scena = sc.id; s.style.display = 'none';
      tela.appendChild(s);
      strati[sc.id] = s;
      disegni[sc.id] = costruttori[sc.id](s, E);
    }
    testi();
    curScene = -1;
  }

  let t = 4, playing = false, speed = 1, lastTs = null, curScene = -1, stopAt = null;
  const k0 = SC.findIndex((s) => s.id === location.hash.slice(1));
  if (k0 >= 0) { t = SC[k0].a + 0.01; if (EMBED) { playing = !reduce; stopAt = SC[k0].b; } }
  else if (EMBED) { t = 0; playing = !reduce; }
  const finish = () => { if (EMBED && window.parent !== window) window.parent.postMessage({ type: 'spiegazione-finita' }, location.origin); };
  const sceneAt = (tt) => { for (let i = SC.length - 1; i >= 0; i--) if (tt >= SC[i].a) return i; return 0; };

  function draw() {
    const i = sceneAt(t), sc = SC[i], u = t - sc.a;
    for (const s of SC) strati[s.id].style.display = s.id === sc.id ? '' : 'none';
    let f = 1; if (i > 0) f = Math.min(f, prog(u, 0, 0.35)); if (i < SC.length - 1) f = Math.min(f, prog(sc.b - t, 0, 0.35));
    strati[sc.id].style.opacity = f;
    disegni[sc.id](u);
  }

  /* comandi */
  const playB = $('play'), seek = $('seek'), timeEl = $('time'), cap = $('cap'), speedB = $('speed');
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  seek.max = TOTAL;
  const chapBtns = SC.map((sc) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chap'; b.style.setProperty('--c', sc.c);
    b.textContent = sc.label; b.addEventListener('click', () => { t = sc.a + 0.01; playing = true; stopAt = null; });
    $('chaps').appendChild(b); return b;
  });
  function testi() {
    const ol = $('tx'); ol.innerHTML = '';
    SC.forEach((sc) => {
      const li = document.createElement('li'); li.style.setProperty('--c', sc.c);
      li.innerHTML = `<button type="button" class="ts">${fmt(sc.a)}</button><strong>${sc.label}</strong><p></p>`;
      conFormule(li.querySelector('p'), sc.cap(E));
      li.querySelector('.ts').addEventListener('click', () => { t = sc.a + 0.01; playing = true; stopAt = null; window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
      ol.appendChild(li);
    });
  }
  function toggle() { stopAt = null; if (!playing && t >= TOTAL - 0.05) t = 0; playing = !playing; }
  playB.addEventListener('click', toggle);
  palco.addEventListener('click', toggle);
  speedB.addEventListener('click', () => { speed = speed === 1 ? 0.75 : speed === 0.75 ? 0.5 : 1; speedB.textContent = String(speed).replace('.', ',') + '×'; });
  $('nuovo').addEventListener('click', () => { seme = String(Math.floor(Math.random() * 1e9)); prepara(); });
  let dragging = false;
  seek.addEventListener('input', () => { dragging = true; t = +seek.value; });
  seek.addEventListener('change', () => { dragging = false; });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && EMBED && window.parent !== window) { window.parent.postMessage({ type: 'spiegazione-chiudi' }, location.origin); return; }
    if (e.target.closest('input,button') && e.code === 'Space') return;
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    if (e.code === 'ArrowRight') t = Math.min(TOTAL - 0.01, t + 5);
    if (e.code === 'ArrowLeft') t = Math.max(0, t - 5);
  });
  function ui() {
    const ended = t >= TOTAL - 0.05;
    playB.textContent = playing ? '❚❚ Pausa' : ended ? '↺ Rivedi' : '▶ Play';
    if (!dragging) seek.value = t.toFixed(1);
    timeEl.textContent = `${fmt(t)} / ${fmt(TOTAL)}`;
    const i = sceneAt(t);
    if (i !== curScene) { curScene = i; conFormule(cap, SC[i].cap(E)); chapBtns.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false')); }
  }
  function loop(ts) {
    if (playing && lastTs != null) {
      t += Math.min(0.1, (ts - lastTs) / 1000) * speed;
      if (stopAt != null && t >= stopAt - 0.02) { t = stopAt - 0.02; playing = false; stopAt = null; finish(); }
      if (t >= TOTAL) { t = TOTAL - 0.01; playing = false; finish(); }
    }
    lastTs = ts; draw(); ui(); requestAnimationFrame(loop);
  }
  function fit() { tela.style.transform = `scale(${(palco.clientWidth || 1280) / 1280})`; }
  new ResizeObserver(fit).observe(palco);
  prepara(); fit(); draw(); ui();
  requestAnimationFrame(loop);
  if (TEST) window.__spiegazione = { SC, get t() { return t; }, set t(v) { t = v; }, get E() { return E; }, get seme() { return seme; }, nuovo: (s) => { seme = String(s); prepara(); }, titolo };
}

