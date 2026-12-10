"""Mesh TPMS ad altissima risoluzione, pronta da stampare (STL binario in mm).

Uso:
  bash tools/colab/invia.sh mesh_risoluzione.py gyroid ris=600 celle=3 lato=60 spessore=1.2
  npm run colab:mesh -- gyroid ris=600
Argomenti (tutti facoltativi, nell'ordine che si vuole):
  - superficie: gyroid (predefinita) | diamond | schwarz_p | neovius;
  - ris=N       punti di campionamento per lato (64..1500, predefinito 300);
  - celle=N     celle del reticolo per lato del cubo (predefinito 3);
  - lato=MM     lato del cubo stampato in mm (predefinito 60);
  - tipo=foglio (parete sottile attorno alla superficie, predefinito) | rete (meta' pieno);
  - spessore=MM spessore della parete del foglio (predefinito 1.2: tre passate da 0,4).

Perche' sulla CPU: il campionamento del campo e' la parte veloce; il lavoro vero e'
il marching cubes, che qui gira a strati in parallelo su tutti i core della VM, senza
tenere in memoria la griglia intera (1200^3 in float32 sarebbero 7 GB). La GPU non serve.
Per ris oltre 800 conviene --high-mem.

Il solido e' chiuso: fuori dal cubo il campo vale "vuoto", cosi' le facce del cubo
diventano tappi. La parete e' in mm veri: il campo e' diviso per il suo gradiente,
cioe' approssima la distanza dalla superficie.
"""

import sys

sys.path.insert(0, "/content")
from comune import USCITA, args, fine_lavoro, pip, segnale  # noqa: E402

import math  # noqa: E402
import os  # noqa: E402
import time  # noqa: E402

SUPERFICI = ("gyroid", "diamond", "schwarz_p", "neovius")


def campo_e_gradiente(nome, X, Y, Z, np):
    """Valore della superficie implicita (0 = superficie) e modulo del gradiente, in coordinate
    di cella (periodo 2*pi)."""
    sx, cx, sy, cy, sz, cz = np.sin(X), np.cos(X), np.sin(Y), np.cos(Y), np.sin(Z), np.cos(Z)
    if nome == "gyroid":
        f = sx * cy + sy * cz + sz * cx
        gx, gy, gz = cx * cy - sz * sx, cy * cz - sx * sy, cz * cx - sy * sz
    elif nome == "diamond":
        f = sx * sy * sz + sx * cy * cz + cx * sy * cz + cx * cy * sz
        gx = cx * sy * sz + cx * cy * cz - sx * sy * cz - sx * cy * sz
        gy = sx * cy * sz - sx * sy * cz + cx * cy * cz - cx * sy * sz
        gz = sx * sy * cz - sx * cy * sz - cx * sy * sz + cx * cy * cz
    elif nome == "schwarz_p":
        f = cx + cy + cz
        gx, gy, gz = -sx, -sy, -sz
    else:  # neovius
        f = 3 * (cx + cy + cz) + 4 * cx * cy * cz
        gx, gy, gz = -3 * sx - 4 * sx * cy * cz, -3 * sy - 4 * cx * sy * cz, -3 * sz - 4 * cx * cy * sz
    return f, np.sqrt(gx * gx + gy * gy + gz * gz)


def strato(lavoro):
    """Marching cubes di uno strato di indici x [a, b] (estremi compresi: gli strati vicini
    condividono un piano, cosi' la superficie non ha cuciture)."""
    import numpy as np
    from skimage import measure
    a, b, P = lavoro
    ris, h, k, nome, tipo, spessore = P["ris"], P["h"], P["k"], P["nome"], P["tipo"], P["spessore"]
    # indici -1 e ris sono i piani di "vuoto" che chiudono il cubo
    ix = np.arange(a, b + 1)
    iy = np.arange(-1, ris + 1)
    X, Y, Z = np.meshgrid((ix * h * k).astype(np.float32), (iy * h * k).astype(np.float32),
                          (iy * h * k).astype(np.float32), indexing="ij")
    f, grad = campo_e_gradiente(nome, X, Y, Z, np)
    del X, Y, Z
    d = f / (np.maximum(grad, 0.05) * k)          # distanza approssimata in mm (k = 2*pi / cella)
    # negativo = pieno; lo scarto minimo evita zeri esatti sui punti della griglia (spigoli degeneri)
    g = np.abs(d) - spessore / 2 if tipo == "foglio" else d + np.float32(1e-4 * h)
    del f, grad, d
    # intersezione con il cubo [0, lato]^3: fuori il campo e' positivo (vuoto); i piani -1 e ris
    # valgono +h, cosi' i tappi cadono a un millesimo di passo dalle facce, senza spostare vertici
    L = (ris - 1) * h
    bx = np.maximum(-ix * h, ix * h - L).astype(np.float32)[:, None, None]
    by = np.maximum(-iy * h, iy * h - L).astype(np.float32)
    scatola = np.maximum(np.maximum(bx, by[None, :, None]), by[None, None, :]) - np.float32(1e-3 * h)
    np.maximum(g, scatola, out=g)
    del scatola
    if g.min() >= 0 or g.max() <= 0:
        return np.zeros((0, 3), np.float64), np.zeros((0, 3), np.int64)
    # in indici di griglia: sui piani condivisi fra strati le coordinate sono intere ed esatte,
    # cosi' i vertici dei due strati coincidono bit per bit e la mesh si salda
    v, fc, _, _ = measure.marching_cubes(g, level=0.0, gradient_direction="descent")
    v = v.astype(np.float64)
    v[:, 0] += a
    v[:, 1:] -= 1
    return v, fc.astype(np.int64)


def salda(V, F, piani, np):
    """Unisce i vertici dei piani condivisi fra strati: in indici di griglia sono uguali bit per bit."""
    sul_piano = np.isin(V[:, 0], np.asarray(piani, dtype=np.float64))
    idx = np.nonzero(sul_piano)[0]
    if len(idx) == 0:
        return V, F
    _, primo, inv = np.unique(V[idx], axis=0, return_index=True, return_inverse=True)
    mappa = np.arange(len(V))
    mappa[idx] = idx[primo[inv.ravel()]]
    tenuti = np.unique(mappa)
    nuovo = np.empty(len(V), np.int64)
    nuovo[tenuti] = np.arange(len(tenuti))
    return V[tenuti], nuovo[mappa[F]]


def spigoli_non_doppi(F, n, np):
    """Una mesh chiusa ha ogni spigolo in esattamente due facce."""
    e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), axis=1)
    chiavi = e[:, 0] * np.int64(n) + e[:, 1]
    _, conta = np.unique(chiavi, return_counts=True)
    return int((conta != 2).sum())


def volume_mm3(V, F, np):
    """Teorema della divergenza: somma dei tetraedri origine-faccia (positivo se le normali escono)."""
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    return float(np.einsum("ij,ij->i", a, np.cross(b, c)).sum() / 6)


def scrivi_stl(percorso, tri, np):
    """STL binario scritto da numpy (normali calcolate, 50 byte per triangolo)."""
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-20)
    rec = np.zeros(len(tri), dtype=[("n", "<f4", 3), ("v", "<f4", (3, 3)), ("attr", "<u2")])
    rec["n"], rec["v"] = n, tri
    with open(percorso, "wb") as fh:
        fh.write(b"Orfini Math Lab TPMS".ljust(80, b" "))
        fh.write(np.uint32(len(tri)).tobytes())
        rec.tofile(fh)


def leggi_argomenti():
    P = {"nome": "gyroid", "ris": 300, "celle": 3, "lato": 60.0, "tipo": "foglio", "spessore": 1.2}
    for x in args():
        if "=" in x:
            chiave, valore = x.split("=", 1)
            if chiave not in P:
                sys.exit(f"argomento sconosciuto: {chiave}")
            P[chiave] = type(P[chiave])(float(valore)) if isinstance(P[chiave], (int, float)) else valore
        else:
            P["nome"] = x
    if P["nome"] not in SUPERFICI:
        sys.exit(f"superficie sconosciuta: {P['nome']} (disponibili: {', '.join(SUPERFICI)})")
    if not 64 <= P["ris"] <= 1500:
        sys.exit("ris fuori fascia: 64..1500")
    if P["tipo"] not in ("foglio", "rete"):
        sys.exit("tipo: foglio oppure rete")
    P["h"] = P["lato"] / (P["ris"] - 1)                # passo della griglia in mm
    P["k"] = 2 * math.pi * P["celle"] / P["lato"]      # mm -> coordinate di cella
    if P["tipo"] == "foglio" and P["spessore"] < 2 * P["h"]:
        print(f"[ricetta] attenzione: parete {P['spessore']} mm con passo {P['h']:.3f} mm: "
              "meno di due punti per parete, aumentare ris", flush=True)
    return P


def main() -> None:
    P = leggi_argomenti()
    pip({"scikit-image": "skimage"})
    import numpy as np
    from multiprocessing import Pool

    ris = P["ris"]
    spessore_strato = max(4, min(64, int(2e7 / (ris + 2) ** 2)))   # ~80 MB per strato in float32
    bordi = list(range(-1, ris, spessore_strato)) + [ris]
    lavori = [(bordi[i], bordi[i + 1], P) for i in range(len(bordi) - 1)]
    processi = int(os.environ.get("ORFINI_PROCESSI") or min(os.cpu_count() or 2, 8))
    print(f"[ricetta] {P['nome']} ({P['tipo']}), {P['celle']} celle, cubo {P['lato']} mm, "
          f"parete {P['spessore']} mm, griglia {ris}^3 = {ris ** 3:,} punti, "
          f"passo {P['h']:.3f} mm, {len(lavori)} strati su {processi} processi", flush=True)

    t0 = time.time()
    vertici, facce, base = [], [], 0
    with segnale("marching cubes"), Pool(processi) as pool:
        for i, (v, fc) in enumerate(pool.imap(strato, lavori), 1):
            vertici.append(v)
            facce.append(fc + base)
            base += len(v)
            if i % max(1, len(lavori) // 10) == 0 or i == len(lavori):
                print(f"[ricetta] strato {i}/{len(lavori)} ({time.time() - t0:.0f} s)", flush=True)
    V = np.concatenate(vertici)       # in indici di griglia (float64)
    F = np.concatenate(facce)
    del vertici, facce
    V, F = salda(V, F, bordi[1:-1], np)
    print(f"[ricetta] {len(F):,} triangoli in {time.time() - t0:.0f} s", flush=True)

    os.makedirs(USCITA, exist_ok=True)
    nome_file = f"{P['nome']}_{P['tipo']}_{P['celle']}celle_{P['lato']:g}mm_ris{ris}.stl"
    with segnale("controllo"):
        aperti = spigoli_non_doppi(F, len(V), np)
        Vmm = V * P["h"]
        volume = volume_mm3(Vmm, F, np)
    print(f"[ricetta] chiusa: {'si' if aperti == 0 else f'NO ({aperti:,} spigoli non condivisi da due facce)'}, "
          f"volume {volume / 1000:.1f} cm^3 ({100 * volume / P['lato'] ** 3:.0f}% del cubo), "
          f"massa in PLA {volume * 1.24 / 1000:.0f} g", flush=True)
    with segnale("scrittura STL"):
        scrivi_stl(os.path.join(USCITA, nome_file), Vmm.astype(np.float32)[F], np)
    fine_lavoro(f"mesh {nome_file}")


if __name__ == "__main__":
    main()
