/* Orfini Math Lab — minigioco della pagina 404: «Fuori dominio».
   Corsa infinita: l'astromatemauta salta (tenendo premuto salta più in alto) e si abbassa
   per evitare formule disegnate con KaTeX. La velocità cresce piano, come nei giochi
   offline dei browser; personaggio, ostacoli e grafica sono del sito.
   Formule: solo argomenti trattati nel sito (frazioni, potenze, radicali, prodotti notevoli,
   equazioni, sistemi, retta, parabola, goniometria, logaritmi, Pitagora, φ, π, probabilità).
   Colori: solo variabili di sito/tema.css. Nessuna libreria oltre a KaTeX (locale). */
(function () {
  'use strict';

  const pista = document.getElementById('pista');
  if (!pista) return;
  const canvas = pista.querySelector('canvas');
  const mondo = pista.querySelector('.mondo');
  const ctx = canvas.getContext('2d');
  const elPunti = document.getElementById('punti');
  const elRecord = document.getElementById('record');
  const elStato = document.getElementById('stato-gioco');
  const elTitolo = document.getElementById('stato-titolo');
  const elTesto = document.getElementById('stato-testo');
  const btnRiprova = document.getElementById('riprova');
  const btnSuono = document.getElementById('suono');
  const btnSalta = document.getElementById('tasto-salta');
  const btnGiu = document.getElementById('tasto-giu');
  const annuncio = document.getElementById('annuncio-gioco');

  /* ---------- mondo logico: alto 200, largo quanto serve ---------- */
  const H = 200, SUOLO = 168;
  const tocco = matchMedia('(any-pointer: coarse)').matches;
  let scala = 1, W = 600, dpr = 1;

  /* ---------- regole del moto (unità per fotogramma a 60 fps) ---------- */
  const GRAVITA = 0.6, SALTO_V = -10, CADUTA_V = -5, SALTO_MIN = 28;
  const V0 = 6, VMAX = 13, ACCEL = 0.001;
  const CHIAVE_RECORD = 'orfini_404_record';

  /* ---------- formule: tre livelli più gli ostacoli in volo ---------- */
  const LIV1 = ['\\pi', '\\varphi', '\\sqrt{2}', 'x^2', '\\tfrac{1}{2}', '\\tfrac{3}{4}', '25\\%', '10^3', '2^5', '-7', '0{,}5', '\\varnothing', 'a+b', '\\sqrt{9}'];
  const LIV2 = ['(a+b)^2', 'a^2-b^2', '2x+3=7', 'y=mx+q', '\\sin^2x+\\cos^2x=1', '\\log_2 8=3', '6{,}02\\cdot10^{23}', 'P=\\tfrac{1}{6}', 'c^2=a^2+b^2',
    'x^2-5x+6', 'A\\cap B', 'x_V=-\\tfrac{b}{2a}', '\\tfrac{3}{4}+\\tfrac{1}{4}=1', '\\text{mcm}(4,6)=12'];
  const LIV3 = ['x=\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}', '\\begin{cases}x+y=5\\\\x-y=1\\end{cases}', '\\dfrac{a^2-b^2}{a-b}', '\\varphi=\\dfrac{1+\\sqrt5}{2}',
    '\\dfrac{x-1}{x+2}\\ge0', '\\begin{vmatrix}2&1\\\\1&3\\end{vmatrix}=5', '\\Delta=b^2-4ac', '\\dfrac{F_{n+1}}{F_n}\\approx\\varphi', 'y=ax^2+bx+c'];
  const VOLO = ['\\dfrac{1}{2}', '\\infty', '\\pi', '\\varphi', '\\sqrt{3}', '\\dfrac{2}{3}'];

  /* ---------- colori dal tema ---------- */
  let C = {};
  function leggiColori() {
    const s = getComputedStyle(document.documentElement);
    const v = (n) => s.getPropertyValue(n).trim();
    C = {
      testo: v('--om-testo'), testo2: v('--om-testo-2'), bordo: v('--om-bordo-forte'), bordoTenue: v('--om-bordo'),
      fondo: v('--om-fondo'), superficie2: v('--om-superficie-2'), accento: v('--om-accento'), fuoco: v('--om-fuoco'),
      liv: [v('--om-testo'), v('--om-attivita'), v('--om-allenati')], volo: v('--om-journal')
    };
  }

  /* ---------- stato ---------- */
  const st = {
    fase: 'attesa', // attesa | corsa | pausa | fine
    v: V0, dist: 0, punti: 0, record: 0, prossimoTraguardo: 100,
    giocatore: { y: 0, vy: 0, inAria: false, giu: false, tenuto: false, salitoDa: 0 },
    ostacoli: [], fraUn: 120, passo: 0, stelle: [], suono: false, lampeggio: 0, mortoAlle: 0
  };
  try { st.record = Number(localStorage.getItem(CHIAVE_RECORD)) || 0; } catch (e) { /* niente archivio */ }

  const ridotti = () => document.documentElement.dataset.effetti === 'ridotti' || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- dimensioni ---------- */
  function misura() {
    const r = pista.getBoundingClientRect();
    scala = Math.min(1.9, Math.max(0.7, r.width / 470));
    W = r.width / scala;
    pista.style.height = Math.round(H * scala) + 'px';
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(H * scala * dpr);
    mondo.style.width = W + 'px';
    mondo.style.transform = `scale(${scala})`;
    if (!st.stelle.length || st.stelle.largo !== Math.round(W)) creaStelle();
    disegna();
  }

  function creaStelle() {
    // stelle fisse per la sessione: un generatore semplice, ripetibile
    let s = 404;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    st.stelle = Array.from({ length: Math.round(W / 9) }, () => ({ x: rnd() * W, y: rnd() * (SUOLO - 30), r: rnd() < 0.15 ? 1.4 : 0.8, a: 0.25 + rnd() * 0.5 }));
    st.stelle.largo = Math.round(W);
  }

  /* ---------- ostacoli ---------- */
  function scegliFormula() {
    const p = st.punti;
    const pesi = p < 100 ? [1, 0, 0] : p < 300 ? [0.7, 0.3, 0] : p < 600 ? [0.35, 0.45, 0.2] : [0.2, 0.45, 0.35];
    const r = Math.random();
    const liv = r < pesi[0] ? 0 : r < pesi[0] + pesi[1] ? 1 : 2;
    const lista = [LIV1, LIV2, LIV3][liv];
    return { tex: lista[Math.floor(Math.random() * lista.length)], liv };
  }

  function creaElemento(tex, px, colore) {
    const el = document.createElement('div');
    el.className = 'ostacolo';
    el.style.fontSize = px + 'px';
    el.style.color = colore;
    el.setAttribute('aria-hidden', 'true');
    if (window.katex) katex.render(tex, el, { throwOnError: false, displayMode: false });
    else el.textContent = '';
    mondo.appendChild(el);
    return el;
  }

  function aggiungiOstacolo() {
    const v = st.v;
    const inVolo = st.punti >= 250 && v >= 7.5 && Math.random() < 0.25;
    if (inVolo) {
      const tex = VOLO[Math.floor(Math.random() * VOLO.length)];
      const el = creaElemento(tex, 26, C.volo);
      const w = el.offsetWidth, h = el.offsetHeight;
      // tre quote: bassa (si salta), media (ci si abbassa), alta (si passa sotto)
      const base = [12, 31, 62][Math.floor(Math.random() * 3)];
      const o = { el, x: W + 10, y: SUOLO - base - h, w, h, volo: true, fase: Math.random() * 6 };
      st.ostacoli.push(o);
      return w;
    }
    // a terra: la formula deve poter essere saltata alla velocità attuale
    for (let tent = 0; tent < 6; tent++) {
      const { tex, liv } = tent < 5 ? scegliFormula() : { tex: LIV1[0], liv: 0 };
      let px = liv === 2 ? 20 : 25;
      const el = creaElemento(tex, px, C.liv[liv]);
      let w = el.offsetWidth, h = el.offsetHeight;
      if (h > 60) { px = px * 60 / h; el.style.fontSize = px + 'px'; w = el.offsetWidth; h = el.offsetHeight; }
      const maxW = v * (29 - h * 0.17) - 30;
      if (w > maxW && tent < 5) { el.remove(); continue; }
      st.ostacoli.push({ el, x: W + 10, y: SUOLO - h, w, h, volo: false });
      return w;
    }
    return 40;
  }

  /* ---------- giocatore ---------- */
  const GX = 34; // posizione orizzontale fissa

  function scatolaGiocatore() {
    const g = st.giocatore;
    const piedi = SUOLO + g.y;
    return g.giu && !g.inAria
      ? { x: GX - 2, y: piedi - 24, w: 34, h: 23 }
      : { x: GX + 3, y: piedi - 42, w: 20, h: 40 };
  }

  function salta() {
    const g = st.giocatore;
    if (st.fase === 'fine' && performance.now() - st.mortoAlle < 400) return; // niente ripartenze per sbaglio
    if (st.fase === 'attesa' || st.fase === 'fine') { parti(); }
    if (st.fase === 'pausa') { riprendi(); return; }
    if (st.fase !== 'corsa' || g.inAria || g.giu) return;
    g.inAria = true; g.vy = SALTO_V - st.v / 10; g.tenuto = true; g.salitoDa = 0;
    bip(520, 0.06);
  }
  function rilasciaSalto() {
    const g = st.giocatore;
    g.tenuto = false;
    if (g.inAria && -g.y >= SALTO_MIN && g.vy < CADUTA_V) g.vy = CADUTA_V;
  }
  function abbassati(su) {
    const g = st.giocatore;
    if (st.fase !== 'corsa') return;
    g.giu = su;
    if (su && g.inAria) g.vy = Math.max(g.vy, 2); // in aria scende in fretta
  }

  /* ---------- fasi ---------- */
  function parti() {
    st.ostacoli.forEach((o) => o.el.remove());
    Object.assign(st, { fase: 'corsa', v: V0, dist: 0, punti: 0, prossimoTraguardo: 100, ostacoli: [], fraUn: 140, lampeggio: 0 });
    Object.assign(st.giocatore, { y: 0, vy: 0, inAria: false, giu: false, tenuto: false });
    pista.dataset.fase = 'corsa';
    elStato.hidden = true;
    ultimo = performance.now();
    requestAnimationFrame(ciclo);
  }
  function pausa() {
    if (st.fase !== 'corsa') return;
    st.fase = 'pausa'; pista.dataset.fase = 'pausa';
    mostraStato('In pausa', tocco ? 'Tocca la pista per riprendere.' : 'Premi Spazio o tocca la pista per riprendere.', false);
  }
  function riprendi() {
    st.fase = 'corsa'; pista.dataset.fase = 'corsa'; elStato.hidden = true;
    ultimo = performance.now();
    requestAnimationFrame(ciclo);
  }
  function fine() {
    st.fase = 'fine'; pista.dataset.fase = 'fine'; st.mortoAlle = performance.now();
    const p = Math.floor(st.punti);
    const nuovo = p > st.record;
    if (nuovo) { st.record = p; try { localStorage.setItem(CHIAVE_RECORD, String(p)); } catch (e) { /* */ } }
    aggiornaPunti();
    mostraStato('Fuori dominio', nuovo ? `Nuovo record: ${p} punti.` : `${p} punti · record ${st.record}.`, true);
    annuncio.textContent = `Fuori dominio a ${p} punti. Record ${st.record}.`;
    bip(160, 0.25, 'sawtooth');
    disegna();
  }
  function mostraStato(titolo, testo, conPulsante) {
    elTitolo.textContent = titolo;
    elTesto.textContent = testo;
    btnRiprova.hidden = !conPulsante;
    elStato.hidden = false;
  }

  /* ---------- ciclo ---------- */
  let ultimo = 0;
  function ciclo(t) {
    if (st.fase !== 'corsa') return;
    const f = Math.min(3, (t - ultimo) / (1000 / 60));
    ultimo = t;
    aggiorna(f);
    disegna();
    if (st.fase === 'corsa') requestAnimationFrame(ciclo);
  }

  function aggiorna(f) {
    const g = st.giocatore;
    st.v = Math.min(VMAX, st.v + ACCEL * f);
    const dx = st.v * f;
    st.dist += dx;
    st.punti = st.dist * 0.025;
    st.passo += dx;

    // moto verticale
    if (g.inAria) {
      g.vy += GRAVITA * f * (g.giu ? 2.2 : 1);
      g.y += g.vy * f;
      if (!g.tenuto && -g.y >= SALTO_MIN && g.vy < CADUTA_V) g.vy = CADUTA_V;
      if (g.y >= 0) { g.y = 0; g.vy = 0; g.inAria = false; }
    }

    // ostacoli
    st.fraUn -= dx;
    if (st.fraUn <= 0) {
      const w = aggiungiOstacolo();
      const gap = (0.6 * w + 150 + st.v * 14) * (1 + Math.random() * 0.5);
      st.fraUn = gap;
    }
    const sg = scatolaGiocatore();
    for (const o of st.ostacoli) {
      o.x -= dx * (o.volo ? 1.08 : 1);
      const bob = o.volo && !ridotti() ? Math.sin((st.dist / 40) + o.fase) * 2 : 0;
      o.el.style.transform = `translate(${o.x}px, ${o.y + bob}px)`;
      // margini interni: KaTeX lascia aria attorno ai simboli
      const mx = o.w * 0.14, my = o.h * 0.12;
      if (sg.x < o.x + o.w - mx && sg.x + sg.w > o.x + mx && sg.y < o.y + bob + o.h - my && sg.y + sg.h > o.y + bob + my) {
        fine();
        return;
      }
    }
    while (st.ostacoli.length && st.ostacoli[0].x + st.ostacoli[0].w < -20) st.ostacoli.shift().el.remove();

    // traguardi ogni 100 punti
    if (st.punti >= st.prossimoTraguardo) {
      st.prossimoTraguardo += 100;
      if (!ridotti()) st.lampeggio = 54;
      bip(880, 0.08); setTimeout(() => bip(1320, 0.08), 90);
    }
    if (st.lampeggio > 0) st.lampeggio -= f;
    aggiornaPunti();
  }

  function aggiornaPunti() {
    const p = Math.floor(st.punti);
    elPunti.textContent = String(p).padStart(5, '0');
    elPunti.classList.toggle('lampeggia', st.lampeggio > 0 && Math.floor(st.lampeggio / 9) % 2 === 0);
    elRecord.textContent = st.record ? 'REC ' + String(st.record).padStart(5, '0') : '';
  }

  /* ---------- disegno ---------- */
  function disegna() {
    ctx.setTransform(scala * dpr, 0, 0, scala * dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // stelle: si muovono piano, in parallasse
    const off = ridotti() ? 0 : (st.dist * 0.08);
    ctx.fillStyle = C.testo2;
    for (const s of st.stelle) {
      const x = ((s.x - off) % W + W) % W;
      ctx.globalAlpha = s.a;
      ctx.beginPath(); ctx.arc(x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // il suolo è un asse dei numeri che scorre
    ctx.strokeStyle = C.bordo; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, SUOLO + 0.5); ctx.lineTo(W, SUOLO + 0.5); ctx.stroke();
    const passo = 50, inizio = st.dist % passo;
    ctx.fillStyle = C.testo2;
    ctx.font = '10px "Space Mono", ui-monospace, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let x = -inizio; x < W + passo; x += passo) {
      const n = Math.round((st.dist + x) / passo);
      const lungo = n % 2 === 0;
      ctx.beginPath(); ctx.moveTo(x, SUOLO); ctx.lineTo(x, SUOLO + (lungo ? 7 : 4)); ctx.stroke();
      if (lungo) ctx.fillText(String(n / 2), x, SUOLO + 10);
    }

    disegnaAstronauta();
  }

  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  function disegnaAstronauta() {
    const g = st.giocatore;
    const piedi = SUOLO + g.y;
    const morto = st.fase === 'fine';
    const giu = g.giu && !g.inAria && !morto;
    const corsa = st.fase === 'corsa' && !g.inAria;
    const fasePasso = Math.floor(st.passo / 9) % 2;
    ctx.save();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = C.fondo;

    if (giu) {
      // abbassato: corpo in avanti, casco basso
      ctx.fillStyle = C.superficie2; rr(GX - 3, piedi - 21, 9, 13, 3); ctx.fill(); ctx.strokeStyle = C.bordo; ctx.stroke();
      ctx.fillStyle = C.testo; ctx.strokeStyle = C.fondo;
      rr(GX + 3, piedi - 19, 22, 12, 5); ctx.fill(); ctx.stroke();
      const l = corsa ? fasePasso : 0;
      rr(GX + 5 + l * 4, piedi - 8, 6, 8, 2); ctx.fill(); ctx.stroke();
      rr(GX + 14 - l * 4, piedi - 8, 6, 8, 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(GX + 26, piedi - 15, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.accento; rr(GX + 26, piedi - 19, 8, 7, 3); ctx.fill();
    } else {
      // zaino
      ctx.fillStyle = C.superficie2; rr(GX, piedi - 34, 8, 16, 3); ctx.fill(); ctx.strokeStyle = C.bordo; ctx.stroke();
      ctx.strokeStyle = C.fondo; ctx.fillStyle = C.testo;
      // gambe: si alternano nella corsa, raccolte nel salto
      if (g.inAria) {
        rr(GX + 7, piedi - 12, 7, 9, 2); ctx.fill(); ctx.stroke();
        rr(GX + 14, piedi - 13, 7, 9, 2); ctx.fill(); ctx.stroke();
      } else {
        const a = corsa ? (fasePasso ? 3 : 0) : 0, b = corsa ? (fasePasso ? 0 : 3) : 0;
        rr(GX + 7, piedi - 12, 7, 12 - a, 2); ctx.fill(); ctx.stroke();
        rr(GX + 15, piedi - 12, 7, 12 - b, 2); ctx.fill(); ctx.stroke();
      }
      // tuta
      rr(GX + 5, piedi - 31, 19, 21, 6); ctx.fill(); ctx.stroke();
      // toppa con π sul petto
      ctx.fillStyle = C.accento;
      ctx.font = 'bold 8px "Space Mono", ui-monospace, monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('π', GX + 15, piedi - 21);
      // braccio
      ctx.fillStyle = C.testo;
      const braccio = corsa ? (fasePasso ? -2 : 2) : (g.inAria ? -5 : 0);
      rr(GX + 17, piedi - 28 + braccio, 6, 11, 3); ctx.fill(); ctx.stroke();
      // casco e visiera
      ctx.beginPath(); ctx.arc(GX + 15, piedi - 37, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = morto ? C.fuoco : C.accento;
      rr(GX + 14, piedi - 42, 10, 8, 4); ctx.fill();
      if (morto) {
        ctx.strokeStyle = C.fondo; ctx.lineWidth = 1.2;
        for (const cx of [GX + 17, GX + 21]) {
          ctx.beginPath(); ctx.moveTo(cx - 1.5, piedi - 39.5); ctx.lineTo(cx + 1.5, piedi - 36.5);
          ctx.moveTo(cx + 1.5, piedi - 39.5); ctx.lineTo(cx - 1.5, piedi - 36.5); ctx.stroke();
        }
      } else {
        ctx.fillStyle = C.testo; ctx.globalAlpha = 0.85;
        rr(GX + 20, piedi - 41, 2.5, 2.5, 1); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  /* ---------- suono (Web Audio, spento di partenza) ---------- */
  let ac = null;
  function bip(freq, dur, tipo = 'square') {
    if (!st.suono) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime, o = ac.createOscillator(), gn = ac.createGain();
      o.type = tipo; o.frequency.value = freq;
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* audio non disponibile */ }
  }
  btnSuono.addEventListener('click', () => {
    st.suono = !st.suono;
    btnSuono.setAttribute('aria-pressed', String(st.suono));
    btnSuono.querySelector('span').textContent = st.suono ? 'Suono acceso' : 'Suono spento';
    if (st.suono) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); bip(660, 0.06); }
  });

  /* ---------- comandi ---------- */
  const SU = new Set([' ', 'ArrowUp', 'w', 'W']);
  const GIU = new Set(['ArrowDown', 's', 'S']);
  function suUnComando(e) {
    const t = e.target;
    return t && t !== pista && t.closest && t.closest('a, button, input, select, textarea, summary');
  }
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const inGioco = st.fase === 'corsa' || document.activeElement === pista;
    if (SU.has(e.key)) {
      if (suUnComando(e) && !inGioco) return; // Spazio su un link o un pulsante fa il suo lavoro
      e.preventDefault();
      if (!e.repeat) salta();
    } else if (GIU.has(e.key)) {
      if (!inGioco) return;
      e.preventDefault();
      abbassati(true);
    } else if (e.key === 'Escape' && st.fase === 'corsa') {
      pausa();
    }
  });
  document.addEventListener('keyup', (e) => {
    if (SU.has(e.key)) rilasciaSalto();
    else if (GIU.has(e.key)) abbassati(false);
  });

  // tocco o clic sulla pista: salta (tenendo premuto salta più in alto)
  pista.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    e.preventDefault();
    salta();
  });
  window.addEventListener('pointerup', rilasciaSalto);
  window.addEventListener('pointercancel', rilasciaSalto);

  // tasti sullo schermo (tablet e LIM)
  btnSalta.addEventListener('pointerdown', (e) => { e.preventDefault(); salta(); });
  btnSalta.addEventListener('click', (e) => { if (e.detail === 0) { salta(); setTimeout(rilasciaSalto, 120); } });
  btnGiu.addEventListener('pointerdown', (e) => { e.preventDefault(); if (st.fase !== 'corsa') return; abbassati(true); btnGiu.setPointerCapture(e.pointerId); });
  btnGiu.addEventListener('pointerup', () => abbassati(false));
  btnGiu.addEventListener('pointercancel', () => abbassati(false));
  btnRiprova.addEventListener('click', () => { parti(); pista.focus({ preventScroll: true }); });

  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
  window.addEventListener('blur', pausa);
  window.addEventListener('resize', misura);

  /* ---------- avvio ---------- */
  if (tocco) elTesto.textContent = 'Evita le formule. Tocca la pista per partire.';
  leggiColori();
  misura();
  aggiornaPunti();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(disegna);

  // gancio per i test automatici
  if (/[?&]test\b/.test(location.search)) {
    window.__gioco404 = { st, salta, rilasciaSalto, abbassati, parti, fine, aggiungiOstacolo, scatolaGiocatore, LIV1, LIV2, LIV3, VOLO };
  }
})();
