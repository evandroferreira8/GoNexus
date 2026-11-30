import fs from 'node:fs/promises';

const TOTAL = 1025;
const API = 'https://pokeapi.co/api/v2/pokemon-species/';
const TRANSLATE = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=pt&dt=t&q=';
const LANG_PRIORITY = ['en', 'es', 'fr', 'de', 'it'];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const clean = value => String(value || '').replace(/[\\f\\n\\r]/g, ' ').replace(/\\s+/g, ' ').trim();

async function getJson(url, attempts = 4) {
  let last;
  for (let n = 0; n < attempts; n++) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'GO-Nexus-Pokedex-PT/1.0' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      last = error;
      await sleep(500 * (n + 1));
    }
  }
  throw last;
}

async function translate(text) {
  const response = await fetch(TRANSLATE + encodeURIComponent(text));
  if (!response.ok) throw new Error(`Tradução HTTP ${response.status}`);
  const data = await response.json();
  return Array.isArray(data?.[0]) ? data[0].map(part => part?.[0] || '').join('').trim() : '';
}

const results = {};
const counts = { original_pt_br: 0, original_pt: 0, translated: 0, missing_description: 0, translation_failed: 0 };
let nextId = 1;
const workers = Array.from({ length: 4 }, async () => {
  while (true) {
    const id = nextId++;
    if (id > TOTAL) return;
    try {
      const species = await getJson(API + id + '/');
      const entries = (species.flavor_text_entries || []).filter(entry => clean(entry.flavor_text));
      const ptBr = entries.filter(entry => entry.language?.name === 'pt-br');
      const pt = entries.filter(entry => entry.language?.name === 'pt');
      const native = ptBr.at(-1) || pt.at(-1);
      if (native) {
        const language = native.language.name;
        results[id] = {
          text: clean(native.flavor_text),
          status: language === 'pt-br' ? 'original_pt_br' : 'original_pt',
          sourceLanguage: language,
          sourceVersion: native.version?.name || null
        };
        counts[language === 'pt-br' ? 'original_pt_br' : 'original_pt']++;
      } else if (!entries.length) {
        results[id] = { text: null, status: 'missing_description', sourceLanguage: null, sourceVersion: null };
        counts.missing_description++;
      } else {
        let chosen = null;
        for (const language of LANG_PRIORITY) {
          chosen = entries.find(entry => entry.language?.name === language);
          if (chosen) break;
        }
        if (!chosen) chosen = entries[0];
        const original = clean(chosen.flavor_text);
        try {
          let translated = '';
          for (let attempt = 0; attempt < 3; attempt++) {
            try {
              translated = await translate(original);
              if (translated) break;
            } catch (error) {
              if (attempt === 2) throw error;
              await sleep(800 * (attempt + 1));
            }
          }
          if (!translated || translated.toLocaleLowerCase('pt-BR') === original.toLocaleLowerCase('pt-BR')) {
            throw new Error('A tradução retornou vazia ou permaneceu no idioma original');
          }
          results[id] = {
            text: translated,
            status: 'translated',
            sourceLanguage: chosen.language.name,
            sourceVersion: chosen.version?.name || null
          };
          counts.translated++;
        } catch (error) {
          results[id] = {
            text: null,
            status: 'translation_failed',
            sourceLanguage: chosen.language?.name || null,
            sourceVersion: chosen.version?.name || null,
            error: String(error.message || error)
          };
          counts.translation_failed++;
        }
      }
    } catch (error) {
      results[id] = { text: null, status: 'translation_failed', sourceLanguage: null, sourceVersion: null, error: String(error.message || error) };
      counts.translation_failed++;
    }
    if (id % 25 === 0) {
      console.log(`Processadas ${id}/${TOTAL}`);
      await sleep(250);
    }
  }
});

await Promise.all(workers);
await fs.mkdir('data', { recursive: true });
const ordered = Object.fromEntries(Object.entries(results).sort((a, b) => Number(a[0]) - Number(b[0])));
await fs.writeFile('data/pokedex-descriptions-pt.json', JSON.stringify(ordered, null, 2) + '\\n');
const report = {
  generatedAt: new Date().toISOString(),
  totalSpecies: TOTAL,
  counts,
  completed: Object.keys(ordered).length,
  untranslatedIds: Object.entries(ordered).filter(([, item]) => !item.text).map(([id]) => Number(id))
};
await fs.writeFile('data/pokedex-translation-report.json', JSON.stringify(report, null, 2) + '\\n');
console.log(JSON.stringify(report, null, 2));
if (report.completed !== TOTAL) process.exitCode = 1;
