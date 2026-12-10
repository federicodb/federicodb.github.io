# Colab e GPU T4 — guida operativa

Il portatile si scalda: i lavori pesanti vanno su Google Colab con la CLI
ufficiale (`colab`, già installata e autenticata: `colab sessions` per
verificarlo). Questa pagina è il metodo; le ricette pronte sono in
[`tools/colab/`](../tools/colab/) con il loro README.

## Il ciclo, in una riga

```bash
bash tools/colab/invia.sh --gpu T4 RICETTA [ARG...]
```

Il wrapper gestisce l'intero ciclo e **ferma sempre la sessione**, anche se
qualcosa fallisce:

1. `colab new -s orfini-<ricetta>-<data>` (o CPU con `--gpu CPU`);
2. `colab upload` di `comune.py` e dei file richiesti con `--upload`;
3. `colab exec` della ricetta (argomenti in `ORFINI_ARGS`, file in `ORFINI_INPUT`);
4. `colab download` dell'archivio dei risultati in `colab_uscita/<sessione>/`;
5. `colab stop` — con `trap EXIT` come rete di sicurezza.

Stato e consumi: `npm run colab:stato` (`colab sessions` + `colab usage`).
Tutto stoppo: `npm run colab:stop` (`colab stop --all`).

## Regole non negoziabili (riprese da `CLAUDE.md`)

- **Solo i file che servono** salgono sulla VM: mai il repository, mai `.env`
  o chiavi, mai gli esiti della Quest in `content/journal/esiti/`.
- **La GPU costa**: prima di un acceleratore a pagamento (L4, G4, H100, A100, e
  la T4 se l'account la fattura a unità) chiede il permesso al docente. La
  ricetta di fumo (`npm run colab:fumo`) gira su CPU senza consumi.
- **Stop garantito**: la sessione si rilascia sempre (il wrapper lo fa da sé;
  in manuale: `colab stop -s NOME`). Una VM accesa brucia unità di calcolo.
- **I risultati non entrano nel sito direttamente**: tornano in
  `colab_uscita/` (ignorata da Git), si controllano e passano dai consueti
  test (`npm run build`, test Playwright dell'app toccata) prima del commit.
- **Semi fissi** in ogni simulazione: un lavoro ripetuto deve dare lo stesso
  risultato, come nel resto del progetto.

## Comportamento verificato della CLI (2026-12-10)

- `colab run` **non scarica i file** prodotti dallo script: manda a terminale
  solo stdout/stderr. Ecco perché le ricette usano `upload`/`download`
  espliciti invece di `colab run`.
- `colab exec -f file.py` trasmette **un solo file**: i file extra (scene
  Manim, dati) vanno caricati con `colab upload`; `exec` accetta `--env` per
  passare argomenti e percorsi.
- `colab run --keep` lascia la VM accesa dopo lo script: da non usare se non
  serve, e comunque seguita da `colab stop -s NOME`.
- Un valore di `--gpu` non riconosciuto può far ripiegare il backend su A100 e
  fallire dopo: usare solo `T4|L4|G4|H100|A100` (o `CPU` nel wrapper).
- Se `new` risponde `400` per l'acceleratore richiesto, l'account non ha
  quota/entitlement per quel modello: riprovare con `--gpu T4`, altrimenti CPU.

## Qual acceleratore

| Lavoro | Scelta |
|---|---|
| Verifica della catena, lavori piccoli | `--gpu CPU` |
| Render Manim, mesh fino a ~400³, addestramenti piccoli | `--gpu T4` |
| Mesh molto grandi (≥400³ con CuPy), simulazioni lunghe | `--gpu T4` prima; L4/A100 solo se la T4 non basta e con permesso |
| Tutto il resto (build, test Playwright, anteprime) | resta in locale |

## Aggiungere una nuova ricetta

1. Copiare una ricetta esistente in `tools/colab/`; in testa
   `sys.path.insert(0, "/content")` e import da `comune.py`
   (argomenti, input, `pip()`, `fine_lavoro()`). I file caricati con
   `--upload` atterrano piatti in `/content/`: la VM non crea directory
   annidate.
2. Ogni output in `/content/uscita/`, `print(..., flush=True)` a ogni fase.
3. Aggiungere lo script `npm run colab:<nome>` in `package.json`.
4. Prima di fidarsi: `npm run colab:fumo` (catena) e un giro con argomenti
   piccoli (la ricetta vera), poi registrare in `docs/DECISIONI.md` se la
   scelta è architetturale.
