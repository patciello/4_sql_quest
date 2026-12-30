/* Uso: node tests/variantes.test.cjs (precisa do sql.js em node_modules) */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const raiz = path.join(__dirname, '..');
const le = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const {testeOculto} = require('../variantes.js');
const app = le('app.js');
const corta = (de, ate) => app.slice(app.indexOf(de), app.indexOf(ate, app.indexOf(de)));
require(raiz + '/node_modules/sql.js')().then(SQL => {
  const c = vm.createContext({document: {addEventListener() {}}, performance});
  for (const f of ['content.js', 'content_sb.js', 'content_extra.js', 'roadmap.js']) vm.runInContext(le(f), c);
  vm.runInContext('const MAX_ROWS = 1000;' + corta('function runOn', 'const FORBID') + corta('const norm', '/* ───────── Navegação') + 'var run = runOn, val = validate, TR = TRACKS, SD = SEEDS;', c);
  const banco = item => () => { const db = new SQL.Database(); db.exec('PRAGMA foreign_keys = ON;' + (c.SD[item.dataset || 'vazio'] || '')); return db; };
  const itens = c.TR.flatMap(t => t.items).filter(i => i.kind === 'query' && !i.project);
  const roda = (item, sql) => testeOculto(banco(item), sql, item, c.run, c.val);
  const lit = v => v === null ? 'NULL' : typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`;
  const passam = [];
  for (const item of itens) {
    assert.equal(roda(item, item.solution), null, 'gabarito recusado: ' + item.id);
    const db = banco(item)(), r = c.run(db, item.solution); db.close();
    const digitada = r.rows.map(l => 'SELECT ' + l.map((v, i) => `${lit(v)} AS "${r.columns[i]}"`).join(', ')).join(' UNION ALL ');
    const igual = c.val(c.run(banco(item)(), digitada), r, item.ordered).pass;
    if (igual && !roda(item, digitada)) passam.push(item.id);
  }
  console.log('consultas:', itens.length, '· resposta digitada ainda passa em', passam.length, passam.join(' '));
  assert.deepEqual(passam, ['cte05', 'dim05']);  // geram os próprios dados: não há tabela para recortar
  /* consultas diferentes do gabarito e igualmente certas */
  const por = id => itens.find(i => i.id === id);
  for (const [id, sql] of [
    ['sb2a', 'SELECT titulo, ano FROM filmes WHERE ano > 2009'],
    ['sb2a', 'SELECT f.titulo, f.ano FROM filmes f WHERE NOT f.ano < 2010'],
    ['xa14', 'SELECT nome FROM funcionarios f WHERE NOT EXISTS (SELECT 1 FROM departamentos d WHERE d.id = f.departamento_id)'],
    ['xb13', 'SELECT nome FROM departamentos d WHERE NOT EXISTS (SELECT 1 FROM funcionarios f WHERE f.departamento_id = d.id)'],
    ['xb13', 'SELECT nome FROM departamentos WHERE id NOT IN (SELECT departamento_id FROM funcionarios WHERE departamento_id IS NOT NULL)'],
    ['xb15', 'SELECT f.nome AS funcionario, (SELECT g.nome FROM funcionarios g WHERE g.id = f.gerente_id) AS gerente FROM funcionarios f WHERE f.gerente_id IS NOT NULL'],
    ['xa07', 'SELECT nome, preco FROM produtos WHERE preco >= 100 AND preco <= 1000']
  ]) assert.equal(roda(por(id), sql), null, 'equivalente recusada em ' + id + ': ' + sql);
  console.log('variantes ok');
});
