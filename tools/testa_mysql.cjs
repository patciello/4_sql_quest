/* Uso: node tools/testa_mysql.cjs "<comando do cliente mysql, com um banco vazio selecionável>"
   Roda cada exemplo de MySQL do outros.js sobre os mesmos dados do exercício e compara com o gabarito no SQLite.
   Ex.: node tools/testa_mysql.cjs "mysql -uroot -psenha -h127.0.0.1 -P3307" */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const {execSync} = require('node:child_process');
const raiz = path.join(__dirname, '..'), cliente = process.argv[2];
const carrega = require('../tests/oculto.cjs');

carrega().then(({itens, banco, resultado}) => {
  const c = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(raiz, 'outros.js'), 'utf8') + ';var O = OUTROS;', c);
  const lit = v => v === null ? 'NULL' : typeof v === 'number' ? v : `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
  const mysql = sql => execSync(cliente + ' -B --default-character-set=utf8mb4', {input: sql, stdio: ['pipe', 'pipe', 'pipe']}).toString();
  /* o mesmo estado inicial, com tipos inferidos dos valores */
  const despeja = db => {
    const tabelas = db.exec("SELECT name FROM sqlite_master WHERE type = 'table'")[0]?.values.flat() || [];
    return tabelas.map(t => {
      const cols = db.exec(`PRAGMA table_info(${t})`)[0].values, linhas = db.exec(`SELECT * FROM ${t}`)[0]?.values || [];
      const tipo = ([, nome, tipo, , , pk]) => (/INT/.test(tipo) ? 'INT' : /REAL/.test(tipo) ? 'DOUBLE' : /^(data|admissao)|^data_/.test(nome) ? 'DATE' : 'VARCHAR(400)') + (pk ? ' PRIMARY KEY' : '');
      return `CREATE TABLE ${t} (${cols.map(x => `\`${x[1]}\` ${tipo(x)}`).join(', ')});\n` + linhas.map(l => `INSERT INTO ${t} VALUES (${l.map(lit).join(', ')});`).join('\n');
    }).join('\n');
  };
  const norm = v => { if (v === null || v === 'NULL') return 'NULL'; return isNaN(v) || v === '' ? String(v) : String(Math.round(v * 100) / 100); };
  let n = 0; const falhas = [];
  for (const [id, {sql}] of Object.entries(c.O)) {
    const item = itens.find(i => i.id === id); assert.ok(item, 'exercício inexistente: ' + id);
    const db = banco(item)(), dados = despeja(db); db.close();
    const prepara = `DROP DATABASE IF EXISTS teste_outros; CREATE DATABASE teste_outros; USE teste_outros;\n${dados}\n`;
    const consulta = item.kind === 'query' ? sql.MySQL : item.check.startsWith('SELECT \'col\'') ? null : item.check;
    try {
      if (item.kind === 'script' && !consulta) {  // DDL: a tabela é criada e tem as colunas e restrições pedidas
        const saida = mysql(prepara + sql.MySQL + ";\nSHOW CREATE TABLE " + sql.MySQL.match(/CREATE TABLE (\w+)/)[1] + ';');
        assert.match(saida, /AUTO_INCREMENT/); assert.match(saida, /FOREIGN KEY/); assert.match(saida, /CHECK/);
      } else {
        const saida = mysql(prepara + (item.kind === 'query' ? '' : sql.MySQL + ';\n') + consulta + ';').trim().split('\n').slice(1).map(l => l.split('\t').map(norm));
        const esp = resultado(item, item.solution);
        let a = saida, b = esp.rows.map(r => r.map(norm));
        if (item.lista) [a, b] = [a, b].map(x => x.map(r => r.map(v => v.split(', ').sort().join(', '))));
        if (!(item.kind === 'script' || item.ordered)) [a, b] = [a, b].map(x => x.map(String).sort());
        assert.equal(JSON.stringify(a), JSON.stringify(b));
      }
      n++;
    } catch (e) { falhas.push(`${id}: ${(e.stderr?.toString() || e.message).slice(0, 300)}`); }
  }
  console.log('MySQL:', n, 'de', Object.keys(c.O).length, 'exemplos conferidos');
  if (falhas.length) { console.error(falhas.join('\n')); process.exit(1); }
});
