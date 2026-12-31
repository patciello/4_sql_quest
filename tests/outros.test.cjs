const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const carrega = require('./oculto.cjs');

test('outros bancos: 15+ exercícios existentes, quatro dialetos cada', async () => {
  const {itens} = await carrega(), c = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'outros.js'), 'utf8') + ';var O = OUTROS;', c);
  const ids = Object.keys(c.O);
  assert.ok(ids.length >= 15);
  for (const id of ids) {
    assert.ok(itens.some(i => i.id === id), id);
    assert.deepEqual(Object.values(c.O[id].sql).map(s => !!s), [true, true, true, true], id);
  }
});
