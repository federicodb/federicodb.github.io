#!/usr/bin/env node
// Genera brain/stato.md (solo locale, ignorato da Git) con la fotografia viva del catalogo Orfini Math Lab.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

function listFiles(rel, predicate) {
  const dir = path.join(ROOT, rel);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(predicate).sort();
}

async function main() {
  const attivita = readJson('data/attivita.json');
  const vocabolario = readJson('data/vocabolario.json');

  const catalogoUrl = pathToFileURL(path.join(ROOT, 'allenamento/activities/catalogo.js')).href;
  const { areas } = await import(catalogoUrl);

  const apps = attivita.filter(a => a.sezione === 'attivita');
  const journal = attivita.filter(a => a.sezione === 'journal');
  const verifiche = attivita.filter(a => a.sezione === 'verifiche');
  const schedeMd = listFiles('content/schede', f => f.endsWith('.md'));
  const spiegazioni = listFiles('content/apps', f => f.endsWith('_spiegazione.html'));

  const schedeSet = new Set(schedeMd.map(f => f.replace(/\.md$/, '')));
  const spiegazioniSet = new Set(spiegazioni.map(f => f.replace(/_spiegazione\.html$/, '')));

  // Controlla metadati nelle app HTML
  const senzaScheda = [];
  const senzaAllenamento = [];
  const conSpiegazione = [];

  for (const app of apps) {
    const url = app.url || '';
    if (!url.startsWith('content/apps/') || !url.endsWith('.html')) continue;
    const base = path.basename(url, '.html');
    if (base.endsWith('_spiegazione')) continue;

    if (!schedeSet.has(base)) {
      senzaScheda.push({ titolo: app.titolo, url });
    }
    if (spiegazioniSet.has(base)) {
      conSpiegazione.push({ titolo: app.titolo, url, spieg: `content/apps/${base}_spiegazione.html` });
    }

    const fullPath = path.join(ROOT, url);
    if (fs.existsSync(fullPath)) {
      const html = fs.readFileSync(fullPath, 'utf8');
      if (!/<meta\s+name=["']allenamento["']/i.test(html)) {
        senzaAllenamento.push({ titolo: app.titolo, url });
      }
    }
  }

  const totaleLezioniQuest = areas.reduce((sum, ar) => sum + ar.activities.length, 0);
  const oggi = new Date().toISOString().slice(0, 10);

  const ultimeAttivita = [...apps]
    .filter(a => a.data)
    .sort((a, b) => String(b.data).localeCompare(String(a.data)))
    .slice(0, 8);

  const ultimeJournal = [...journal]
    .filter(a => a.data)
    .sort((a, b) => String(b.data).localeCompare(String(a.data)))
    .slice(0, 6);

  const lines = [
    '# Stato del progetto — Orfini Math Lab',
    '',
    `> File generato automaticamente da \`npm run brain:stato\` il **${oggi}**. Solo locale (ignorato da Git).`,
    '',
    '## 1. Cruscotto numerico',
    '',
    '| Voce | Conteggio |',
    '|---|---:|',
    `| Attività / App in catalogo | ${apps.length} |`,
    `| Aree Orfini Math Quest | ${areas.length} |`,
    `| Lezioni totali in Quest | ${totaleLezioniQuest} |`,
    `| Schede A4 stampabili (\`content/schede/\`) | ${schedeMd.length} |`,
    `| Percorsi \`/spiegami\` (\`*_spiegazione.html\`) | ${spiegazioni.length} |`,
    `| Note del Journal | ${journal.length} |`,
    `| Verifiche in archivio | ${verifiche.length} |`,
    `| Parole nel vocabolario | ${vocabolario.length} |`,
    '',
    '## 2. Ultime attività aggiunte o aggiornate',
    '',
    ...ultimeAttivita.map(a => `- **${a.data}** — ${a.titolo} (\`${a.url}\`)`),
    '',
    '## 3. Ultime note del Journal',
    '',
    ...ultimeJournal.map(a => `- **${a.data}** — ${a.titolo} (\`${a.url}\`)`),
    '',
    '## 4. Aree di Orfini Math Quest',
    '',
    '| Area | Lezioni | ID attività |',
    '|---|---:|---|',
    ...areas.map(ar => `| ${ar.title} (\`${ar.id}\`) | ${ar.activities.length} | ${ar.activities.map(x => `\`${x.id}\``).join(', ')} |`),
    '',
    '## 5. App dotate di percorso `/spiegami`',
    '',
    ...(conSpiegazione.length
      ? conSpiegazione.map(x => `- ${x.titolo} → \`${x.spieg}\``)
      : ['- Nessuna trovata.']),
    '',
    '## 6. Opportunità di completamento (gap reali)',
    '',
    `- **App HTML senza scheda A4** (${senzaScheda.length}): ${
      senzaScheda.length
        ? senzaScheda.slice(0, 12).map(x => `\`${path.basename(x.url)}\``).join(', ') + (senzaScheda.length > 12 ? ` … (+${senzaScheda.length - 12})` : '')
        : 'nessuna!'
    }`,
    `- **App HTML senza \`<meta name="allenamento">\`** (${senzaAllenamento.length}): ${
      senzaAllenamento.length
        ? senzaAllenamento.slice(0, 12).map(x => `\`${path.basename(x.url)}\``).join(', ') + (senzaAllenamento.length > 12 ? ` … (+${senzaAllenamento.length - 12})` : '')
        : 'nessuna!'
    }`,
    '',
  ];

  const outDir = path.join(ROOT, 'brain');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'stato.md');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log(`✓ Aggiornato ${path.relative(ROOT, outPath)} (${apps.length} app, ${totaleLezioniQuest} lezioni Quest, ${journal.length} note Journal).`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
