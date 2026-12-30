/* Uso: node tests/comentario.test.cjs — comentários e textos não confundem as checagens do sandbox */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const corta = (de, ate) => app.slice(app.indexOf(de), app.indexOf(ate, app.indexOf(de)));
const c = vm.createContext({});
vm.runInContext(corta('const FORBID', '/* ───────── Validador') + corta('const withSemi', 'function buildFiles') + 'var g = guardQuery, s = guardScript, w = withSemi;', c);
for (const ok of ['-- filtra\nSELECT 1', 'SELECT 1; -- fim', 'SELECT 1 /* a; b */', "SELECT 'a;b--c'", "SELECT 1 -- d'água; x", "SELECT 'pragma'", '/* x */ WITH a AS (SELECT 1) SELECT * FROM a;;'])
  assert.equal(c.g(ok), null, ok);
for (const ruim of ['-- só comentário', 'SELECT 1; DROP TABLE t', "SELECT 'a--b'; DROP TABLE t", 'DELETE FROM t -- SELECT', 'SELECT 1; -- x\nSELECT 2'])
  assert.notEqual(c.g(ruim), null, ruim);
assert.notEqual(c.s('-- nada'), null);
assert.notEqual(c.s('PRAGMA x'), null);
assert.equal(c.s('CREATE TABLE t (a) -- sem pragma aqui'), null);
assert.equal(c.w('SELECT 1'), 'SELECT 1;');
assert.equal(c.w('SELECT 1;'), 'SELECT 1;');
assert.equal(c.w('SELECT 1 -- fim'), 'SELECT 1 -- fim\n;');
assert.equal(c.w('SELECT 1; -- fim;'), 'SELECT 1; -- fim;');
assert.equal(c.w("SELECT 'a--b';"), "SELECT 'a--b';");
console.log('comentario ok');
