/* Uso: node tests/diagnostico.test.cjs */
const assert = require('node:assert/strict');
const {nivel, PERGUNTAS} = require('../diagnostico.js');
const certas = PERGUNTAS.map(p => p[3]);
assert.equal(nivel([]), 1);
assert.equal(nivel(certas), 4);
assert.equal(nivel(certas.map((c, i) => i === 2 ? null : c)), 2);
assert.ok(PERGUNTAS.every(p => p[2][p[3]] !== undefined));
console.log('diagnostico ok');
