// Il Polinomio Ignoto: interfaccia. Il colpevole è una carta; si fanno domande sì/no,
// si scagionano i sospetti (il gioco controlla, mai a caso), si accusa e si ottiene la confessione.
import * as C from './casi.js';
import * as A from './algebra.js';
import * as T from './tessere.js';

const $ = (s) => document.querySelector(s);
const qs = new URLSearchParams(location.search);
const TEST = qs.has('test');
const CHIAVE = 'orfini_polinomio_ignoto_v1';

// ---------- KaTeX ----------
function kt(el, tex, display = false) {
  try { window.katex.render(tex, el, { throwOnError: false, displayMode: display }); } catch (e) { el.textContent = tex; }
}
function conFormule(el, html) {
  el.innerHTML = html;
  try {
    window.renderMathInElement(el, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false });
  } catch (e) { /* KaTeX non ancora pronto: resta il testo */ }
}

// ---------- Archivio (album e serie) ----------
function leggi() {
  try { return Object.assign({ album: {}, rari: {}, casi: 0, serie: 0, serieMax: 0 }, JSON.parse(localStorage.getItem(CHIAVE) || '{}')); }
  catch (e) { return { album: {}, rari: {}, casi: 0, serie: 0, serieMax: 0 }; }
}
function scrivi(a) { try { localStorage.setItem(CHIAVE, JSON.stringify(a)); } catch (e) { /* archivio pieno o bloccato */ } }

// ---------- Stato ----------
const S = { possibili: 0, liv: 0, seme: 0, T: null, risposte: [], giu: new Set(), accusa: false, fase: 'indagine', rimbalzi: 0, accuse: 0, aiuti: 0, tentativi: 0 };

const colpevole = () => S.T.carte[S.T.colpevole];
const consistente = (c) => S.risposte.every((r) => r.d.f(c) === r.si);
const inPiedi = () => S.T.carte.filter((c) => !S.giu.has(c.id));
const ottimo = () => Math.ceil(Math.log2(S.T.carte.length));

function nuovoCaso(seme = Math.floor(Math.random() * 1e9), liv = S.liv) {
  modoTessere(false);
  clearTimeout(S.timerCpu);
  Object.assign(S, { liv, seme, T: C.tabellone(seme, liv), risposte: [], giu: new Set(), accusa: false, fase: 'indagine', rimbalzi: 0, accuse: 0, aiuti: 0, tentativi: 0 });
  const u = new URL(location.href);
  u.searchParams.set('seme', seme); u.searchParams.set('livello', liv);
  if (S.modo === 'solo') u.searchParams.delete('modo'); else u.searchParams.set('modo', S.modo);
  history.replaceState(null, '', u);
  document.querySelectorAll('[data-liv]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.liv) === liv)));
  $('#seme').textContent = 'Caso n. ' + seme;
  disegnaCarte();
  disegnaDomande();
  $('#verbale').innerHTML = '';
  preparaSfida();
  aggiornaStato();
  dici(S.modo === 'duello' ? `${S.T.carte.length} sospetti. Tu cerchi il colpevole del computer, lui cerca il tuo: comincia tu con una domanda.`
    : S.modo === 'squadre' ? `${S.T.carte.length} sospetti, un solo colpevole. Comincia la squadra ${S.turno}: una domanda a testa.`
    : `${S.T.carte.length} sospetti, un solo colpevole. Fai una domanda: ogni risposta è un sì o un no.`);
}

// ---------- Carte ----------
function disegnaCarte() {
  const box = $('#carte');
  box.innerHTML = '';
  box.dataset.n = S.T.carte.length;
  for (const c of S.T.carte) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carta';
    b.dataset.id = c.id;
    b.innerHTML = `<span class="num">N.${c.numero}</span><span class="poli"></span><span class="timbro" aria-hidden="true">scagionato</span>`;
    kt(b.querySelector('.poli'), c.tex);
    b.setAttribute('aria-label', `Sospetto ${c.numero}: ${c.testo}`);
    box.appendChild(b);
  }
  requestAnimationFrame(adatta);
}

// Ogni formula alla misura più grande che entra nella sua carta (LIM, tablet, telefono).
function adatta() {
  for (const el of document.querySelectorAll('.carta .poli')) {
    el.style.fontSize = '';
    const spazio = el.parentElement.clientWidth - 16;
    if (el.scrollWidth > spazio) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * spazio / el.scrollWidth).toFixed(1) + 'px';
  }
}
new ResizeObserver(() => requestAnimationFrame(adatta)).observe(document.querySelector('#carte'));

function cartaEl(id) { return $(`.carta[data-id="${id}"]`); }

function abbassa(id, giu = true) {
  const el = cartaEl(id);
  if (giu) S.giu.add(id); else S.giu.delete(id);
  el.classList.toggle('giu', giu);
  el.setAttribute('aria-pressed', String(giu));
  aggiornaStato();
}

function rimbalza(el) {
  el.classList.remove('rimbalza');
  void el.offsetWidth;
  el.classList.add('rimbalza');
}

function tocca(id) {
  if (S.fase !== 'indagine') return;
  const c = S.T.carte[id];
  const el = cartaEl(id);
  if (S.accusa) return accusa(id);
  if (S.tessere) return apriTessere(id);
  if (S.giu.has(id)) { abbassa(id, false); dici(`Sospetto N.${c.numero} di nuovo in piedi.`); return; }
  if (!S.risposte.length) { rimbalza(el); dici('Prima una domanda: senza indizi non si scagiona nessuno.'); return; }
  if (!consistente(c)) {
    abbassa(id, true);
    if (inPiedi().length === 1) dici('Ne resta uno solo. Premi <b>Accusa</b> e indicalo.');
    else if (inPiedi().every(consistente)) dici('Pulito: chi è ancora in piedi è compatibile con tutte le risposte. Serve un\'altra domanda.');
    return;
  }
  S.rimbalzi++;
  rimbalza(el);
  const r = S.risposte[S.risposte.length - 1];
  const motivo = motivoDi(r.d, c);
  dici(`N.${c.numero} non si può scagionare: a «${r.d.testo}» risponde <b>${r.si ? 'sì' : 'no'}</b> come il colpevole (${motivo}).`);
  aggiornaStato();
}

// ---------- Domande ----------
const GRUPPI = { occhio: 'A colpo d\'occhio', scomponi: 'Scomponi e guarda', fattori: 'Indizi sui fattori' };

function disegnaDomande() {
  const box = $('#domande');
  box.innerHTML = '';
  for (const [g, titolo] of Object.entries(GRUPPI)) {
    const ds = S.T.domande.filter((d) => d.g === g);
    if (!ds.length) continue;
    const sez = document.createElement('details');
    sez.className = 'gruppo g-' + g;
    sez.open = g !== 'fattori' || matchMedia('(min-width: 900px)').matches;
    sez.innerHTML = `<summary>${titolo} <span class="quante">${ds.length}</span></summary><div class="lista"></div>`;
    for (const d of ds) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = g === 'fattori' ? 'chip domanda' : 'domanda';
      b.dataset.domanda = d.id;
      if (g === 'fattori') kt(b, '(' + d.tex + ')'); else b.textContent = d.testo;
      if (g === 'fattori') b.title = `(${d.tex}) è un fattore?`;
      sez.querySelector('.lista').appendChild(b);
    }
    box.appendChild(sez);
  }
}

function chiedi(id) {
  if (S.fase !== 'indagine') return;
  if (S.modo === 'duello' && (S.cpu.attesa || S.cpu.pensa)) { dici('Prima tocca al computer: rispondi alla sua domanda sul tuo sospetto.'); return; }
  const d = S.T.domande.find((x) => x.id === id);
  if (!d || S.risposte.some((r) => r.d === d)) return;
  const prima = S.T.carte.filter(consistente);
  const si = d.f(colpevole());
  const vuota = prima.every((c) => d.f(c) === si);
  S.risposte.push({ d, si, vuota });
  const b = $(`[data-domanda="${CSS.escape(id)}"]`);
  b.disabled = true;
  b.dataset.risposta = si ? 'si' : 'no';
  const li = document.createElement('li');
  li.className = si ? 'si' : 'no';
  conFormule(li, `<span class="n">${S.risposte.length}</span><span class="q">${d.g === 'fattori' ? `$(${d.tex})$ è un fattore?` : d.testo}</span><b>${si ? 'SÌ' : 'NO'}</b>${vuota ? '<em>a vuoto</em>' : ''}`);
  $('#verbale').prepend(li);
  if (vuota) dici(`Domanda a vuoto: tutti i sospetti ancora possibili rispondono «${si ? 'sì' : 'no'}». Non ne esclude nessuno.`);
  else dici(`Risposta: <b>${si ? 'sì' : 'no'}</b>. Ora scagiona chi risponderebbe «${si ? 'no' : 'sì'}»: tocca le carte.`);
  if (foglio.matches) apriFoglio(false);   // telefono: si richiude, ora si scagiona sulle carte
  if (S.modo === 'duello') { S.cpu.pensa = true; S.timerCpu = setTimeout(turnoCpu, TEST ? 0 : 900); }
  if (S.modo === 'squadre') passaMano();
  aggiornaStato();
}

// ---------- Aiuto, accusa, confessione ----------
function lente() {
  if (S.fase !== 'indagine') return;
  S.aiuti++;
  const c = inPiedi().find((x) => !consistente(x));
  if (!c) {
    dici(inPiedi().length === 1 ? 'Resta un sospetto: accusalo.' : 'Tutti quelli in piedi sono compatibili con le risposte: fai un\'altra domanda.');
    aggiornaStato();
    return;
  }
  const r = S.risposte.find((x) => x.d.f(c) !== x.si);
  const el = cartaEl(c.id);
  el.classList.remove('lente'); void el.offsetWidth; el.classList.add('lente');
  dici(`Guarda N.${c.numero}: a «${r.d.testo}» risponderebbe <b>${r.si ? 'no' : 'sì'}</b>, il colpevole <b>${r.si ? 'sì' : 'no'}</b>.`);
  aggiornaStato();
}

function modoAccusa(on = !S.accusa) {
  if (on) modoTessere(false);
  S.accusa = on;
  $('#accusa').setAttribute('aria-pressed', String(on));
  $('#carte').classList.toggle('accusa', on);
  if (on) dici('Modalità accusa: tocca il sospetto che credi colpevole.');
}

function accusa(id) {
  const c = S.T.carte[id];
  modoAccusa(false);
  if (S.modo === 'duello' && (S.cpu.attesa || S.cpu.pensa)) { dici('Prima tocca al computer: rispondi alla sua domanda sul tuo sospetto.'); return; }
  if (id === S.T.colpevole) { S.possibili = S.T.carte.filter(consistente).length; return confessa(); }
  S.accuse++;
  abbassa(id, true);
  const r = S.risposte.find((x) => x.d.f(c) !== x.si);
  dici(r ? `Innocente: a «${r.d.testo}» avrebbe risposto <b>${r.si ? 'no' : 'sì'}</b>.`
    : `Innocente. Con le domande fatte non potevi ancora escluderlo: ne serviva un'altra.`);
  if (S.modo === 'squadre') passaMano(true);
}

// ---------- Duello contro il computer e squadre alla LIM (fase 4) ----------
// Duello: il computer ha anche lui un colpevole da trovare, il «tuo sospetto segreto», e fa domande come te.
// Rispondi tu, sul tuo polinomio: se sbagli il gioco corregge e spiega (nessuna penalità), il computer riceve la risposta giusta.
// Squadre: stesso caso, una domanda a turno; l'accusa sbagliata fa perdere il turno, quella giusta vince il caso.
const punti = { A: 0, B: 0 };
const MODI = ['solo', 'duello', 'squadre'];

function preparaSfida() {
  const box = $('#sfida');
  box.hidden = S.modo === 'solo';
  box.dataset.modo = S.modo;
  document.querySelectorAll('[data-modo]').forEach((b) => { if (b.closest('.modi')) b.setAttribute('aria-pressed', String(b.dataset.modo === S.modo)); });
  if (S.modo === 'duello') {
    const rng = C.mulberry32((S.seme ^ 0xd0e110) >>> 0);
    const altri = S.T.carte.filter((c) => c.id !== S.T.colpevole);
    S.mio = altri[Math.floor(rng() * altri.length)].id;
    cartaEl(S.mio).classList.add('mia');
    S.cpu = { rng, risposte: [], attesa: null, pensa: false, sviste: 0 };
    $('#sfida-titolo').textContent = 'Contro il computer';
    const mio = S.T.carte[S.mio];
    conFormule($('#sfida-mio'), `<small>Il tuo sospetto segreto:</small> <b>N.${mio.numero}</b> $${mio.tex}$`);
    corpoSfida(`Il computer cerca il tuo sospetto tra ${S.T.carte.length}. Fai la tua domanda: poi tocca a lui.`);
  }
  if (S.modo === 'squadre') {
    S.turno = S.turno === 'B' ? 'B' : 'A';
    $('#sfida-titolo').textContent = 'Squadre alla lavagna';
    corpoSfida(`Tocca alla squadra <b>${S.turno}</b>: una domanda, poi passa la mano. Chi accusa giusto vince il caso; un'accusa sbagliata fa perdere il turno.`);
  }
  aggiornaSfida();
}

function corpoSfida(html) { conFormule($('#sfida-corpo'), html); }

function aggiornaSfida() {
  if (S.modo === 'squadre') { $('#sfida-punti').textContent = `A ${punti.A} · B ${punti.B}`; return; }
  if (S.modo !== 'duello') return;
  const attesa = !!S.cpu.attesa && S.fase === 'indagine';
  $('#sfida').classList.toggle('attesa', attesa);
  document.querySelectorAll('[data-cpu]').forEach((b) => { b.disabled = !attesa; });
  $('#sfida-punti').textContent = `Il computer: ${possibiliCpu().length} in piedi`;
}

const possibiliCpu = () => S.T.carte.filter((c) => S.cpu.risposte.every((r) => r.d.f(c) === r.si));

function turnoCpu() {
  S.cpu.pensa = false;
  if (S.fase !== 'indagine') return;
  const poss = possibiliCpu();
  if (poss.length === 1) return vinceCpu(poss[0]);
  // domande che dividono i suoi sospetti ancora possibili; ne sceglie una a caso: un avversario che si può battere
  const fatte = new Set(S.cpu.risposte.map((r) => r.d));
  const utili = S.T.domande.filter((d) => !fatte.has(d) && poss.some((c) => d.f(c)) && poss.some((c) => !d.f(c)));
  const d = utili[Math.floor(S.cpu.rng() * utili.length)];
  S.cpu.attesa = d;
  const testo = d.g === 'fattori' ? `$(${d.tex})$ è un fattore?` : d.testo;
  corpoSfida(`Il computer chiede del tuo N.${S.T.carte[S.mio].numero}: <b>«${testo}»</b>`);
  aggiornaSfida();
}

function rispondiCpu(si) {
  const d = S.cpu.attesa;
  if (!d || S.fase !== 'indagine') return;
  const mio = S.T.carte[S.mio], giusta = d.f(mio);
  S.cpu.attesa = null;
  S.cpu.risposte.push({ d, si: giusta });
  const resto = possibiliCpu().length;
  if (si === giusta) corpoSfida(`<span class="giusto">Risposta giusta.</span> Il computer ora ha ${resto} sospett${resto === 1 ? 'o' : 'i'} in piedi. Tocca a te.`);
  else {
    S.cpu.sviste++;
    corpoSfida(`<span class="sbagliato">Attento:</span> il tuo N.${mio.numero} risponde <b>${giusta ? 'sì' : 'no'}</b> (${motivoDi(d, mio)}). Il computer riceve la risposta giusta. Tocca a te.`);
  }
  aggiornaSfida();
}

function vinceCpu(c) {
  S.fase = 'chiuso';
  const colp = colpevole();
  cartaEl(colp.id).classList.add('rivelato');
  corpoSfida(`Il computer accusa N.${c.numero}: è il tuo. Ha vinto lui con ${S.cpu.risposte.length} domande. Il suo colpevole era <b>N.${colp.numero}</b>, ora evidenziato.`);
  dici('Partita al computer. Premi <b>Nuovo caso</b> per la rivincita.');
  aggiornaSfida();
  aggiornaStato();
}

function passaMano(accusaSbagliata = false) {
  S.turno = S.turno === 'A' ? 'B' : 'A';
  corpoSfida(`${accusaSbagliata ? 'Accusa sbagliata: la mano passa. ' : ''}Tocca alla squadra <b>${S.turno}</b>: una domanda, oppure scagionate e accusate.`);
  aggiornaSfida();
}

function cambiaModo(m) {
  if (!MODI.includes(m) || m === S.modo) return;
  S.modo = m;
  nuovoCaso(undefined, S.liv);
}

function confessa() {
  S.fase = 'confessione';
  const c = colpevole();
  const dlg = $('#dlg-confessione');
  kt($('#conf-poli'), c.tex, true);
  $('#conf-num').textContent = 'Sospetto N.' + c.numero;
  const box = $('#conf-opzioni');
  box.innerHTML = '';
  $('#conf-esito').innerHTML = '';
  $('#conf-rivela').hidden = true;
  $('#conf-domanda').hidden = false;
  for (const o of C.confessione(c, C.mulberry32(S.seme ^ 0x5eed))) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opzione';
    b.dataset.tipo = o.tipo;
    kt(b, o.tex, false);
    b.addEventListener('click', () => scegliConfessione(b, o));
    box.appendChild(b);
  }
  if (!dlg.open) dlg.showModal();
}

function scegliConfessione(b, o) {
  S.tentativi++;
  if (o.tipo !== 'giusta') {
    b.disabled = true;
    b.classList.add('no');
    conFormule($('#conf-esito'), o.nota + ' Riprova.');
    return;
  }
  b.classList.add('si');
  chiudiCaso();
}

function chiudiCaso() {
  S.fase = 'chiuso';
  const c = colpevole();
  const a = leggi();
  a.casi++;
  a.album[c.tipo] = (a.album[c.tipo] || 0) + 1;
  if (c.doppio) a.rari.doppio = (a.rari.doppio || 0) + 1;
  if (c.y) a.rari.forestiero = (a.rari.forestiero || 0) + 1;
  const pulito = S.tentativi === 1 && S.accuse === 0;
  a.serie = pulito ? a.serie + 1 : 0;
  a.serieMax = Math.max(a.serieMax, a.serie);
  scrivi(a);

  $('#conf-domanda').hidden = true;
  $('#conf-rivela').hidden = false;
  const sch = C.SCHEDARIO[c.tipo];
  $('#riv-nome').textContent = sch.nome + (c.doppio ? ' · ' + C.RARI.doppio.nome : '') + (c.y ? ' · ' + C.RARI.forestiero.nome : '');
  $('#riv-come').textContent = sch.come;
  kt($('#riv-formula'), c.s ? `${c.tex} = ${c.soluzione}` : `${c.tex}\\ \\text{è irriducibile}`, true);
  disegnaRettangolo(c);
  const n = S.risposte.length, o = ottimo();
  const dedotto = S.possibili === 1;
  const titolo = !dedotto ? 'Colpo di intuito' : n <= o ? 'Commissario Logaritmo' : n <= o + 2 ? 'Ispettore Fattore' : 'Agente Polinomiale';
  conFormule($('#riv-stat'), `
    <div><b>${n}</b><span>domande</span></div>
    <div><b>${o}</b><span>minimo teorico: $\\lceil \\log_2 ${S.T.carte.length} \\rceil$</span></div>
    <div><b>${S.rimbalzi}</b><span>scagionati per sbaglio</span></div>
    <div><b>${a.serie}</b><span>casi puliti di fila (record ${a.serieMax})</span></div>`);
  $('#riv-titolo').textContent = titolo;
  const N = S.T.carte.length;
  $('#riv-nota').innerHTML = !dedotto
    ? `Hai accusato quando i sospetti compatibili con le risposte erano ancora ${S.possibili}: è andata bene, ma non era una deduzione.`
    : n === o ? 'Ogni domanda ha dimezzato i sospetti: meglio di così, nel caso peggiore, non si può.'
    : n < o ? `Risposte fortunate: con ${N} sospetti, per essere sicuri nel caso peggiore servono almeno ${o} domande (2<sup>${o}</sup> ≥ ${N}).`
    : `Con domande sì/no che dividono a metà i sospetti, ${o} bastano per ${N} carte (2<sup>${o}</sup> ≥ ${N}). Cerca domande che dividano i sospetti in due gruppi uguali.`;
  // allenamento collegato nella Quest: le lezioni giuste per il colpevole appena preso
  const lezioni = (['quad', 'diff'].includes(c.tipo) ? [['prodotti-notevoli', 'Prodotti notevoli']] : []).concat([['scomposizioni', 'Scomposizioni']]);
  $('#riv-quest').innerHTML = 'Per allenarti nella Quest: ' + lezioni.map(([id, t]) => `<a href="../../allenamento/#/lezione/${id}/1">${t}</a>`).join(' · ');
  if (S.modo === 'duello') {
    $('#riv-nota').innerHTML = `Duello vinto: tu ${n} domande, il computer ${S.cpu.risposte.length}. ` + $('#riv-nota').innerHTML;
    corpoSfida(`Hai preso il colpevole del computer prima che lui prendesse il tuo.${S.cpu.sviste ? ` Risposte da correggere sul tuo sospetto: ${S.cpu.sviste}.` : ''}`);
    clearTimeout(S.timerCpu); S.cpu.pensa = false; S.cpu.attesa = null;
    aggiornaSfida();
  }
  if (S.modo === 'squadre') {
    punti[S.turno]++;
    $('#riv-nota').innerHTML = `Caso alla squadra ${S.turno}. ` + $('#riv-nota').innerHTML;
    corpoSfida(`Caso vinto dalla squadra <b>${S.turno}</b>. Nel prossimo comincia l'altra squadra.`);
    S.turno = S.turno === 'A' ? 'B' : 'A';
    aggiornaSfida();
  }
  coriandoli();
  aggiornaStato();
}

function disegnaRettangolo(c) {
  const box = $('#riv-rettangolo');
  box.innerHTML = '';
  const R = C.rettangolo(c);
  if (!R) {
    const p = document.createElement('p');
    p.className = 'nota';
    conFormule(p, C.perchéIrriducibile(c));
    box.appendChild(p);
    return;
  }
  const t = document.createElement('div');
  t.className = 'griglia';
  t.style.gridTemplateColumns = `auto repeat(${R.colonne.length}, minmax(64px, 1fr))`;
  const cella = (tex, cls) => { const d = document.createElement('div'); d.className = cls; kt(d, tex); t.appendChild(d); };
  cella(R.fuori ? R.fuori + '\\,\\cdot' : '\\times', 'angolo');
  R.colonne.forEach((x) => cella(x, 'lato'));
  R.righe.forEach((r, i) => { cella(r, 'lato'); R.celle[i].forEach((m) => cella(m.tex, 'area ' + m.stato)); });
  box.appendChild(t);
  const leg = document.createElement('p');
  leg.className = 'nota';
  const stati = new Set(R.celle.flat().map((m) => m.stato));
  leg.innerHTML = 'I lati del rettangolo sono i fattori, l\'area è il polinomio.'
    + (stati.has('annulla') ? ' <span class="tag annulla">si annullano</span> i due termini opposti: resta una differenza.' : '')
    + (stati.has('somma') ? ' <span class="tag somma">si sommano</span> i termini simili: è il termine di mezzo.' : '');
  box.appendChild(leg);
}

// ---------- Banco delle tessere (fase 3) ----------
function modoTessere(on = !S.tessere) {
  if (on && S.accusa) modoAccusa(false);
  S.tessere = on;
  $('#tessere').setAttribute('aria-pressed', String(on));
  $('#carte').classList.toggle('tessere', on);
  if (on) dici('Banco delle tessere: tocca il sospetto che vuoi provare a scomporre.');
}

const banco = { c: null, conf: T.INIZIO() };
function apriTessere(id) {
  const c = S.T.carte[id];
  const fuori = T.fuoriBanco(c);
  if (fuori) { dici(fuori); return; }
  modoTessere(false);
  banco.c = c;
  banco.conf = T.INIZIO();
  $('#tes-num').textContent = 'Sospetto N.' + c.numero;
  kt($('#tes-poli'), c.tex, true);
  disegnaBanco();
  $('#dlg-tessere').showModal();
}

function campo(nome) { const [a, b] = nome.split('.'); return b ? banco.conf[a][b] : banco.conf[a]; }
function imposta(nome, v) { const [a, b] = nome.split('.'); if (b) banco.conf[a][b] = v; else banco.conf[a] = v; }
function limiti(nome) { return nome === 'k' ? T.LIMITI.k : nome.endsWith('.p') ? T.LIMITI.p : T.LIMITI.q; }

function disegnaBanco() {
  const conf = banco.conf, coeff = T.coefficienti(banco.c.p);
  for (const box of document.querySelectorAll('#dlg-tessere .passo')) {
    const n = box.dataset.campo, [lo, hi] = limiti(n), v = campo(n);
    if (!box.firstChild) box.innerHTML = `<button type="button" data-d="-1" aria-label="meno">−</button><output></output><button type="button" data-d="1" aria-label="più">+</button>`;
    box.querySelector('output').textContent = v < 0 ? '−' + -v : v;
    box.querySelector('[data-d="-1"]').disabled = v <= lo;
    box.querySelector('[data-d="1"]').disabled = v >= hi;
  }
  const a = T.area(conf);
  const svil = a.every((x) => !x) ? '0' : A.tex(A.poly([[a[2], 2, 0], [a[1], 1, 0], [a[0], 0, 0]].filter((t) => t[0])));
  kt($('#tes-prodotto'), `\\text{Area: } ${T.prodottoTex(conf)} = ${svil}`);
  $('#tes-disegno').innerHTML = T.svg(conf);
  const r = T.confronta(coeff, conf);
  const n = (v) => (v < 0 ? '−' + -v : String(v));
  const body = $('#tes-conti');
  body.innerHTML = '';
  for (const x of r.righe) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td></td><td>${n(x.rett)}</td><td>${n(x.sosp)}</td><td class="${x.ok ? 'ok' : 'no'}">${x.ok ? '✓' : '✗'}</td>`;
    kt(tr.firstChild, x.tex);
    body.appendChild(tr);
  }
  const esito = $('#tes-esito');
  esito.classList.toggle('provato', r.completo);
  const nulle = r.annullate ? ` Nel rettangolo ${r.annullate} ${r.annullate === 1 ? 'striscia' : 'strisce'} $x$ e altrettante $-x$ si annullano: per questo il termine in $x$ è ${a[1] === 0 ? 'sparito' : 'più piccolo delle strisce'}.` : '';
  conFormule(esito, r.completo
    ? `Provato: $${banco.c.tex} = ${T.prodottoTex(conf)}$, e la scomposizione è completa.${nulle}`
    : r.provato
      ? `L'area torna, ma il lato $${T.latoTex(r.sporco)}$ ${r.sporco.p ? 'ha ancora un fattore comune' : 'è un numero'}: ${r.sporco.p ? 'portalo nel fattore comune' : 'mettilo nel fattore comune'} e la scomposizione sarà completa.${nulle}`
      : 'Il rettangolo non ha ancora l\'area del sospetto: confronta le tessere riga per riga.' + nulle);
}

document.getElementById('dlg-tessere').addEventListener('click', (e) => {
  const b = e.target.closest('.passo button');
  if (!b || b.disabled) return;
  const n = b.parentElement.dataset.campo, [lo, hi] = limiti(n);
  imposta(n, Math.min(hi, Math.max(lo, campo(n) + Number(b.dataset.d))));
  disegnaBanco();
});

// ---------- Foglio delle domande sul telefono (fase 5) ----------
const foglio = matchMedia('(max-width: 900px) and (min-height: 560px)');
function apriFoglio(on) {
  const a = $('.interrogatorio');
  a.classList.toggle('aperto', on);
  $('#apri-domande').setAttribute('aria-expanded', String(on));
  $('#foglio-resto').inert = foglio.matches && !on;
}
// l'altezza del foglio chiuso e del messaggio danno lo spazio delle carte: il foglio non copre nulla
function misuraFoglio() {
  const a = $('.interrogatorio');
  if (!foglio.matches) { $('#foglio-resto').inert = false; return; }
  if (!a.classList.contains('aperto')) document.body.style.setProperty('--foglio-h', a.offsetHeight + 'px');
  document.body.style.setProperty('--messaggio-h', $('#messaggio').offsetHeight + 'px');
  $('#foglio-resto').inert = !a.classList.contains('aperto');
}
{ const ro = new ResizeObserver(() => requestAnimationFrame(misuraFoglio)); ro.observe(document.querySelector('.interrogatorio')); ro.observe(document.querySelector('#messaggio')); }
foglio.addEventListener('change', () => { apriFoglio(false); misuraFoglio(); });

// ---------- Stato e messaggi ----------
function aggiornaStato() {
  if (!S.T) return;
  $('#st-domande').textContent = S.risposte.length;
  $('#st-piedi').textContent = inPiedi().length;
  $('#st-ottimo').textContent = ottimo();
  $('#lente').disabled = S.fase !== 'indagine';
  $('#accusa').disabled = S.fase !== 'indagine';
  $('#tessere').disabled = S.fase !== 'indagine';
}
function dici(html) { conFormule($('#messaggio'), html); }

// ---------- Spazio del messaggio ----------
// Il messaggio in alto ha sempre l'altezza dei più lunghi che il gioco può scrivere (su casi di prova dei tre livelli):
// cambiando testo, caso o livello carte e interrogatorio non si spostano.
const motivoDi = (d, c) => (d.ragione ? d.ragione(c) : (c.s ? `$${c.tex} = ${c.soluzione}$` : `$${c.tex}$ non si scompone`));
function riservaMessaggio() {
  const cand = ['Pulito: chi è ancora in piedi è compatibile con tutte le risposte. Serve un\'altra domanda.',
    'Domanda a vuoto: tutti i sospetti ancora possibili rispondono «sì». Non ne esclude nessuno.',
    'Innocente. Con le domande fatte non potevi ancora escluderlo: ne serviva un\'altra.'];
  for (const liv of [0, 1, 2]) for (const seme of [11, 222, 3333, 44444]) {
    const T = C.tabellone(seme, liv);
    for (const d of T.domande) {
      cand.push(`Guarda N.${T.carte.length}: a «${d.testo}» risponderebbe <b>no</b>, il colpevole <b>sì</b>.`);
      for (const c of T.carte) cand.push(`N.${c.numero} non si può scagionare: a «${d.testo}» risponde <b>sì</b> come il colpevole (${motivoDi(d, c)}).`);
    }
  }
  // lunghezza a vista: le formule contano circa due terzi del loro sorgente
  const lung = (h) => h.replace(/<[^>]+>/g, '').replace(/\$([^$]*)\$/g, (m, t) => 'x'.repeat(Math.ceil(t.length * 0.66))).length;
  cand.sort((a, b) => lung(b) - lung(a));
  window.OK.riserva($('#messaggio'), cand.slice(0, 10));
}

// ---------- Album ----------
function apriAlbum() {
  const a = leggi();
  const box = $('#album-lista');
  box.innerHTML = '';
  const voci = [...Object.entries(C.SCHEDARIO).map(([k, v]) => [v, a.album[k] || 0, false]),
    ...Object.entries(C.RARI).map(([k, v]) => [v, a.rari[k] || 0, true])];
  for (const [v, n, raro] of voci) {
    const li = document.createElement('li');
    li.className = (n ? 'preso' : 'ignoto') + (raro ? ' raro' : '');
    li.innerHTML = `<b>${n ? v.nome : '???'}</b><span>${n ? v.come : 'Non ancora catturato.'}</span><em>${n ? '×' + n : ''}</em>`;
    box.appendChild(li);
  }
  $('#album-casi').textContent = `${a.casi} casi chiusi · serie migliore ${a.serieMax}`;
  $('#dlg-album').showModal();
}

// ---------- Coriandoli (solo se gli effetti non sono ridotti) ----------
function coriandoli() { if (!TEST) window.OK.coriandoli(); }

// ---------- Eventi ----------
document.addEventListener('click', (e) => {
  const carta = e.target.closest('.carta');
  if (carta) return tocca(Number(carta.dataset.id));
  const d = e.target.closest('[data-domanda]');
  if (d) return chiedi(d.dataset.domanda);
  const l = e.target.closest('[data-liv]');
  if (l) return nuovoCaso(undefined, Number(l.dataset.liv));
  const m = e.target.closest('.modi [data-modo]');
  if (m) return cambiaModo(m.dataset.modo);
  const r = e.target.closest('[data-cpu]');
  if (r) return rispondiCpu(r.dataset.cpu === 'si');
});
$('#nuovo').addEventListener('click', () => nuovoCaso());
$('#giorno').addEventListener('click', () => {
  const d = new Date();
  nuovoCaso(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
});
$('#lente').addEventListener('click', lente);
$('#accusa').addEventListener('click', () => modoAccusa());
$('#tessere').addEventListener('click', () => modoTessere());
$('#apri-domande').addEventListener('click', () => apriFoglio(!$('.interrogatorio').classList.contains('aperto')));
$('#tes-chiudi').addEventListener('click', () => $('#dlg-tessere').close());
$('#album').addEventListener('click', apriAlbum);
$('#album-chiudi').addEventListener('click', () => $('#dlg-album').close());
$('#riv-nuovo').addEventListener('click', () => { $('#dlg-confessione').close(); nuovoCaso(); });
$('#dlg-confessione').addEventListener('cancel', (e) => { if (S.fase === 'confessione') e.preventDefault(); });

// ---------- Spiegami: spiegazione animata; scena '' = tutta, oppure l'id di una scena ----------
let apertoDa = null;
function apriSpiegazione(scena, da) {
  apertoDa = da || null;
  $('#explainFrame').src = 'polinomio_ignoto_spiegazione.html?embed=1' + (scena ? '#' + scena : '');
  $('#explain').showModal();
  $('#explainClose').focus();
}
$('#explain').addEventListener('close', () => { $('#explainFrame').src = 'about:blank'; if (apertoDa) apertoDa.focus(); });
$('#explainClose').addEventListener('click', () => $('#explain').close());
window.addEventListener('message', (e) => {
  if (e.origin === location.origin && e.data && e.data.type === 'spiegazione-chiudi' && e.source === $('#explainFrame').contentWindow) $('#explain').close();
});
document.addEventListener('click', (e) => { const b = e.target.closest('[data-explain]'); if (b) apriSpiegazione(b.dataset.explain, b); });

// ---------- Avvio ----------
const semeUrl = Number(qs.get('seme'));
const livUrl = Math.min(2, Math.max(0, Number(qs.get('livello')) || 0));
S.modo = MODI.includes(qs.get('modo')) ? qs.get('modo') : 'solo';
riservaMessaggio();
apriFoglio(false);
nuovoCaso(Number.isFinite(semeUrl) && semeUrl > 0 ? semeUrl : undefined, livUrl);

if (TEST) {
  window.__ignoto = { S, C, T, chiedi, tocca, accusa, consistente, colpevole, lente, nuovoCaso, banco, disegnaBanco, rispondiCpu, turnoCpu, cambiaModo, punti };
}
