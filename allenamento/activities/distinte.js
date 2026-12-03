// Domande diverse nella stessa lezione.
// Le attività con banche piccole (2-3 casi) pescano spesso lo stesso caso due volte:
// distinte() rigenera una domanda finché non è diversa da quelle già uscite (al massimo 30 tentativi).

const chiave = (s) => JSON.stringify([
  s.prompt,
  s.fig || '',
  (s.options || []).map((o) => o.label).sort(),
  (s.statements || []).map((o) => o.text).sort(),
  (s.items || []).map((o) => o.label).sort(),
]);

/** distinte(rng, [gen1, gen2, …]) → una domanda per generatore, tutte diverse tra loro */
export function distinte(rng, gens) {
  const viste = new Set();
  return gens.map((gen) => {
    let s = gen(rng);
    for (let i = 0; i < 30 && viste.has(chiave(s)); i++) s = gen(rng);
    viste.add(chiave(s));
    return s;
  });
}
