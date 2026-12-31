/* Uso: node tests/mutantes.test.cjs — altera cada gabarito (>, LEFT JOIN, UNION, DISTINCT...) e exige que a versão
   alterada seja recusada, salvo as equivalentes listadas com o motivo. Também recusa as erradas do plano. */
const assert = require('node:assert/strict');
const carrega = require('./oculto.cjs');

const TROCAS = [
  ['> → >=', /(?<![<>=-])>(?![=>])/g, '>='], ['>= → >', />=/g, '>'],
  ['< → <=', /<(?![=>])/g, '<='], ['<= → <', /<=/g, '<'],
  ['LEFT JOIN → JOIN', /\bLEFT JOIN\b/gi, 'JOIN'],
  ['UNION → UNION ALL', /\bUNION\b(?! ALL)/gi, 'UNION ALL'], ['UNION ALL → UNION', /\bUNION ALL\b/gi, 'UNION'],
  ['sem DISTINCT', /\bDISTINCT\s+/gi, ''],
  ['COUNT(x) → COUNT(*)', /COUNT\((?!DISTINCT)[a-z_]+\.[a-z_]+\)/gi, 'COUNT(*)']
];
/* "id:troca" (ou "id:troca#n" para a n-ésima ocorrência) → por que a versão alterada está igualmente certa */
const linhas = 'as linhas geradas já são todas diferentes';
const rotulos = 'cada parte tem um rótulo próprio: não há linha repetida';
const EQUIVALENTES = {
  'cte05:UNION ALL → UNION': linhas, 'cte06:UNION ALL → UNION': linhas, 'dim05:UNION ALL → UNION': linhas,
  'dim07:UNION ALL → UNION': rotulos, 'dim10:UNION ALL → UNION': rotulos,
  'xd13:UNION ALL → UNION': 'tipo separa clientes de produtos, e nomes não se repetem dentro de cada um'
};

carrega().then(({itens, aceita}) => {
  let total = 0; const vivas = [], usadas = new Set();
  for (const item of itens) for (const [nome, re, por] of TROCAS) {
    [...item.solution.matchAll(re)].forEach((m, n) => {
      const sql = item.solution.slice(0, m.index) + por + item.solution.slice(m.index + m[0].length);
      total++;
      if (!aceita(item, sql)) return;
      const k = [`${item.id}:${nome}#${n + 1}`, `${item.id}:${nome}`].find(k => EQUIVALENTES[k]);
      if (k) usadas.add(k); else vivas.push(`${item.id}:${nome}#${n + 1}  ${sql.replace(/\s+/g, ' ')}`);
    });
  }
  console.log('versões alteradas:', total, '· equivalentes:', usadas.size, '· sobreviventes:', vivas.length);
  assert.deepEqual(vivas, [], 'versões alteradas aceitas');
  assert.deepEqual(Object.keys(EQUIVALENTES).filter(k => !usadas.has(k)), [], 'equivalentes que não se aplicam mais');
});
