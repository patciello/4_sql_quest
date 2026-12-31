/* Confere TODOS os exercícios do SQL Quest fora do navegador (mesma lógica do botão "Autoteste").
   Uso:   npm install --no-save sql.js@1.8.0   (uma vez, na raiz do projeto)
          node tests/run_gabaritos.mjs
   Ou aponte para outro sql.js:  SQLJS_PATH=/caminho/para/node_modules/sql.js node tests/run_gabaritos.mjs
   Verifica: ids únicos, gabaritos executando e retornando linhas, constraints (mustFail), quizzes válidos
   e se o enunciado de cada exercício tem solução que respeita as travas do sandbox (só SELECT/WITH em queries). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(process.cwd(), 'noop.js'));
const initSqlJs = require(process.env.SQLJS_PATH || 'sql.js');
const SQL = await initSqlJs();

const ctx = vm.createContext({console, document: {addEventListener() {}}});  // lab.js só registra um atalho ao carregar
for (const f of ['content.js', 'content_sb.js', 'content_extra.js', 'content_a3.js', 'roadmap.js', 'lab.js'])
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename: f});
const get = expr => vm.runInContext(expr, ctx);
const TRACKS = get('TRACKS'), SEEDS = get('SEEDS'), PHASES = get('PHASES');
const PROJECT = TRACKS.find(t => t.id === 'proj');

const FORBID = /\b(attach|detach|pragma|vacuum|load_extension|reindex)\b/i;
const clean = s => (s || '').trim().replace(/;+\s*$/, '').trim();
const newDb = seed => { const db = new SQL.Database(); db.exec('PRAGMA foreign_keys = ON;'); if (seed) db.exec(seed); return db; };
const run = (db, sql) => { const st = db.prepare(sql), rows = []; while (st.step()) rows.push(st.get()); st.free(); return rows; };
const buildDb = item => {
  if (!item.project) return newDb(SEEDS[item.dataset || 'vazio']);
  const db = newDb(''), idx = PROJECT.items.indexOf(item);
  for (let i = 0; i < idx; i++) if (PROJECT.items[i].kind === 'script') db.exec(PROJECT.items[i].solution);
  return db;
};

const items = TRACKS.flatMap(t => t.items.map(it => { it.track = t; return it; }));
const fails = [];
const bad = (it, why) => fails.push(`${it.track.title} › ${it.id}: ${why}`);

const seen = new Set();
for (const it of items) { if (seen.has(it.id)) bad(it, 'id duplicado'); seen.add(it.id); }

for (const it of items) {
  try {
    if (it.kind === 'quiz') {
      if (!(Array.isArray(it.options) && it.options.length >= 2 && it.answer >= 0 && it.answer < it.options.length && it.explain)) bad(it, 'quiz inválido');
      continue;
    }
    if (it.kind === 'export') continue;
    if (!it.challenge) bad(it, 'sem enunciado');
    if (!Array.isArray(it.hints) || !it.hints.length) bad(it, 'sem dicas');
    const db = buildDb(it);
    if (it.kind === 'query') {
      const sql = clean(it.solution);
      if (sql.includes(';') || !/^(select|with)\b/i.test(sql) || FORBID.test(sql)) bad(it, 'gabarito viola as travas do sandbox');
      const rows = run(db, sql);
      if (!rows.length) bad(it, 'gabarito retornou 0 linhas');
      db.close();
    } else {
      db.exec(it.solution);
      const rows = run(db, it.check);
      if (!rows.length) bad(it, 'verificação retornou 0 linhas');
      db.close();
      for (const probe of it.mustFail || []) {
        const d2 = buildDb(it); d2.exec(it.solution);
        let rejected = false; try { d2.exec(probe); } catch { rejected = true; } d2.close();
        if (!rejected) bad(it, `o gabarito aceita comando que deveria falhar: ${probe}`);
      }
      /* o estado inicial NÃO pode já satisfazer o desafio (senão o exercício é trivial) */
      const d3 = buildDb(it); let initial = null; try { initial = JSON.stringify(run(d3, it.check)); } catch { /* tabela ainda não existe: ok */ } d3.close();
      const d4 = buildDb(it); d4.exec(it.solution); const after = JSON.stringify(run(d4, it.check)); d4.close();
      if (initial !== null && initial === after) bad(it, 'o banco inicial já satisfaz a verificação (exercício trivial)');
    }
  } catch (e) { bad(it, String(e.message || e)); }
}

/* lições A/B juntas na tela: os ids antigos (chaves do progresso salvo) continuam, na ordem A, B */
const sbIds = items.filter(it => /^sb[^q]/.test(it.id) && it.lesson !== undefined).map(it => it.id);
for (const n of [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 'Sub', 'Set']) {
  const i = sbIds.indexOf(`sb${n}a`);
  if (i < 0 || sbIds[i + 1] !== `sb${n}b`) fails.push(`lição ${n}: faltam os ids sb${n}a/sb${n}b em sequência`);
}
if (!sbIds.includes('sbRa') || !sbIds.includes('sb12a') || sbIds.length !== 38) fails.push(`ids da trilha mudaram (${sbIds.length})`);

/* o lab das lições mostra os mesmos dados e resultado que o SQLite */
for (const [n, les] of Object.entries(get('LAB_SB'))) {
  const db = newDb(SEEDS.cinema);
  const same = (a, b, why) => { if (JSON.stringify(a) !== JSON.stringify(b)) fails.push(`lab da lição ${n}: ${why}`); };
  same(les.steps[0].tabs[0].T.r, run(db, `SELECT ${les.steps[0].tabs[0].T.h} FROM filmes`), 'dados diferentes de filmes');
  same(les.steps.at(-1).tabs.at(-1).T.r, run(db, clean(les.sql.join('\n'))), 'resultado diferente da consulta');
  db.close();
}

/* nomes pelo que ensinam: sem "L1", "Guiado", "(A)/(B)" nem contagem entre parênteses */
for (const t of [...TRACKS, ...items]) if (/\bL\d+\b|Guiado|\([AB]\)|\(\d+\)/.test(t.title)) fails.push(`título antigo: ${t.title}`);
/* todo exercício das fases 2 a 4 (e as lições Alias e COUNT da fase 1) tem lab próprio; as tabelas montam no SQLite e o final bate com o SQL mostrado */
ctx.newDb = newDb;
const LAB_EX = get('LAB_EX'), labBuild = get('labBuild'), labItems = [2, 3, 4].flatMap(n => PHASES[n - 1].tracks.filter(t => !t.id.startsWith('a3')).flatMap(t => t.items)).concat(PHASES[0].tracks.flatMap(t => t.items).filter(i => ['Alias', 'COUNT'].includes(i.lesson)));
const flat = s => clean(s).replace(/\s+/g, ' ').toLowerCase();
for (const id of Object.keys(LAB_EX)) if (!labItems.some(i => i.id === id)) fails.push(`lab sem exercício: ${id}`);
for (const it of labItems) {
  const lab = LAB_EX[it.id];
  if (!lab) { bad(it, 'sem lab visual'); continue; }
  try {
    const [ds, sql, steps] = lab, built = labBuild(lab), last = built.steps.at(-1).tabs.at(-1);
    if (it.dataset && it.dataset !== ds) bad(it, `lab usa o banco ${ds}, o exercício usa ${it.dataset}`);
    for (const st of built.steps) if (!(st.c >= -1 && st.c < built.sql.length)) bad(it, `lab destaca linha inexistente: ${st.ti}`);
    if (it.solution && flat(sql) === flat(it.solution)) bad(it, 'lab mostra o gabarito');
    if (/^(select|with)\b/i.test(sql)) {
      const db = newDb(SEEDS[ds]), want = run(db, sql).map(r => r.map(v => v === null ? 'NULL' : v)); db.close();
      if (JSON.stringify(last.T.r) !== JSON.stringify(want)) bad(it, 'resultado do lab diferente do SQL mostrado');
    } else if (!(steps.at(-1).at(-1)[3] || '').includes(sql)) bad(it, 'última etapa do lab não roda o SQL mostrado');
  } catch (e) { bad(it, 'lab: ' + String(e.message || e)); }
}
console.log(`Labs das fases 2 a 4 + Alias/COUNT: ${labItems.filter(i => LAB_EX[i.id]).length}/${labItems.length} (${[2, 3, 4].map(n => `fase ${n}: ${PHASES[n - 1].tracks.flatMap(t => t.items).length}`).join(', ')})`);
/* gabaritos repetidos na trilha e nos treinos (informativo, para o relatório) */
const bySql = {};
for (const it of items.filter(i => i.solution)) (bySql[(it.dataset || '') + ' ' + it.solution.toLowerCase().replace(/\s+/g, ' ').trim()] ||= []).push(it.id);
console.log('gabaritos repetidos:', JSON.stringify(Object.values(bySql).filter(a => a.length > 1)));

const total = items.length, byTrack = TRACKS.map(t => `${t.id}:${t.items.length}`).join(' ');
console.log(`Itens: ${total} | trilhas: ${byTrack}`);
console.log(`Fases: ${PHASES.map(p => `${p.n}=${p.tracks ? p.tracks.flatMap(t => t.items).length : p.lanes.flatMap(l => l.tracks).flatMap(t => t.items).length}`).join(' ')}`);
if (fails.length) { console.error(`\n${fails.length} problema(s):\n- ` + fails.join('\n- ')); process.exit(1); }
console.log('Todos os gabaritos funcionam.');
