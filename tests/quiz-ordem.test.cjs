/* Uso: node tests/quiz-ordem.test.cjs — a ordem na tela varia, o valor de cada opção continua o índice original */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const corta = (de, ate) => app.slice(app.indexOf(de), app.indexOf(ate, app.indexOf(de)));
const els = {}, el = id => els[id] || (els[id] = {innerHTML: ''});
const c = vm.createContext({$: el, document: {querySelectorAll: () => []}, cur: {q: '?', options: ['a', 'b', 'c', 'd'], answer: 1}});
vm.runInContext(corta('const shuffle', 'function startExam') + corta('function renderQuiz', '/* ───────── Simulado'), c);
const posicoes = new Set();
for (let k = 0; k < 200; k++) {
  vm.runInContext('renderQuiz()', c);
  const ops = [...els.quiz.innerHTML.matchAll(/value="(\d)"><span>(\w)</g)];
  assert.equal(ops.length, 4);
  ops.forEach(([, v, txt]) => assert.equal('abcd'[v], txt));
  posicoes.add(ops.findIndex(o => o[1] === '1'));
}
assert.equal(posicoes.size, 4);
console.log('quiz-ordem ok');
