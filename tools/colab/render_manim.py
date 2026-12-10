"""Render Manim su una VM Colab (CPU: Manim con Cairo non usa la GPU).

Uso:
  bash tools/colab/invia.sh --upload scena.py render_manim.py Scena -qh
  bash tools/colab/invia.sh --upload scena.py render_manim.py Intro Atto2 Finale -qh
  bash tools/colab/invia.sh --upload scena.py --upload Inter.ttf render_manim.py Scena -qm
Argomenti: [Scena ...] [opzioni manim...]
  - una o piu' classi di scena del file caricato: si rendono in parallelo, una per core;
  - le opzioni (che iniziano con "-") passano a manim cosi' come sono (-ql, -qm, -qh, -qk...).
File caricati: il primo .py e' la scena; .ttf/.otf diventano font di sistema (per Text()).
Uscita: un .mp4 per scena (senza i pezzi parziali) e un provino.png a riquadri per scena,
da guardare prima di scaricare o pubblicare il video (come nella skill di animazione).

Perche' la CPU: il renderer Cairo e ffmpeg lavorano sul processore; una T4 pagata qui
resterebbe ferma. Il guadagno vero e' il parallelismo fra scene.
"""

import sys

sys.path.insert(0, "/content")
from comune import RADICE, USCITA, apt, args, fine_lavoro, input_files, pip, segnale  # noqa: E402

import os  # noqa: E402
import re  # noqa: E402
import shutil  # noqa: E402
import subprocess  # noqa: E402
from concurrent.futures import ThreadPoolExecutor  # noqa: E402


def prepara(file_scena: str, font: list) -> None:
    sorgente = open(file_scena, encoding="utf-8").read()
    serve_tex = re.search(r"\b(MathTex|Tex|SingleStringMathTex|Matrix|DecimalMatrix|IntegerMatrix)\s*\(", sorgente)
    pacchetti = ["libcairo2-dev", "libpango1.0-dev", "pkg-config", "ffmpeg"]
    if serve_tex:   # TeX pesa qualche centinaio di MB: solo se la scena lo usa
        pacchetti += ["texlive-latex-base", "texlive-latex-extra", "texlive-fonts-recommended", "dvisvgm", "cm-super"]
    with segnale("apt"):
        apt(pacchetti)
    with segnale("pip manim"):
        pip({"manim": "manim"})
    if font:
        cartella = os.path.expanduser("~/.fonts")
        os.makedirs(cartella, exist_ok=True)
        for f in font:
            shutil.copy2(f, cartella)
        subprocess.run(["fc-cache", "-f"], check=False)
        print(f"[ricetta] font installati: {', '.join(os.path.basename(f) for f in font)}", flush=True)


def rendi(file_scena: str, scena: str, opzioni: list) -> str:
    media = os.path.join(RADICE, f"media_{scena}")   # una cartella per scena: niente cache condivise fra processi
    comando = ["manim", "--media_dir", media, "--disable_caching", *opzioni, file_scena, scena]
    print(f"[ricetta] {' '.join(comando)}", flush=True)
    r = subprocess.run(comando, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout[-3000:], r.stderr[-3000:], sep="\n", flush=True)
        raise RuntimeError(f"manim su {scena}: codice {r.returncode}")
    video = [os.path.join(rad, f) for rad, _, fs in os.walk(media) for f in fs
             if f.endswith(".mp4") and "partial_movie_files" not in rad]
    if not video:
        raise RuntimeError(f"{scena}: nessun mp4 prodotto")
    sorgente = max(video, key=os.path.getmtime)
    qualita = os.path.basename(os.path.dirname(sorgente))   # 480p15, 1080p60, ...
    dest = os.path.join(USCITA, f"{scena}_{qualita}.mp4")
    shutil.copy2(sorgente, dest)
    # provino: 12 fotogrammi distribuiti su tutta la durata, 4 per riga
    durata = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dest],
                            capture_output=True, text=True).stdout.strip()
    passo = max(float(durata or 12) / 12, 0.05)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", dest, "-vf",
                    f"fps=1/{passo:.3f},scale=480:-1,tile=4x3", "-frames:v", "1",
                    os.path.join(USCITA, f"{scena}_provino.png")], check=False)
    print(f"[ricetta] {scena}: {os.path.getsize(dest):,} byte", flush=True)
    return dest


def main() -> None:
    a = args()
    scene = [x for x in a if not x.startswith("-")]
    opzioni = [x for x in a if x.startswith("-")]
    if not scene:
        sys.exit("uso: render_manim.py Scena [Scena ...] [opzioni manim...]")
    caricati = input_files()
    py = [f for f in caricati if f.endswith(".py")]
    if not py:
        sys.exit("nessuna scena caricata: usa --upload scena.py prima della ricetta")
    font = [f for f in caricati if f.lower().endswith((".ttf", ".otf"))]

    prepara(py[0], font)
    os.makedirs(USCITA, exist_ok=True)
    processi = max(1, min(len(scene), int(os.environ.get("ORFINI_PROCESSI") or os.cpu_count() or 1)))
    print(f"[ricetta] {len(scene)} scene su {processi} processi", flush=True)
    with segnale("render"), ThreadPoolExecutor(processi) as pool:
        fatti = list(pool.map(lambda s: rendi(py[0], s, opzioni), scene))
    fine_lavoro(f"{len(fatti)} render Manim")


if __name__ == "__main__":
    main()
