/* Uso: node tests/amostra.test.cjs (precisa do sql.js em node_modules)
   Em todos os exercícios: a janela mostra, inteiras, as tabelas que o exercício usa, com os dados que corrigem. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const raiz = path.join(__dirname, '..');
const le = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const app = le('app.js');
const corta = (de, ate) => app.slice(app.indexOf(de), app.indexOf(ate, app.indexOf(de)));
const limpo = s => String(s || '').replace(/<[^>]+>/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

require(raiz + '/node_modules/sql.js')().then(SQL => {
  const els = {};
  const c = vm.createContext({console, document: {addEventListener() {}}, SQLJS: SQL, state: {project: {}},
    $: id => els[id] || (els[id] = {innerHTML: ''}), ic: () => '', performance});
  for (const f of ['content.js', 'content_sb.js', 'content_extra.js', 'content_a3.js', 'roadmap.js', 'lab.js']) vm.runInContext(le(f), c);
  vm.runInContext(corta('const esc', '\nconst ITEMS') + "const PROJECT = TRACKS.find(t => t.id === 'proj'); TRACKS.forEach(t => t.items.forEach(i => i.track = t));" +
    corta('function newDb', 'const FORBID') + corta('function tableHtml', 'function go(') +
    'var TR = TRACKS, PR = PROJECT, construir = buildDb, mostrar = renderSchema, LAB = LAB_EX, fazerLab = labBuild;', c);
  for (const s of c.PR.items) if (s.kind === 'script') c.state.project[s.id] = s.solution;  // projeto: aluno com as etapas feitas

  const valores = db => q => db.exec(q)[0]?.values || [];
  const todos = c.TR.flatMap(t => t.items);
  const exercicios = todos.filter(i => i.kind === 'query' || i.kind === 'script');
  let tabelas = 0;
  for (const item of exercicios) {
    c.mostrar(item);
    const tela = els.sample.innerHTML, db = c.construir(item, 'user'), q = valores(db);
    const texto = [item.challenge, item.solution, item.check].join(' ');
    const usadas = q("SELECT name FROM sqlite_master WHERE type IN ('table','view')").flat()
      .filter(n => new RegExp('(?<!\\w)' + n + '(?!\\w)', 'i').test(texto) || (item.tables || item.track.tables || []).includes(n));
    for (const t of usadas) {
      const linhas = q(`SELECT * FROM ${t}`), n = linhas.length;
      if (item.dataset === 'grande') { assert.ok(tela.includes(`${t} · parte: 100 de ${n} linhas`), `${item.id}: rótulo de ${t}`); continue; }
      const bloco = tela.split('<p class="hint">').find(b => b.startsWith(t + ' · '));
      assert.ok(bloco, `${item.id}: falta a tabela ${t}`);
      assert.ok(bloco.startsWith(`${t} · ${n === 0 ? 'vazia' : n === 1 ? '1 linha' : `todas as ${n} linhas`}`), `${item.id}: rótulo de ${t}`);
      const vistas = [...bloco.matchAll(/<tr>(.*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(x => x[1])).filter(l => l.length);
      assert.deepEqual(vistas, linhas.map(l => l.map(v => v === null ? 'NULL' : String(v).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch])))), `${item.id}: dados de ${t}`);
      tabelas++;
    }
    db.close();
  }
  /* quantidades ditas no enunciado ("os 14 funcionários", "a tabela filmes tem 11 linhas") batem com os dados */
  let ditas = 0;
  for (const item of todos.filter(i => i.challenge || i.q)) {
    const t = limpo(item.kind === 'quiz' ? item.q : item.challenge);
    const achados = [...t.matchAll(/\b(?:os|as) (\d+) (\w+)/g)].map(m => [m[2], +m[1]])
      .concat([...t.matchAll(/\b(\w+) tem (\d+)\b/g)].map(m => [m[1], +m[2]]));
    if (!achados.length) continue;
    let db;
    if (item.kind === 'quiz') { db = new SQL.Database(); db.exec(vm.runInContext('SEEDS.cinema', c)); }  // os quizzes da trilha falam do cinema
    else db = c.construir(item, 'user');
    for (const [nome, n] of achados) {
      const q = valores(db);
      const tab = q("SELECT name FROM sqlite_master WHERE type = 'table'").flat().find(x => x.startsWith(nome.toLowerCase().replace(/s$/, '')));
      if (!tab) continue;
      assert.equal(q(`SELECT COUNT(*) FROM ${tab}`)[0][0], n, `${item.id}: enunciado fala em ${n} ${nome}`);
      ditas++;
    }
    db.close();
  }
  /* Lab visual: tabela mostrada em parte diz que é parte */
  let partes = 0;
  for (const lab of Object.values(c.LAB))
    for (const st of c.fazerLab(lab).steps) for (const tab of st.tabs) if (/ \(parte: \d+ de \d+ linhas\)$/.test(tab.l)) partes++;
  console.log(`amostra ok: ${exercicios.length} exercícios, ${tabelas} tabelas inteiras, ${ditas} quantidades do enunciado, ${partes} recortes do lab avisados`);
  assert.equal(exercicios.length, 221);
  assert.ok(partes >= 8);
});
