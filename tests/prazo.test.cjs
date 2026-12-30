/* Uso: node tests/prazo.test.cjs — prazo estourado derruba o Worker; sem Worker, segue como antes */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../prazo.js'), 'utf8');
const pagina = Worker => { const c = vm.createContext({window: {}, location: {protocol: 'http:', href: 'http://x/'}, URL, setTimeout, clearTimeout, Worker}); vm.runInContext(src, c); return c; };
let mortos = 0;
const falso = responde => function () { this.postMessage = m => { if (m.base || responde) setTimeout(() => this.onmessage(), 1); }; this.terminate = () => mortos++; };
(async () => {
  assert.equal(await pagina(falso(true)).terminaNoPrazo({sql: 'x'}, 50), true);
  assert.equal(mortos, 0);
  assert.equal(await pagina(falso(false)).terminaNoPrazo({sql: 'x'}, 50), false);
  assert.equal(mortos, 1);
  assert.equal(await pagina(function () { throw new Error('file://'); }).terminaNoPrazo({sql: 'x'}, 50), true);
  console.log('prazo ok');
  process.exit(0);
})();
