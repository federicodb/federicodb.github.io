"""Mesh ad altissima risoluzione (TPMS, superfici implicite, marching cubes) su GPU.

Uso:
  bash tools/colab/invia.sh --gpu T4 mesh_risoluzione.py gyroid 600
Argomenti: [superficie] [risoluzione] [parametro]
  - superficie: gyroid (default) | schwarz_p | neovius;
  - risoluzione: lati del cubo di campionamento (default 300; 600+ usa la GPU con CuPy);
  - parametro: cella k del reticolo TPMS (default 2.0).
Uscita: STL in /content/uscita/, pronto per la scheda 3MF degli strumenti di stampa.
"""

import sys

sys.path.insert(0, "/content")
from comune import USCITA, args, fine_lavoro, gpu_info, pip  # noqa: E402

import os  # noqa: E402

SUPERFICI = ("gyroid", "schwarz_p", "neovius")


def campo(nome, X, Y, Z, k):
    """Valore della superficie implicita: 0 = superficie."""
    if nome == "gyroid":
        import numpy as np
        return np.sin(k * X) * np.cos(k * Y) + np.sin(k * Y) * np.cos(k * Z) + np.sin(k * Z) * np.cos(k * X)
    if nome == "schwarz_p":
        import numpy as np
        return np.cos(k * X) + np.cos(k * Y) + np.cos(k * Z)
    if nome == "neovius":
        import numpy as np
        c = 3 * (np.cos(k * X) + np.cos(k * Y) + np.cos(k * Z))
        p = 4 * (np.cos(k * X) * np.cos(k * Y) * np.cos(k * Z))
        return c + p
    sys.exit(f"superficie sconosciuta: {nome} (disponibili: {', '.join(SUPERFICI)})")


def main() -> None:
    a = args()
    nome = a[0] if a else "gyroid"
    ris = int(a[1]) if len(a) > 1 else 300
    k = float(a[2]) if len(a) > 2 else 2.0
    if ris < 64 or ris > 1200:
        sys.exit("risoluzione fuori fascia: 64..1200 (600 gia' genera mesh da decine di milioni di voxel)")

    usa_cupy = ris >= 400
    if usa_cupy:
        pip(["cupy-cuda12x", "scikit-image", "trimesh"])
    else:
        pip(["scikit-image", "trimesh"])

    print(f"[ricetta] GPU: {gpu_info()}", flush=True)
    print(f"[ricetta] {nome}, griglia {ris}^3 = {ris**3:,} voxel, k={k}", flush=True)

    if usa_cupy:
        import cupy as cp
        import numpy as np
        print("[ricetta] campiono con CuPy sulla GPU", flush=True)
        con_gpu = cp.cuda.runtime.getDeviceCount() > 0
        if not con_gpu:
            sys.exit("CuPy non trova la GPU: riprovare con risoluzione < 400")
        # a blocchi per non superare la memoria della T4 (16 GB)
        xs = np.linspace(0, 2 * np.pi / k * 1, ris, dtype=np.float32)  # dominio [0, 2pi/k]
        f = cp.empty((ris, ris, ris), dtype=cp.float32)
        bloc = 64
        for i0 in range(0, ris, bloc):
            i1 = min(i0 + bloc, ris)
            gx, gy, gz = cp.meshgrid(cp.asarray(xs[i0:i1]), cp.asarray(xs), cp.asarray(xs), indexing="ij")
            kw = {"k": k}
            if nome == "gyroid":
                f[i0:i1] = cp.sin(kw["k"] * gx) * cp.cos(kw["k"] * gy) + cp.sin(kw["k"] * gy) * cp.cos(kw["k"] * gz) + cp.sin(kw["k"] * gz) * cp.cos(kw["k"] * gx)
            elif nome == "schwarz_p":
                f[i0:i1] = cp.cos(kw["k"] * gx) + cp.cos(kw["k"] * gy) + cp.cos(kw["k"] * gz)
            else:
                f[i0:i1] = 3 * (cp.cos(kw["k"] * gx) + cp.cos(kw["k"] * gy) + cp.cos(kw["k"] * gz)) + 4 * cp.cos(kw["k"] * gx) * cp.cos(kw["k"] * gy) * cp.cos(kw["k"] * gz)
            print(f"  blocco {i1}/{ris}", flush=True)
        f_np = cp.asnumpy(f)
        spaziatura = (xs[1] - xs[0],) * 3
    else:
        import numpy as np
        xs = np.linspace(0, 2 * np.pi / k, ris, dtype=np.float32)
        gx, gy, gz = np.meshgrid(xs, xs, xs, indexing="ij")
        f_np = campo(nome, gx, gy, gz, k)
        spaziatura = (xs[1] - xs[0],) * 3

    from skimage import measure
    print("[ricetta] marching cubes", flush=True)
    vertici, facce, _, _ = measure.marching_cubes(f_np, level=0.0, spacing=spaziatura)

    import trimesh
    m = trimesh.Trimesh(vertices=vertici, faces=facce)
    m.remove_unreferenced_vertices()
    m.export(os.path.join(USCITA, f"{nome}_{ris}.stl"))
    print(f"[ricetta] mesh: {len(m.vertices):,} vertici, {len(m.faces):,} facce, "
          f"watertight={m.is_watertight}", flush=True)
    fine_lavoro(f"mesh {nome} a risoluzione {ris}")


if __name__ == "__main__":
    os.makedirs(USCITA, exist_ok=True)
    main()
