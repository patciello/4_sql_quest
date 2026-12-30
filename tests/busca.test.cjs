/* Uso: node tests/busca.test.cjs */
const assert = require('node:assert/strict');
const {busca} = require('../busca.js');
const itens = [{id: 'a', titulo: 'Filtro', assunto: '<p>Funções de agregação</p>'}, {id: 'b', titulo: 'Agregação', assunto: ''}];
assert.deepEqual(busca(itens, 'agregacao').map(i => i.id), ['b', 'a']);   // sem acento; título primeiro
assert.deepEqual(busca(itens, 'FUNÇÕES filtro').map(i => i.id), ['a']);
assert.deepEqual(busca(itens, '  '), []);
assert.deepEqual(busca(itens, 'p'), []);                                  // marcação HTML não conta
console.log('busca ok');
