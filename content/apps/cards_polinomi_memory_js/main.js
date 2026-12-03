// Memory delle scomposizioni (dicembre 2026): stesso URL di sempre, motore nuovo.
// Le carte nascono dal motore verificato del Polinomio Ignoto: ogni scomposizione è vera e completa.
// Coppie polinomio ↔ scomposizione; nelle Terzine anche il rettangolo delle aree.
import * as A from '../polinomio_ignoto_js/algebra.js';
import * as C from '../polinomio_ignoto_js/casi.js';

const OK = window.OK;
const $ = (s) => document.querySelector(s);
const TEST = new URLSearchParams(location.search).has('test');
const ARCHIVIO = 'orfini_memory_scomposizioni_v1';   // record e preferenze
// chiavi storiche della classifica, lette e scritte come prima
const CLASSIFICA = 'fm_lb', NOME = 'fm_nick', AVATAR = 'fm_avatar';

const AVATARS = ['👨‍🚀', '👩‍🔬', '🥷', '🧙‍♂️', '🧛‍♀️', '🧜‍♂️', '🧚‍♀️', '🧞‍♂️', '🦸‍♀️', '🦹‍♂️', '🕵️‍♀️', '🧑‍🎨'];
const EMOJI = ['🚀', '💎', '🌶️', '🍄', '🎱', '🎸', '🌵', '🔥', '⚡', '🌈', '🪐', '🧩', '🎲', '🎯', '🎨', '🎭', '🎪', '🎡', '🎢',
  '🎈', '🎁', '🏆', '⚽', '🏀', '🎾', '🍩', '🍕', '🍟', '🦄', '🤖', '👾', '👻', '🐙', '🦊', '🐸', '🦖'];

export const LIVELLI = [
  { nome: 'Allenamento', descr: '3 coppie, le carte viste restano in trasparenza', gruppi: 3, fam: 0, fantasma: true },
  { nome: 'Base', descr: '6 coppie: un metodo per volta', gruppi: 6, fam: 0 },
  { nome: 'Intermedio', descr: '8 coppie: due metodi in fila e raccoglimenti a gruppi', gruppi: 8, fam: 1 },
  { nome: 'Avanzato', descr: '10 coppie: anche con la y', gruppi: 10, fam: 2 },
  { nome: 'Terzine', descr: '6 terzine: polinomio, fattori e rettangolo delle aree', gruppi: 6, fam: 1, terzine: true },
];
const FACCE = { poli: 'polinomio', fatt: 'fattori', area: 'aree' };
const NON_SI_SCOMPONE = '\\text{non si scompone}';

// ---------- Mazzo ----------
/** Mazzo deterministico: gruppi di sospetti tutti diversi, un solo irriducibile (fuori dalle Terzine). */
export function mazzo(seme, liv) {
  const L = LIVELLI[liv];
  const rng = C.mulberry32(seme >>> 0);
  const famiglie = C.LIVELLI[L.fam].famiglie.filter((f) => f !== 'irr' && f !== 'irrY');
  const gruppi = [];
  if (!L.terzine) {
    for (let t = 0; t < 50 && !gruppi.length; t++) { const c = C.sospetto(L.fam === 2 && rng() < 0.4 ? 'irrY' : 'irr', rng, L.fam); if (c) gruppi.push(c); }
  }
  const coda = [];
  for (let giro = 0; gruppi.length < L.gruppi && giro < 400; giro++) {
    if (!coda.length) coda.push(...C.mescola(rng, famiglie));
    const c = C.sospetto(coda.shift(), rng, L.fam);
    if (!c || !c.s) continue;
    if (L.terzine && c.s.f.length > 2) continue;
    if (gruppi.some((g) => g.tex === c.tex)) continue;
    gruppi.push(c);
  }
  const ordine = C.mescola(rng, gruppi);
  const emoji = C.mescola(rng, EMOJI);
  const facce = L.terzine ? ['poli', 'fatt', 'area'] : ['poli', 'fatt'];
  const carte = [];
  ordine.forEach((g, i) => facce.forEach((f) => carte.push({ g: i, faccia: f, emoji: emoji[carte.length % emoji.length] })));
  return { gruppi: ordine, carte: C.mescola(rng, carte).map((c, id) => ({ ...c, id })) };
}

/** Controllo del mazzo (test e ?test): abbinamenti unici e veri. */
export function valida(seme, liv) {
  const e = [];
  const { gruppi, carte } = mazzo(seme, liv);
  const L = LIVELLI[liv];
  if (gruppi.length !== L.gruppi) e.push('gruppi: ' + gruppi.length);
  if (gruppi.filter((g) => !g.s).length > (L.terzine ? 0 : 1)) e.push('più di un irriducibile');
  if (new Set(gruppi.map((g) => g.tex)).size !== gruppi.length) e.push('polinomi doppi');
  const testi = gruppi.map((g) => g.soluzione || NON_SI_SCOMPONE);
  if (new Set(testi).size !== testi.length) e.push('scomposizioni doppie');
  for (const g of gruppi) {
    if (g.s && !A.uguali(A.sviluppa(g.s), g.p)) e.push(g.tex + ': scomposizione falsa');
    if (g.s && g.s.f.some(({ p }) => A.irriducibile(p) !== true)) e.push(g.tex + ': scomposizione non finita');
    if (L.terzine && !C.rettangolo(g)) e.push(g.tex + ': senza rettangolo');
  }
  const k = L.terzine ? 3 : 2;
  for (let i = 0; i < gruppi.length; i++) if (carte.filter((c) => c.g === i).length !== k) e.push('gruppo ' + i + ' incompleto');
  return e;
}

// ---------- Stato ----------
const pref = (() => { try { return JSON.parse(localStorage.getItem(ARCHIVIO) || '{}'); } catch (e) { return {}; } })();
const salvaPref = () => OK.scrivi(ARCHIVIO, JSON.stringify(pref));
pref.record = pref.record || {};

const S = {
  liv: Number.isInteger(pref.liv) ? pref.liv : 1, seme: 0, gruppi: [], carte: [], aperte: [], prese: new Set(), viste: new Set(),
  mosse: 0, errori: 0, combo: 0, comboMax: 0, punti: 0, puntiBase: 0, blocco: false, aiuto: !!pref.aiuto,
  raddoppio: null, tempi: { memo: 15, gioco: 90 }, salvato: false,
};

// ---------- Menu ----------
function disegnaMenu() {
  const box = $('#livelli');
  box.innerHTML = '';
  LIVELLI.forEach((L, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'livello';
    b.dataset.liv = i;
    b.setAttribute('aria-pressed', String(i === S.liv));
    const n = L.gruppi * (L.terzine ? 3 : 2);
    const colonne = Math.ceil(Math.sqrt(n));
    b.innerHTML = `<b>${L.nome}</b><span>${L.descr}</span><div class="puntini" style="grid-template-columns: repeat(${colonne}, 7px)">${'<i></i>'.repeat(n)}</div><em class="record">${pref.record[i] ? 'Record ' + pref.record[i] + ' punti' : ''}</em>`;
    box.appendChild(b);
  });
  $('#aiuto').setAttribute('aria-pressed', String(S.aiuto));
  $('#suoni').setAttribute('aria-pressed', String(OK.suoniAccesi()));

  const metodi = [
    ['Raccoglimento totale', '6x^2+9x = 3x\\,(2x+3)'],
    ['Differenza di quadrati', 'A^2-B^2 = (A-B)(A+B)'],
    ['Quadrato di binomio', 'A^2\\pm 2AB+B^2 = (A\\pm B)^2'],
    ['Trinomio somma e prodotto', 'x^2+5x+6 = (x+2)(x+3)'],
    ['Raccoglimento parziale', 'x^3+2x^2+3x+6 = (x^2+3)(x+2)'],
    ['Trappola: irriducibile', 'x^2+9 \\;\\text{non si scompone}', true],
  ];
  const m = $('#metodi');
  m.innerHTML = '';
  for (const [t, tex, trappola] of metodi) {
    const d = document.createElement('div');
    d.className = 'metodo' + (trappola ? ' trappola' : '');
    d.innerHTML = `<b>${t}</b><div class="f"></div>`;
    OK.kt(d.querySelector('.f'), tex);
    m.appendChild(d);
  }
  requestAnimationFrame(() => m.querySelectorAll('.f').forEach((f) => { const k = f.firstElementChild; if (k) OK.adatta(k, 17, 2); }));
  disegnaClassifica();
}

function leggiClassifica() { try { return JSON.parse(localStorage.getItem(CLASSIFICA) || '[]'); } catch (e) { return []; } }

function disegnaClassifica() {
  const ol = $('#classifica');
  const lb = leggiClassifica();
  ol.innerHTML = lb.length ? '' : '<li class="vuota">Ancora nessuna partita salvata.</li>';
  lb.slice(0, 12).forEach((r, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="pos">${i + 1}</span><span>${r.avatar || '👤'}</span><span><span class="n"></span><small>${r.lvl || ''} · ${r.moves} mosse</small></span><b>${r.score}</b>`;
    li.querySelector('.n').textContent = r.name;
    ol.appendChild(li);
  });
}

// ---------- Partita ----------
function nuovaPartita(seme = Math.floor(Math.random() * 1e9), raddoppio = false) {
  const m = mazzo(seme, S.liv);
  Object.assign(S, { seme, gruppi: m.gruppi, carte: m.carte, aperte: [], prese: new Set(), viste: new Set(), mosse: 0, errori: 0, combo: 0, comboMax: 0, blocco: false, salvato: false });
  if (!raddoppio) { S.punti = 0; S.puntiBase = 0; S.raddoppio = null; }
  $('#menu').hidden = true;
  $('#partita').hidden = false;
  $('#esci').hidden = false;
  $('#hud-liv').textContent = LIVELLI[S.liv].nome + (raddoppio ? ' · Raddoppio' : '');
  disegnaTavolo();
  aggiornaHud();
  commento(LIVELLI[S.liv].terzine ? 'Ogni terzina: un polinomio, la sua scomposizione e il rettangolo che ha quell\'area.' : 'Gira due carte: un polinomio e la sua scomposizione completa.');
  if (raddoppio) avviaRaddoppio();
}

function contenuto(el, c) {
  const g = S.gruppi[c.g];
  if (c.faccia === 'poli') OK.kt(el, g.tex);
  else if (c.faccia === 'fatt') OK.kt(el, g.soluzione || NON_SI_SCOMPONE);
  else {
    const R = C.rettangolo(g);
    const wrap = document.createElement('span');
    wrap.className = 'aree';
    if (R.fuori) { const f = document.createElement('span'); OK.kt(f, R.fuori + '\\,\\cdot'); wrap.appendChild(f); }
    const gr = document.createElement('span');
    gr.className = 'griglia';
    gr.style.gridTemplateColumns = `repeat(${R.colonne.length}, auto)`;
    R.celle.flat().forEach((m) => { const s = document.createElement('span'); if (m.stato) s.className = m.stato; OK.kt(s, m.tex); gr.appendChild(s); });
    wrap.appendChild(gr);
    el.appendChild(wrap);
  }
}

function disegnaTavolo() {
  const t = $('#tavolo');
  t.innerHTML = '';
  t.classList.toggle('aiuto', S.aiuto || !!LIVELLI[S.liv].fantasma);
  for (const c of S.carte) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carta';
    b.dataset.id = c.id;
    b.dataset.faccia = c.faccia;
    b.style.setProperty('--tinta', `var(--t${(c.g % 8) + 1})`);
    b.setAttribute('aria-label', `Carta coperta: ${FACCE[c.faccia]}`);
    b.innerHTML = `<span class="giro"><span class="dorso"><span class="emoji" aria-hidden="true">${c.emoji}</span><span class="tipo">${FACCE[c.faccia]}</span><span class="fantasma"><span class="contenuto"></span></span></span><span class="fronte"><span class="contenuto"></span></span></span>`;
    contenuto(b.querySelector('.fronte .contenuto'), c);
    contenuto(b.querySelector('.fantasma .contenuto'), c);
    t.appendChild(b);
  }
  const p = $('#progressi');
  p.innerHTML = '';
  S.gruppi.forEach((_, i) => { const x = document.createElement('i'); x.dataset.g = i; x.style.setProperty('--tinta', `var(--t${(i % 8) + 1})`); p.appendChild(x); });
  requestAnimationFrame(disponi);
}

/** Colonne e righe che danno le carte più grandi possibili nello spazio libero (LIM, tablet, telefono). */
function disponi() {
  const t = $('#tavolo');
  if ($('#partita').hidden) return;
  const n = S.carte.length, gap = 10, W = t.clientWidth, H = Math.max(t.clientHeight, 260);
  let meglio = null;
  for (let col = 2; col <= n; col++) {
    const righe = Math.ceil(n / col);
    let w = (W - gap * (col - 1)) / col, h = (H - gap * (righe - 1)) / righe;
    h = Math.min(h, w / 1.05);
    w = Math.min(w, h * 1.9);
    if (h < 64 && meglio) continue;
    const area = w * h;
    if (!meglio || area > meglio.area) meglio = { col, righe, w, h, area };
  }
  t.style.gridTemplateColumns = `repeat(${meglio.col}, ${Math.floor(meglio.w)}px)`;
  t.style.gridAutoRows = `${Math.max(64, Math.floor(meglio.h))}px`;
  requestAnimationFrame(() => {
    const max = Math.min(30, meglio.h * 0.3);
    document.querySelectorAll('.carta .fronte .contenuto').forEach((el) => OK.adatta(el, max, 18));
    document.querySelectorAll('.carta .fantasma .contenuto').forEach((el) => OK.adatta(el, max * 0.7, 6));
  });
}
new ResizeObserver(() => requestAnimationFrame(disponi)).observe($('#tavolo'));

const cartaEl = (id) => $(`.carta[data-id="${id}"]`);

function gira(id) {
  const c = S.carte[id];
  if (!c || S.blocco || S.prese.has(c.g) || S.aperte.includes(id)) return;
  if (S.raddoppio && S.raddoppio.fase === 'memo') return;
  const el = cartaEl(id);
  el.classList.add('su', 'vista');
  el.setAttribute('aria-label', `${FACCE[c.faccia]}: ${S.gruppi[c.g].testo}`);
  S.viste.add(id);
  S.aperte.push(id);
  OK.suono('gira');
  const k = LIVELLI[S.liv].terzine ? 3 : 2;
  const aperte = S.aperte.map((i) => S.carte[i]);
  // terzine: si può chiudere prima se le prime due sono già di gruppi diversi
  const diverse = aperte.some((x) => x.g !== aperte[0].g);
  if (aperte.length < k && !diverse) return;
  S.mosse++;
  if (!diverse) presa(aperte); else sbaglio(aperte);
  aggiornaHud();
}

function presa(aperte) {
  const g = aperte[0].g, G = S.gruppi[g];
  S.prese.add(g);
  S.aperte = [];
  S.combo++;
  S.comboMax = Math.max(S.comboMax, S.combo);
  const guadagno = 100 * Math.min(S.combo, 4);
  S.punti += guadagno;
  aperte.forEach((x) => { const el = cartaEl(x.id); el.classList.remove('su'); el.classList.add('presa'); });
  $(`#progressi i[data-g="${g}"]`).classList.add('preso');
  const sch = C.SCHEDARIO[G.tipo];
  const metodo = sch.come.split(':')[0];
  const nome = !G.s ? 'Irriducibile' : G.doppio ? 'Raccoglimento totale, poi ' + metodo.toLowerCase() : metodo;
  const formula = G.s ? `$${G.tex} = ${G.soluzione}$` : `$${G.tex}$ non si scompone`;
  commento(`<b>+${guadagno}</b>${S.combo > 1 ? ` · combo ×${Math.min(S.combo, 4)}` : ''} · ${nome}: ${formula}`, 'si');
  OK.suono(S.combo > 1 ? 'combo' : 'si', Math.min(S.combo - 1, 6) * 2);
  const cb = $('#hud-combo');
  cb.classList.remove('su'); void cb.offsetWidth; cb.classList.add('su');
  if (S.prese.size === S.gruppi.length) setTimeout(fine, TEST ? 0 : 700, true);
}

function sbaglio(aperte) {
  S.errori++;
  S.combo = 0;
  S.blocco = true;
  commento(spiegaErrore(aperte), 'no');
  OK.suono('no');
  aperte.forEach((x) => cartaEl(x.id).classList.add('sbaglio'));
  setTimeout(() => {
    aperte.forEach((x) => { const el = cartaEl(x.id); el.classList.remove('su', 'sbaglio'); el.setAttribute('aria-label', `Carta coperta: ${FACCE[x.faccia]}`); });
    S.aperte = [];
    S.blocco = false;
  }, TEST ? 0 : 1300);
}

/** Perché due carte non stanno insieme: con i conti, non con un «sbagliato». */
export function spiegaErrore(aperte) {
  const per = (f) => aperte.filter((x) => x.faccia === f);
  const P = per('poli'), F = per('fatt'), R = per('area');
  const gruppo = LIVELLI[S.liv].terzine ? 'terzina' : 'coppia';
  if (P.length > 1) return `Due polinomi: in ogni ${gruppo} ce n'è uno solo. Cerca la sua scomposizione.`;
  if (F.length > 1) return `Due scomposizioni: in ogni ${gruppo} ce n'è una sola.`;
  if (R.length > 1) return 'Due rettangoli: in ogni terzina ce n\'è uno solo.';
  const g = (x) => S.gruppi[x.g];
  if (P.length && F.length) {
    const p = g(P[0]), f = g(F[0]);
    if (!f.s) return `$${p.tex}$ invece si scompone: cerca la sua scomposizione.`;
    return `Sviluppa: $${f.soluzione} = ${f.tex}$, non $${p.tex}$.`;
  }
  if (P.length && R.length) return `Somma le caselle del rettangolo: fanno $${g(R[0]).tex}$, non $${g(P[0]).tex}$.`;
  if (F.length && R.length) return `I lati di quel rettangolo non sono $${g(F[0]).soluzione}$: la sua area è $${g(R[0]).tex}$.`;
  return 'Non stanno insieme: riprova.';
}

function commento(html, tipo = '') {
  const el = $('#commento');
  el.className = 'commento ' + tipo;
  el.innerHTML = '<span></span>';
  OK.conFormule(el.firstChild, html);
  void el.offsetWidth;
  el.classList.add('nuovo');
}

function aggiornaHud() {
  $('#hud-mosse').textContent = S.mosse;
  $('#hud-punti').textContent = S.punti;
  $('#hud-combo b').textContent = '×' + Math.max(1, Math.min(S.combo, 4));
}

// ---------- Raddoppio (facoltativo, senza perdite) ----------
function avviaRaddoppio() {
  S.raddoppio = { fase: 'memo', resta: S.tempi.memo, punti0: S.punti };
  document.querySelectorAll('.carta').forEach((el) => el.classList.add('su'));
  const cr = $('#cronometro');
  cr.hidden = false;
  const tic = () => {
    const R = S.raddoppio;
    if (!R) return;
    cr.textContent = (R.fase === 'memo' ? 'Guarda: ' : '') + R.resta + ' s';
    cr.classList.toggle('poco', R.fase === 'gioco' && R.resta <= 10);
    if (R.resta-- > 0) { R.timer = setTimeout(tic, 1000); return; }
    if (R.fase === 'memo') {
      document.querySelectorAll('.carta').forEach((el) => el.classList.remove('su'));
      Object.assign(R, { fase: 'gioco', resta: S.tempi.gioco });
      R.timer = setTimeout(tic, 0);
    } else fine(false);
  };
  tic();
}

// ---------- Fine ----------
function stelle() {
  const n = S.gruppi.length * (LIVELLI[S.liv].terzine ? 1.4 : 1);
  return S.mosse <= Math.ceil(n * 1.75) ? 3 : S.mosse <= Math.ceil(n * 2.5) ? 2 : 1;
}

function fine(vinto) {
  const R = S.raddoppio;
  let titolo;
  if (R) {
    clearTimeout(R.timer);
    $('#cronometro').hidden = true;
    const giro = S.punti - R.punti0;
    if (vinto) { S.punti += giro; titolo = `Raddoppio riuscito: +${giro} punti extra`; }
    else titolo = 'Tempo finito: i punti fatti restano';
    S.raddoppio = null;
  } else titolo = ['', 'Fatto. Ora prova con meno mosse', 'Bella memoria', 'Memoria da elefante'][stelle()];
  OK.suono('vittoria');
  if (vinto) OK.coriandoli();
  const rec = pref.record[S.liv] || 0;
  const nuovoRecord = S.punti > rec;
  if (nuovoRecord) { pref.record[S.liv] = S.punti; salvaPref(); }
  $('#fine-titolo').textContent = titolo + (nuovoRecord ? ' · nuovo record' : '');
  $('#fine-punti').textContent = S.punti;
  const st = $('#stelle');
  st.classList.remove('via');
  [...st.children].forEach((s, i) => s.classList.toggle('on', i < stelle()));
  $('#fine-cifre').innerHTML = `
    <div><b>${S.mosse}</b><span>mosse (minimo ${S.gruppi.length})</span></div>
    <div><b>${S.errori}</b><span>abbinamenti sbagliati</span></div>
    <div><b>×${Math.min(S.comboMax, 4)}</b><span>combo migliore</span></div>
    <div><b>${Math.max(rec, S.punti)}</b><span>record del livello</span></div>`;
  $('#nome').value = OK.leggi(NOME) || '';
  $('#nome').removeAttribute('aria-invalid');
  $('#avatar').textContent = OK.leggi(AVATAR) || AVATARS[0];
  $('#salva-msg').textContent = '';
  $('#salva').disabled = false;
  $('#raddoppio').hidden = !vinto || !!R;
  $('#nota-raddoppio').hidden = !vinto || !!R;
  const d = $('#dlg-fine');
  if (!d.open) d.showModal();
  requestAnimationFrame(() => st.classList.add('via'));
}

function salva() {
  const nome = $('#nome').value.trim();
  const msg = $('#salva-msg');
  if (!nome) {
    $('#nome').setAttribute('aria-invalid', 'true');
    msg.className = 'no';
    msg.textContent = 'Scrivi un nome (anche un soprannome) per entrare in classifica.';
    $('#nome').focus();
    return;
  }
  if (S.salvato) return;
  OK.scrivi(NOME, nome);
  const lb = leggiClassifica();
  lb.push({ name: nome, avatar: $('#avatar').textContent, score: S.punti, moves: S.mosse, minMoves: S.gruppi.length, lvl: LIVELLI[S.liv].nome, date: new Date().toLocaleDateString() });
  lb.sort((a, b) => b.score - a.score || a.moves - b.moves);
  OK.scrivi(CLASSIFICA, JSON.stringify(lb.slice(0, 50)));
  S.salvato = true;
  $('#salva').disabled = true;
  $('#nome').removeAttribute('aria-invalid');
  msg.className = '';
  msg.textContent = `Salvato: posizione ${lb.findIndex((r) => r.score === S.punti && r.name === nome) + 1} di ${Math.min(lb.length, 50)}.`;
}

function alMenu() {
  if (S.raddoppio) { clearTimeout(S.raddoppio.timer); S.raddoppio = null; $('#cronometro').hidden = true; }
  const d = $('#dlg-fine');
  if (d.open) d.close();
  $('#partita').hidden = true;
  $('#menu').hidden = false;
  $('#esci').hidden = true;
  disegnaMenu();
}

// ---------- Eventi ----------
document.addEventListener('click', (e) => {
  const c = e.target.closest('.carta');
  if (c) return gira(Number(c.dataset.id));
  const l = e.target.closest('.livello');
  if (l) {
    S.liv = Number(l.dataset.liv);
    pref.liv = S.liv; salvaPref();
    document.querySelectorAll('.livello').forEach((b) => b.setAttribute('aria-pressed', String(b === l)));
  }
});
$('#gioca').addEventListener('click', () => nuovaPartita());
$('#aiuto').addEventListener('click', () => { S.aiuto = !S.aiuto; pref.aiuto = S.aiuto; salvaPref(); $('#aiuto').setAttribute('aria-pressed', String(S.aiuto)); });
$('#suoni').addEventListener('click', () => { OK.impostaSuoni(!OK.suoniAccesi()); $('#suoni').setAttribute('aria-pressed', String(OK.suoniAccesi())); OK.suono('si'); });
$('#esci').addEventListener('click', alMenu);
$('#al-menu').addEventListener('click', alMenu);
$('#ancora').addEventListener('click', () => { $('#dlg-fine').close(); nuovaPartita(); });
$('#raddoppio').addEventListener('click', () => { $('#dlg-fine').close(); nuovaPartita(undefined, true); });
$('#salva').addEventListener('click', salva);
$('#nome').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) salva(); });
$('#avatar').addEventListener('click', () => {
  const b = $('#avatar');
  const n = AVATARS[(AVATARS.indexOf(b.textContent) + 1) % AVATARS.length];
  b.textContent = n;
  OK.scrivi(AVATAR, n);
});
document.addEventListener('ok:tema', () => requestAnimationFrame(disponi));

disegnaMenu();
const semeUrl = Number(new URLSearchParams(location.search).get('seme'));
if (semeUrl > 0) {
  const l = Number(new URLSearchParams(location.search).get('livello'));
  if (l >= 0 && l < LIVELLI.length) S.liv = l;
  nuovaPartita(semeUrl);
}
if (TEST) window.__memory = { S, LIVELLI, mazzo, valida, gira, nuovaPartita, spiegaErrore, alMenu };
