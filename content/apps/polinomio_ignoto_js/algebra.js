// Il Polinomio Ignoto: algebra dei polinomi a coefficienti interi in x e y.
// Un polinomio è una Map 'a,b' → coefficiente (a = esponente di x, b = esponente di y).
// Niente librerie: ogni carta del gioco è costruita moltiplicando i suoi fattori,
// quindi la scomposizione è vera per costruzione; il validatore la ricontrolla.

const chiave = (a, b) => a + ',' + b;
const esponenti = (k) => k.split(',').map(Number);

function aggiungi(p, c, a, b) {
  if (!c) return;
  const k = chiave(a, b);
  const v = (p.get(k) || 0) + c;
  if (v) p.set(k, v); else p.delete(k);
}

/** poly([[c, ex, ey], …]) */
export function poly(termini) {
  const p = new Map();
  for (const [c, a = 0, b = 0] of termini) aggiungi(p, c, a, b);
  return p;
}

export function somma(p, q) {
  const r = new Map(p);
  for (const [k, c] of q) { const [a, b] = esponenti(k); aggiungi(r, c, a, b); }
  return r;
}

export function prodotto(p, q) {
  const r = new Map();
  for (const [k1, c1] of p) {
    const [a1, b1] = esponenti(k1);
    for (const [k2, c2] of q) { const [a2, b2] = esponenti(k2); aggiungi(r, c1 * c2, a1 + a2, b1 + b2); }
  }
  return r;
}

export function potenza(p, n) {
  let r = poly([[1]]);
  for (let i = 0; i < n; i++) r = prodotto(r, p);
  return r;
}

export function uguali(p, q) {
  if (p.size !== q.size) return false;
  for (const [k, c] of p) if (q.get(k) !== c) return false;
  return true;
}

/** Termini in ordine: grado totale decrescente, poi esponente di x decrescente. */
export function termini(p) {
  return [...p].map(([k, c]) => { const [a, b] = esponenti(k); return { c, a, b }; })
    .sort((s, t) => (t.a + t.b) - (s.a + s.b) || t.a - s.a);
}

export const grado = (p) => Math.max(...termini(p).map((t) => t.a + t.b));
export const conY = (p) => termini(p).some((t) => t.b > 0);

export function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

/** Fattore comune totale: [coefficiente > 0, esponente minimo di x, esponente minimo di y]. */
export function contenuto(p) {
  const t = termini(p);
  return [t.reduce((g, s) => mcd(g, s.c), 0), Math.min(...t.map((s) => s.a)), Math.min(...t.map((s) => s.b))];
}

function lettere(a, b) {
  return (a ? 'x' + (a > 1 ? '^{' + a + '}' : '') : '') + (b ? 'y' + (b > 1 ? '^{' + b + '}' : '') : '');
}

/** Monomio in LaTeX; `primo` = niente segno + davanti. */
export function monomioTex(c, a, b, primo = true) {
  const segno = c < 0 ? '-' : (primo ? '' : '+');
  const v = Math.abs(c);
  const l = lettere(a, b);
  return segno + (v === 1 && l ? '' : String(v)) + l;
}

export function tex(p) {
  const t = termini(p);
  if (!t.length) return '0';
  return t.map((s, i) => monomioTex(s.c, s.a, s.b, i === 0)).join('');
}

/** Scrittura testuale (per nerdamer e per i test): 3*x^2*y-9 */
export function testo(p) {
  return termini(p).map((s, i) => {
    const v = Math.abs(s.c);
    const parti = [];
    if (v !== 1 || (!s.a && !s.b)) parti.push(String(v));
    if (s.a) parti.push('x' + (s.a > 1 ? '^' + s.a : ''));
    if (s.b) parti.push('y' + (s.b > 1 ? '^' + s.b : ''));
    return (s.c < 0 ? '-' : (i ? '+' : '')) + parti.join('*');
  }).join('');
}

// ---------- Scomposizioni ----------
// { k: [c, ex, ey], f: [{ p, e }] }: monomio raccolto per i fattori (e = esponente 1 o 2).

export function sviluppa(s) {
  let r = poly([s.k]);
  for (const { p, e } of s.f) r = prodotto(r, potenza(p, e));
  return r;
}

const avvolgi = (p) => '\\left(' + tex(p) + '\\right)';

export function scomposizioneTex(s) {
  const [c, a, b] = s.k;
  let m = '';
  if (!(c === 1 && !a && !b)) m = monomioTex(c, a, b, true);
  if (!s.f.length) return m || '1';
  return m + s.f.map(({ p, e }) => avvolgi(p) + (e > 1 ? '^{' + e + '}' : '')).join('');
}

const quadratoPerfetto = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));

/**
 * Irriducibilità su ℤ di un fattore primitivo: grado 1 sempre; grado 2 solo se in una lettera
 * (ax²+bx+c) o omogeneo (ax²+bxy+cy²), con discriminante non quadrato. null = caso non previsto.
 */
export function irriducibile(p) {
  const [g, mx, my] = contenuto(p);
  if (g !== 1 || mx || my) return false;
  const d = grado(p);
  if (d === 1) return true;
  if (d !== 2) return null;
  const v = (a, b) => p.get(chiave(a, b)) || 0;
  const k = [...p.keys()];
  const soloX = k.every((s) => ['2,0', '1,0', '0,0'].includes(s));
  const omogeneo = k.every((s) => ['2,0', '1,1', '0,2'].includes(s));
  if (soloX) return !quadratoPerfetto(v(1, 0) ** 2 - 4 * v(2, 0) * v(0, 0));
  if (omogeneo) return !quadratoPerfetto(v(1, 1) ** 2 - 4 * v(2, 0) * v(0, 2));
  return null;
}

/** Fattore normalizzato (coefficiente direttivo positivo): stesso tex = stesso fattore. */
export function fattoreTex(p) {
  return termini(p)[0].c < 0 ? tex(prodotto(p, poly([[-1]]))) : tex(p);
}
