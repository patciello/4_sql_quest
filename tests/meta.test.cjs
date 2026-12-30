/* Uso: node tests/meta.test.cjs */
const assert = require('node:assert/strict');
const {meta, feitos, sequencia} = require('../meta.js');
const {mergeState} = require('../cloud.js');
const agora = new Date(2026, 0, 3, 23, 30).getTime();
const s = {days: {'2026-01-01': 3}, hit: {'2026-01-02': {a: true, b: true, c: true}, '2026-01-03': {a: true}}};
assert.equal(meta(s), 3);
assert.equal(feitos(s, '2026-01-03'), 1);
assert.equal(sequencia(s, agora), 2);                       // hoje incompleto não zera
assert.equal(sequencia({...s, goal: {1: 1}}, agora), 3);
assert.equal(meta(mergeState({stats: {goal: {9: 1}}}, {stats: {goal: {5: 10}}}).stats), 1);  // vale a escolha mais recente
assert.equal(sequencia({}, agora), 0);
console.log('meta ok');
