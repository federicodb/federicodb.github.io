"""Simulazione lunga su GPU T4: automa cellulare (Game of Life) su griglia grande.

Uso:
  bash tools/colab/invia.sh --gpu T4 simulazione_gpu.py 16384 2000
Argomenti: [lato griglia] [generazioni]
Uscita: PNG dell'ultima generazione + stats.json (densita', tempi, hash di stato).
Deterministica: la configurazione iniziale e' calcolata dal seme, non da clock
o entropia; sostituire `stato_iniziale` e `passo` per la simulazione vera.
"""

import sys

sys.path.insert(0, "/content")
from comune import USCITA, args, fine_lavoro, gpu_info, pip  # noqa: E402

import hashlib  # noqa: E402
import json  # noqa: E402
import os  # noqa: E402
import time  # noqa: E402


def main() -> None:
    a = args()
    lato = int(a[0]) if a else 8192
    generazioni = int(a[1]) if len(a) > 1 else 1000
    seme = 20261210

    pip({"cupy-cuda12x": "cupy"})   # su Colab c'e' gia'

    import cupy as cp

    if cp.cuda.runtime.getDeviceCount() == 0:
        sys.exit("CuPy non trova la GPU: verificare il comando di new")
    print(f"[ricetta] GPU: {gpu_info()}", flush=True)
    print(f"[ricetta] griglia {lato}x{lato}, {generazioni} generazioni, seme {seme}", flush=True)

    # stato iniziale deterministico: generatore di CuPy con seme fisso, soglia 0.30
    rng = cp.random.RandomState(seme)
    stato = (rng.random_sample((lato, lato), dtype=cp.float32) < 0.30).astype(cp.int8)

    kernel_passo = cp.RawKernel(r"""
    extern "C" __global__ void passo(const signed char* in, signed char* out,
                                     const long long lato) {
        long long i = blockIdx.x * blockDim.x + threadIdx.x;
        long long n = lato * lato;
        if (i >= n) return;
        long long r = i / lato, c = i % lato;
        long long ru = (r + lato - 1) % lato, rd = (r + 1) % lato;
        long long cl = (c + lato - 1) % lato, cr = (c + 1) % lato;
        int vicini = in[ru*lato+cl] + in[ru*lato+c] + in[ru*lato+cr]
                   + in[r*lato+cl]                + in[r*lato+cr]
                   + in[rd*lato+cl] + in[rd*lato+c] + in[rd*lato+cr];
        out[i] = (in[i] == 1) ? ((vicini == 2 || vicini == 3) ? 1 : 0)
                              : ((vicini == 3) ? 1 : 0);
    }
    """, "passo")

    blocchi = 256
    griglia = ((lato * lato + blocchi - 1) // blocchi,)
    t0 = time.time()
    buffer = cp.empty_like(stato)
    for g in range(generazioni):
        kernel_passo(griglia, (blocchi,), (stato, buffer, cp.int64(lato)))
        stato, buffer = buffer, stato
        if g % 100 == 0 or g == generazioni - 1:
            cp.cuda.Stream.null.synchronize()   # i kernel sono asincroni: senza, il tempo e' falso
            print(f"[ricetta] generazione {g}/{generazioni} "
                  f"({(time.time() - t0):.1f} s)", flush=True)

    cp.cuda.Stream.null.synchronize()
    secondi = time.time() - t0
    finale = cp.asnumpy(stato)
    os.makedirs(USCITA, exist_ok=True)
    with open(os.path.join(USCITA, "stats.json"), "w") as f:
        json.dump({"lato": lato, "generazioni": generazioni, "seme": seme,
                   "secondi": round(secondi, 2),
                   "celle_al_secondo": round(lato * lato * generazioni / secondi),
                   "densita": round(float(finale.mean()), 5),
                   "hash_stato": hashlib.sha256(finale.tobytes()).hexdigest()[:16]}, f, indent=2)

    # PNG: media a blocchi fino a circa 2048 px di lato (per la LIM basta l'anteprima)
    q = lato // 2048 if lato > 2048 else 1
    if q > 1:
        finale = finale[: lato // q * q, : lato // q * q].reshape(
            lato // q, q, lato // q, q).mean(axis=(1, 3))
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        plt.imsave(os.path.join(USCITA, f"ultima_generazione_{lato}.png"),
                   finale, cmap="binary_r")
    except Exception as e:  # matplotlib e' gia' presente su Colab, ma non e' essenziale
        print(f"[ricetta] PNG saltato ({e})", flush=True)
    fine_lavoro(f"simulazione {lato}x{lato} per {generazioni} generazioni")


if __name__ == "__main__":
    main()
