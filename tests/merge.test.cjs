/* Autoteste da junção de progresso (cloud.js). Uso: node tests/merge.test.cjs */
const assert = require('node:assert/strict');
const {mergeProgress, mergeState} = require('../cloud.js');

const cloud = {completed: ['a', 'b'], current: 'b', project: {p1: 'SELECT 1'}, exams: [{d: '2026-01-02', c: 10, t: 20}],
  stats: {attempts: {a: 3, b: 1}, first: {a: false, b: true}, days: {'2026-01-02': 2}, sawSol: {a: true}}};
const local = {completed: ['a', 'c'], current: 'c', project: {p1: 'SELECT 2', p2: 'X'}, exams: [{d: '2026-01-03', c: 15, t: 20}],
  stats: {attempts: {a: 1, c: 2}, first: {a: true, c: true}, days: {'2026-01-02': 1, '2026-01-03': 4}, sawSol: {}}};

const m = mergeState(local, cloud);                       // local mais novo
assert.deepEqual(m.completed, ['a', 'c', 'b']);           // união
assert.equal(m.current, 'c');                             // texto do lado mais novo
assert.deepEqual(m.project, {p1: 'SELECT 2', p2: 'X'});
assert.deepEqual(m.exams.map(e => e.d), ['2026-01-03', '2026-01-02']);
assert.deepEqual(m.stats.attempts, {a: 3, b: 1, c: 2});   // maior valor
assert.deepEqual(m.stats.days, {'2026-01-02': 2, '2026-01-03': 4});
assert.deepEqual(m.stats.first, {a: true, b: true, c: true});
assert.deepEqual(m.stats.sawSol, {a: true});
assert.equal(mergeState(cloud, local).current, 'b');      // nuvem mais nova
assert.deepEqual(mergeProgress({x: 'novo'}, {x: 'velho', y: 'só antigo'}), {x: 'novo', y: 'só antigo'});  // rascunhos
assert.deepEqual(mergeProgress(undefined, {a: 1}), {a: 1});
assert.equal(mergeState({exams: Array.from({length: 8}, (_, i) => ({d: '2026-02-0' + i}))}, {exams: Array.from({length: 8}, (_, i) => ({d: '2026-03-0' + i}))}).exams.length, 10);
console.log('merge ok');
