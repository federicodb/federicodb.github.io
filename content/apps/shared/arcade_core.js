/* Nucleo comune della serie Arcade Challenge (modulo ES, senza dipendenze).
   Lo usa Scomposizioni II; le Arcade nate prima hanno ancora il loro codice in linea e non cambiano.
   - archivio(prefisso): localStorage con prefisso, mai un errore se la memoria è piena o spenta;
   - profilo(archivio): nome, avatar, XP, monete, giorni di fila (stessi campi delle altre Arcade);
   - codice(sale, …): codice di verifica di 6 caratteri, stessa ricetta delle altre Arcade (cyrb53 → base 36);
   - suoni(profilo), avviso(testo), coriandoli(), oggi(). */

export function oggi(scarto = 0) {
  const d = new Date();
  d.setDate(d.getDate() + scarto);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function cyrb(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/** Codice di verifica: sale|NOME|modo|livello|punteggio|data → ultimi 6 caratteri in base 36 */
export const codice = (sale, nome, modo, livello, punti, data) =>
  cyrb(`${sale}|${String(nome).toUpperCase().trim()}|${modo}|${livello}|${punti}|${data}`).toString(36).toUpperCase().slice(-6).padStart(6, '0');

export function archivio(prefisso) {
  return {
    get(k, d) { try { const v = localStorage.getItem(prefisso + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(prefisso + k, JSON.stringify(v)); } catch { /* memoria piena o disattivata */ } },
  };
}

export const AVATAR = ['🚀', '👾', '🛸', '🤖', '⚙️', '⚡', '🎨', '👗', '🦷', '🩺', '🦊', '🐼'];
export const sogliaLivello = (n) => 50 * n * (n - 1);
export function livelloDa(xp) { let n = 1; while (xp >= sogliaLivello(n + 1)) n++; return n; }

export function profilo(arch, extra = {}) {
  const P = Object.assign({
    name: 'CADETTO', avatar: '🚀', xp: 0, coins: 60, streak: { count: 0, last: '' }, muted: false, a11y: false,
  }, extra, arch.get('profile', {}));
  P.salva = () => { const { salva, ...dati } = P; arch.set('profile', dati); };
  /** giorni di fila: si aggiorna a fine partita */
  P.giocatoOggi = () => {
    const t = oggi();
    if (P.streak.last === t) return;
    P.streak = { count: P.streak.last === oggi(-1) ? P.streak.count + 1 : 1, last: t };
  };
  P.giorniDiFila = () => ((P.streak.last === oggi() || P.streak.last === oggi(-1)) ? P.streak.count : 0);
  return P;
}

/** Nome del giocatore: maiuscole, al più 12 caratteri, solo lettere, cifre e pochi segni */
export const pulisciNome = (s) => String(s).toUpperCase().replace(/[^A-Z0-9ÀÈÉÌÒÙ _.-]/g, '').trim().slice(0, 12) || 'CADETTO';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function suoni(P) {
  let ac = null;
  const A = () => {
    if (P.muted) return null;
    try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { return null; }
    return ac;
  };
  function tono(f, d, tipo = 'square', vol = 0.05, quando = 0, scivola = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + quando, o = a.createOscillator(), g = a.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (scivola) o.frequency.exponentialRampToValueAtTime(Math.max(40, f * scivola), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.03);
  }
  return {
    tap: () => tono(720, 0.04, 'square', 0.03),
    ok: () => [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.14, 'square', 0.05, i * 0.07)),
    bad: () => { tono(220, 0.32, 'sawtooth', 0.05, 0, 0.45); tono(110, 0.3, 'square', 0.03, 0.05); },
    miss: () => tono(170, 0.14, 'square', 0.045, 0, 0.6),
    coin: () => { tono(988, 0.07, 'square', 0.045); tono(1319, 0.16, 'square', 0.045, 0.07); },
    colpo: () => { tono(1100, 0.18, 'square', 0.035, 0, 0.25); tono(90, 0.3, 'sine', 0.1, 0.05, 0.5); },
    star: (i) => tono(784 + i * 196, 0.22, 'triangle', 0.09),
    combo: (n) => [0, 1, 2].forEach((i) => tono(660 * 1.26 ** i * (1 + Math.min(n, 8) * 0.05), 0.1, 'square', 0.045, i * 0.06)),
    fanfara: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tono(f, 0.18, 'square', 0.05, i * 0.11)),
  };
}

export const movimentoRidotto = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let tAvviso;
export function avviso(testo, el = document.getElementById('toast')) {
  if (!el) return;
  el.textContent = testo; el.classList.add('show');
  clearTimeout(tAvviso); tAvviso = setTimeout(() => el.classList.remove('show'), 2600);
}

export function coriandoli() {
  if (movimentoRidotto()) return;
  const box = document.createElement('div'); box.className = 'confetti';
  const colori = ['#ffd23f', '#3ddc84', '#4cc9f0', '#f15bb5', '#ff8c42', '#9b5de5'];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.background = colori[i % colori.length];
    s.style.animationDelay = Math.random() * 0.6 + 's';
    s.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
    box.appendChild(s);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
}

/** Classifica: voci { n, a, m, l, s, d } come nelle altre Arcade, le prime 60 per punteggio */
export function registraClassifica(arch, voce) {
  const lb = arch.get('lb', []);
  lb.push(voce);
  lb.sort((x, y) => y.s - x.s);
  arch.set('lb', lb.slice(0, 60));
  return lb.indexOf(voce);
}
