/* Carrega exercícios, runOn/validate do app.js e o teste oculto, para os testes em Node. */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const raiz = path.join(__dirname, '..');
const le = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const oculto = require('../variantes.js');
const app = le('app.js');
const corta = (de, ate) => app.slice(app.indexOf(de), app.indexOf(ate, app.indexOf(de)));

module.exports = () => require(raiz + '/node_modules/sql.js')().then(SQL => {
  const c = vm.createContext({document: {addEventListener() {}}, performance});
  for (const f of ['content.js', 'content_sb.js', 'content_extra.js', 'content_a3.js', 'roadmap.js']) vm.runInContext(le(f), c);
  vm.runInContext('const MAX_ROWS = 1000;' + corta('function runOn', 'const FORBID') + corta('const norm', '/* ───────── Navegação') + 'var run = runOn, val = validate, TR = TRACKS, SD = SEEDS;', c);
  const itens = c.TR.flatMap(t => t.items).filter(i => i.kind === 'query' || i.kind === 'script');
  const passos = c.TR.find(t => t.id === 'proj').items;
  /* como o buildDb(item, 'sol') do app.js */
  const banco = item => () => {
    const db = new SQL.Database(); db.exec('PRAGMA foreign_keys = ON;' + (item.project ? '' : c.SD[item.dataset || 'vazio'] || ''));
    if (item.project) for (const s of passos.slice(0, passos.indexOf(item))) if (s.kind === 'script') db.exec(s.solution);
    return db;
  };
  const roda = item => (db, q) => {
    if (item.kind === 'query') return oculto.ordenaLista(c.run(db, q), item);
    try { oculto.executa(db, q); } catch (e) { return {ok: false, error: String(e.message || e)}; }
    return c.run(db, item.check);
  };
  const resultado = (item, sql) => { const db = banco(item)(); try { return roda(item)(db, sql); } finally { db.close(); } };
  /* como execQuery/execScript: resultado (ou plano do índice) e comando exigido */
  const visivel = (item, sql) => {
    const u = resultado(item, sql), e = resultado(item, item.solution);
    if (!u.ok || oculto.falta(item, sql)) return false;
    if (item.plano && item.kind === 'script') return oculto.planoOk(u, item);
    if (!c.val(u, e, item.kind === 'script' || item.ordered).pass) return false;
    if (!item.plano) return true;
    const db = banco(item)(); try { return oculto.planoOk(c.run(db, 'EXPLAIN QUERY PLAN ' + sql), item); } finally { db.close(); }
  };
  const escondido = (item, sql) => oculto.testeOculto(banco(item), sql, item, roda(item), c.val);
  /* mustFail e mustPass, como no execScript */
  const constraints = (item, sql) => [[item.mustFail, false], [item.mustPass, true]].every(([lista, deve]) => (lista || []).every(probe => {
    const db = banco(item)(); try { oculto.executa(db, sql); db.exec(probe); return deve; } catch (e) { return !deve; } finally { db.close(); }
  }));
  return {constraints, itens, banco, roda, resultado, visivel, escondido, aceita: (item, sql) => visivel(item, sql) && constraints(item, sql) && !escondido(item, sql), ...oculto};
});
