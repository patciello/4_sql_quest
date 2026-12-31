/* Uso: node tests/enunciado.test.cjs (precisa do sql.js em node_modules)
   O enunciado cita as colunas pedidas, na ordem, e diz a ordenação quando o corretor a cobra. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const raiz = path.join(__dirname, '..');

require(raiz + '/node_modules/sql.js')().then(SQL => {
  const c = vm.createContext({console, document: {addEventListener() {}}});
  for (const f of ['content.js', 'content_sb.js', 'content_extra.js', 'content_a3.js', 'roadmap.js']) vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), c);
  const T = vm.runInContext('TRACKS', c), S = vm.runInContext('SEEDS', c), proj = T.find(t => t.id === 'proj');
  let n = 0;
  for (const item of T.flatMap(t => t.items).filter(i => i.kind === 'query')) {
    const db = new SQL.Database();
    if (item.project) { for (const p of proj.items) { if (p === item) break; if (p.kind === 'script') db.exec(p.solution); } }
    else db.exec(S[item.dataset]);
    const texto = item.challenge.replace(/&\w+;/g, ' ').toLowerCase();
    let de = 0;
    for (const col of db.prepare(item.solution).getColumnNames()) {
      de = texto.indexOf(col.toLowerCase(), de);
      assert.ok(de >= 0, `${item.id}: falta a coluna ${col} (nesta ordem)`);
      de += col.length;
    }
    if (item.ordered) assert.match(texto, /orden|ordem|do (maior|mais)|da maior|mais recente|por (nome|título|ano)|pule o primeiro/, `${item.id}: falta dizer a ordem`);
    db.close(); n++;
  }
  console.log(`ok: ${n} enunciados`);
});
