/* Uso: node tests/revisao.test.cjs */
const assert = require('node:assert/strict');
const {anota, fila, volta, dia} = require('../revisao.js');
const {mergeState} = require('../cloud.js');
const D = n => new Date(2026, 0, n, 22).getTime();
const rev = {};
anota(rev, 'a', false, D(1));
assert.equal(volta(rev.a), dia(D(2)));
assert.equal(anota(rev, 'a', true, D(1)), false);                 // acerto antes da data não avança
anota(rev, 'a', true, D(2)); assert.equal(volta(rev.a), dia(D(5)));
const nuvem = structuredClone(rev);
anota(rev, 'a', false, D(5)); assert.equal(volta(rev.a), dia(D(6)));  // errou: recomeça
assert.equal(volta(mergeState({stats: {review: nuvem}}, {stats: {review: rev}}).stats.review.a), dia(D(6)));
for (const n of [6, 9, 16, 30]) anota(rev, 'a', true, D(n));
assert.equal(volta(rev.a), null);                                  // saiu da fila
assert.deepEqual(fila({first: {x: false, y: true}}, D(1)), {hoje: ['x'], depois: []});  // progresso antigo
assert.deepEqual(fila({}, D(1)), {hoje: [], depois: []});
console.log('revisao ok');
