#!/usr/bin/env bash
# invia.sh — ciclo completo Colab per Orfini Math Lab: new → upload → exec → download → stop.
# Uso:
#   bash tools/colab/invia.sh [--gpu CPU|T4|L4|G4|H100|A100] [--high-mem] [--si-paga]
#                             [--inattivita SEC] [--max-min MIN] [--locale]
#                             [--upload LOCALE[:REMOTO]]... RICETTA [ARG...]
# RICETTA è il nome di un file in tools/colab/ (es. render_manim.py).
# I restanti ARG vengono passati alla ricetta come lista JSON in ORFINI_ARGS.
# I file caricati con --upload finiscono in /content/ (la VM non crea directory
# annidate) e i loro percorsi remoti in ORFINI_INPUT (separati da spazio).
# L'archivio dei risultati torna in colab_uscita/<sessione>.zip, già estratto in
# colab_uscita/<sessione>/ (cartella ignorata da Git): i risultati entrano nel sito
# solo dopo i consueti test.
#
# Costi (regole in docs/COLAB_GPU.md):
# - senza --gpu si lavora su CPU; la T4 va chiesta con --gpu T4;
# - L4, G4, H100 e A100 partono solo con --si-paga: vuol dire che il docente ha dato il permesso;
# - --inattivita (predefinito 1800 s) ferma exec se la ricetta tace troppo a lungo;
#   --max-min (predefinito 120) è il tetto della durata del lavoro: poi la VM si ferma comunque.
# --locale esegue la ricetta sul portatile, in una cartella temporanea, senza Colab:
#   per provare argomenti piccoli prima di pagare una VM.
set -euo pipefail

GPU="CPU"
HIGH_MEM=""
SI_PAGA=""
INATTIVITA="1800"
MAX_MIN="120"
LOCALE=""
UPLOADS=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --gpu)        GPU="$2"; shift 2 ;;
    --high-mem)   HIGH_MEM="--high-mem"; shift ;;
    --si-paga)    SI_PAGA=1; shift ;;
    --inattivita) INATTIVITA="$2"; shift 2 ;;
    --max-min)    MAX_MIN="$2"; shift 2 ;;
    --locale)     LOCALE=1; shift ;;
    --upload)     UPLOADS+=("$2"); shift 2 ;;
    --)           shift; break ;;
    *)            break ;;
  esac
done
[[ $# -ge 1 ]] || { echo "uso: invia.sh [--gpu ...] [--upload L:R]... RICETTA [ARG...]" >&2; exit 1; }
RICETTA="$1"; shift
# le opzioni di invia.sh valgono anche dopo la ricetta (npm run colab:manim -- --upload scena.py Scena)
RESTO=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --gpu)        GPU="$2"; shift 2 ;;
    --high-mem)   HIGH_MEM="--high-mem"; shift ;;
    --si-paga)    SI_PAGA=1; shift ;;
    --inattivita) INATTIVITA="$2"; shift 2 ;;
    --max-min)    MAX_MIN="$2"; shift 2 ;;
    --locale)     LOCALE=1; shift ;;
    --upload)     UPLOADS+=("$2"); shift 2 ;;
    *)            RESTO+=("$1"); shift ;;
  esac
done
set -- "${RESTO[@]:-}"
[[ "${1:-}" == "" && $# -eq 1 ]] && set --
ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
SCRIPT="$ROOT/tools/colab/$RICETTA"
[[ -f "$SCRIPT" ]] || { echo "invia.sh: ricetta non trovata: $SCRIPT" >&2; exit 1; }

case "$GPU" in
  CPU|T4) ;;
  L4|G4|H100|A100)
    [[ -n "$SI_PAGA" ]] || { echo "invia.sh: $GPU costa: serve il permesso del docente, poi --si-paga" >&2; exit 1; } ;;
  *) echo "invia.sh: --gpu sconosciuta: $GPU (CPU|T4|L4|G4|H100|A100)" >&2; exit 1 ;;
esac

# mai .env, chiavi o esiti della Quest sulla VM
for UP in "${UPLOADS[@]:-}"; do
  [[ -z "$UP" ]] && continue
  LOC="${UP%%:*}"
  [[ -f "$LOC" ]] || { echo "invia.sh: file da caricare non trovato: $LOC" >&2; exit 1; }
  case "$(realpath "$LOC")" in
    *.env|*/.env*|*/content/journal/esiti/*|*.pem|*.key|*id_rsa*|*credentials*)
      echo "invia.sh: $LOC non si carica su Colab (chiavi o dati degli studenti)" >&2; exit 1 ;;
  esac
done

ARGS_JSON="$(python3 -c 'import json,sys; print(json.dumps(sys.argv[1:]))' "$@")"
NOME="orfini-$(basename "$RICETTA" .py)-$(date +%Y%m%d-%H%M%S)"
USCITA="$ROOT/colab_uscita/$NOME"
mkdir -p "$ROOT/colab_uscita"

if [[ -n "$LOCALE" ]]; then
  TMP="$(mktemp -d)"
  trap 'rm -rf "$TMP"' EXIT
  INPUT=()
  for UP in "${UPLOADS[@]:-}"; do
    [[ -z "$UP" ]] && continue
    LOC="${UP%%:*}"; cp "$LOC" "$TMP/"; INPUT+=("$TMP/$(basename "$LOC")")
  done
  echo "[invia] prova locale di $RICETTA in $TMP"
  ORFINI_PROCESSI="${ORFINI_PROCESSI:-4}" ORFINI_RADICE="$TMP" ORFINI_SESSIONE="$NOME" ORFINI_INPUT="${INPUT[*]:-}" ORFINI_ARGS="$ARGS_JSON" \
    PYTHONPATH="$ROOT/tools/colab${PYTHONPATH:+:$PYTHONPATH}" \
    timeout "$((MAX_MIN * 60))" "${ORFINI_PYTHON:-python3}" "$SCRIPT"
  mkdir -p "$USCITA"; unzip -o -q "$TMP/$NOME-uscita.zip" -d "$USCITA"
  echo "[invia] risultati in colab_uscita/$NOME/"
  exit 0
fi

COLAB="${COLAB:-colab}"
command -v "$COLAB" >/dev/null 2>&1 || COLAB="$HOME/.local/bin/colab"
command -v "$COLAB" >/dev/null 2>&1 || { echo "invia.sh: CLI colab non trovata" >&2; exit 1; }

cleanup() { "$COLAB" stop -s "$NOME" >/dev/null 2>&1 || true; }
trap cleanup EXIT INT TERM

echo "[invia] sessione $NOME (gpu: $GPU, al massimo $MAX_MIN min)"
if [[ "$GPU" == "CPU" ]]; then
  "$COLAB" new -s "$NOME" $HIGH_MEM
else
  "$COLAB" new -s "$NOME" --gpu "$GPU" $HIGH_MEM
fi

INPUT_REMOTI=("/content/comune.py")
"$COLAB" upload -s "$NOME" "$ROOT/tools/colab/comune.py" "/content/comune.py"
for UP in "${UPLOADS[@]:-}"; do
  [[ -z "$UP" ]] && continue
  LOC="${UP%%:*}"
  REMOTO="${UP#*:}"
  [[ "$LOC" == "$UP" ]] && REMOTO="/content/$(basename "$LOC")"
  "$COLAB" upload -s "$NOME" "$LOC" "$REMOTO"
  INPUT_REMOTI+=("$REMOTO")
done

timeout "$((MAX_MIN * 60))" "$COLAB" exec -s "$NOME" --timeout "$INATTIVITA" \
  --env ORFINI_SESSIONE="$NOME" \
  --env ORFINI_INPUT="${INPUT_REMOTI[*]}" \
  --env ORFINI_ARGS="$ARGS_JSON" \
  -f "$SCRIPT"

"$COLAB" download -s "$NOME" "/content/$NOME-uscita.zip" "$USCITA.zip"
mkdir -p "$USCITA"; unzip -o -q "$USCITA.zip" -d "$USCITA"
"$COLAB" stop -s "$NOME"
trap - EXIT INT TERM

echo "[invia] risultati in colab_uscita/$NOME/"
