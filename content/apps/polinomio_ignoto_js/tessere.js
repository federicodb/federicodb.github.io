// Il Polinomio Ignoto — banco delle tessere algebriche (fase 3).
// Lo studente prova un sospetto componendo un rettangolo: k · (p₁x + q₁)(p₂x + q₂).
// Tessere: quadrato x², striscia x, quadratino 1; le negative sono rosse; una striscia x e una −x si annullano.
// Funzioni pure (logica e SVG): l'interfaccia è in main.js, i test in tests/polinomio_ignoto.spec.js.
import * as A from './algebra.js';

export const LIMITI = { k: [1, 6], p: [0, 3], q: [-9, 9] };
export const INIZIO = () => ({ k: 1, l1: { p: 1, q: 0 }, l2: { p: 1, q: 0 } });

/** Coefficienti [unità, x, x²] del sospetto, null se le tessere non lo rappresentano (y o grado oltre 2). */
export function coefficienti(poly) {
  const t = A.termini(poly);
  if (t.some((m) => m.b > 0 || m.a > 2)) return null;
  const c = [0, 0, 0];
  for (const m of t) c[m.a] += m.c;
  return c;
}

/** Perché le tessere non bastano per questo sospetto (testo con formule $…$), null se bastano. */
export function fuoriBanco(c) {
  if (A.conY(c.p)) return `N.${c.numero} parla due lettere, $x$ e $y$: le tessere del banco hanno solo $x$. Per lui usa le domande.`;
  if (A.grado(c.p) > 2) return `N.${c.numero} è di grado ${A.grado(c.p)}: il rettangolo ha due lati, quindi arriva solo fino a $x^2$. Per lui usa le domande.`;
  return null;
}

/** Area del rettangolo: [unità, x, x²]. */
export function area({ k, l1, l2 }) {
  return [k * l1.q * l2.q, k * (l1.p * l2.q + l1.q * l2.p), k * l1.p * l2.p];
}

export function latoTex({ p, q }) {
  const xs = p === 0 ? '' : p === 1 ? 'x' : `${p}x`;
  if (!xs) return String(q);
  if (!q) return xs;
  return `${xs} ${q < 0 ? '-' : '+'} ${Math.abs(q)}`;
}

/** Il prodotto scritto come scomposizione: 2(x - 3)(x + 3), x(2x + 5)… */
export function prodottoTex({ k, l1, l2 }) {
  const f = (l) => (l.p && l.q ? `(${latoTex(l)})` : latoTex(l));
  const lati = [l1, l2].filter((l) => !(l.p === 0 && l.q === 1));   // il lato 1 non si scrive
  const num = k * lati.filter((l) => !l.p).reduce((a, l) => a * l.q, 1);
  const lettere = lati.filter((l) => l.p);
  if (!lettere.length) return String(num);
  const testa = num === 1 ? '' : num === -1 ? '-' : String(num);
  // i monomi (x, 2x) davanti alle parentesi: x(2x + 5), non (2x + 5)x
  const corpo = lettere.map(f).sort((a, b) => Number(a.startsWith('(')) - Number(b.startsWith('(')));
  return testa + (testa && /^\d/.test(corpo[0]) ? '\\cdot ' : '') + corpo.join('');
}

/** Confronto riga per riga tra rettangolo e sospetto, con le tessere che si annullano. */
export function confronta(coeff, conf) {
  const a = area(conf);
  const { k, l1, l2 } = conf;
  const t1 = l1.p * l2.q, t2 = l1.q * l2.p;
  const pos = k * (Math.max(t1, 0) + Math.max(t2, 0)), neg = k * (Math.max(-t1, 0) + Math.max(-t2, 0));
  const nulli = (l1.p === 0 && l1.q === 0) || (l2.p === 0 && l2.q === 0);
  const righe = [
    { tex: 'x^2', rett: a[2], sosp: coeff[2] },
    { tex: 'x', rett: a[1], sosp: coeff[1] },
    { tex: '1', rett: a[0], sosp: coeff[0] },
  ].map((r) => ({ ...r, ok: r.rett === r.sosp }));
  const provato = !nulli && righe.every((r) => r.ok);
  // completa: nessun lato con un fattore numerico che si poteva portare in k, nessun lato numero diverso da 1
  const sporco = [l1, l2].find((l) => (l.p ? A.mcd(l.p, l.q) > 1 : l.q !== 1));
  return { righe, provato, completo: provato && !sporco, sporco: provato ? sporco || null : null, annullate: Math.min(pos, neg) };
}

// ---------- Disegno ----------
const X = 92, U = 19;            // lunghezze di x e di 1 (x non è un multiplo di 1: è una variabile)
export const VISTA = { w: 440, h: 300 };

function segmenti(l) {
  const s = [];
  for (let i = 0; i < l.p; i++) s.push({ tipo: 'x', len: X, neg: false });
  for (let i = 0; i < Math.abs(l.q); i++) s.push({ tipo: 'u', len: U, neg: l.q < 0 });
  return s;
}

/** SVG del rettangolo: misura del riquadro sempre uguale, le tessere rimpiccioliscono solo se non entrano. */
export function svg(conf) {
  const { w: W, h: H } = VISTA;
  const col = segmenti(conf.l1), rig = segmenti(conf.l2);
  const largo = col.reduce((a, s) => a + s.len, 0), alto = rig.reduce((a, s) => a + s.len, 0);
  const m = 34;
  const sc = Math.min(1, (W - m - 12) / Math.max(largo, 1), (H - m - 12) / Math.max(alto, 1));
  const ox = m + Math.max(0, (W - m - 12 - largo * sc) / 2), oy = m;
  let out = '';
  const nome = (a, b) => (a.tipo === 'x' && b.tipo === 'x' ? 'x2' : a.tipo === 'x' || b.tipo === 'x' ? 'x1' : 'u');
  let y = oy;
  for (const r of rig) {
    let x = ox;
    for (const c of col) {
      const neg = r.neg !== c.neg;
      const t = nome(c, r);
      out += `<rect class="t-${t}${neg ? ' neg' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(c.len * sc).toFixed(1)}" height="${(r.len * sc).toFixed(1)}"/>`;
      if (t !== 'u' && c.len * sc >= 26 && r.len * sc >= 15) {   // sulle strisce sottili niente scritta: non entrerebbe
        out += `<text x="${(x + c.len * sc / 2).toFixed(1)}" y="${(y + r.len * sc / 2).toFixed(1)}">${neg ? '−' : ''}${t === 'x2' ? 'x²' : 'x'}</text>`;
      }
      x += c.len * sc;
    }
    y += r.len * sc;
  }
  // etichette dei lati: ogni x per conto suo, le unità raccolte in un numero
  const etichette = (segs, orizz) => {
    let pos = orizz ? ox : oy, s = '';
    const xs = segs.filter((g) => g.tipo === 'x'), us = segs.filter((g) => g.tipo === 'u');
    for (let i = 0; i < xs.length; i++) {
      const c = pos + X * sc / 2;
      s += orizz ? `<text class="lato" x="${c.toFixed(1)}" y="${oy - 10}">x</text>` : `<text class="lato" x="${ox - 12}" y="${c.toFixed(1)}">x</text>`;
      pos += X * sc;
    }
    if (us.length) {
      const c = pos + us.length * U * sc / 2, v = (us[0].neg ? '−' : '+') + us.length;
      const cls = 'lato' + (us[0].neg ? ' neg' : '');
      s += orizz ? `<text class="${cls}" x="${c.toFixed(1)}" y="${oy - 10}">${v}</text>` : `<text class="${cls}" x="${ox - 14}" y="${c.toFixed(1)}">${v}</text>`;
    }
    return s;
  };
  out += etichette(col, true) + etichette(rig, false);
  if (conf.k > 1) out += `<text class="copie" x="${W - 8}" y="${H - 8}">× ${conf.k} copie</text>`;
  if (!col.length || !rig.length) out += `<text class="vuoto" x="${W / 2}" y="${H / 2}">un lato è zero: niente rettangolo</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Rettangolo delle tessere">${out}</svg>`;
}
