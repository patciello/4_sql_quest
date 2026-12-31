const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');

test('métricas: desligadas por padrão; ligadas, mandam só o evento, uma vez', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'metrica.js'), 'utf8');
  const roda = codigo => {
    const pedidos = [];
    const c = vm.createContext({location: {protocol: 'https:'}, Image: class { set src(u) { pedidos.push(u); } }});
    vm.runInContext(codigo + ";conta('concluiu/p01'); conta('concluiu/p01');", c);
    return pedidos;
  };
  assert.deepEqual(roda(src), []);
  const p = roda(src.replace("url: ''", "url: 'https://x.invalid/count'"));
  assert.equal(p.length, 2);
  assert.match(p[1], /^https:\/\/x\.invalid\/count\?p=concluiu%2Fp01&e=true&rnd=\w+$/);
});
