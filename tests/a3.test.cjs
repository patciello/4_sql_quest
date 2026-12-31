/* Uso: node tests/a3.test.cjs — os 30 exercícios novos: completos, gabarito aceito e erros comuns recusados. */
const assert = require('node:assert/strict');
const carrega = require('./oculto.cjs');

carrega().then(({itens, resultado, aceita}) => {
  const novos = itens.filter(i => i.id.startsWith('a3')), por = id => itens.find(i => i.id === id);
  assert.equal(novos.length, 30);
  for (const i of novos) {
    for (const campo of ['title', 'theory', 'challenge', 'solution', 'how']) assert.ok(i[campo], `${i.id}: falta ${campo}`);
    assert.ok(i.hints?.length, i.id + ': falta dica');
    assert.ok(aceita(i, i.solution), 'gabarito recusado: ' + i.id);
    if (i.kind === 'query') assert.ok(resultado(i, i.solution).rows.length, 'sem linhas: ' + i.id);
  }
  const troca = (id, de, para) => { const s = por(id).solution; assert.ok(s.includes(de), `${id}: ${de}`); return [id, s.replace(de, para)]; };
  const erradas = [
    troca('a3j02', 'i.quantidade * i.preco_unitario', 'i.quantidade * pr.preco + 1'),
    troca('a3j03', "AND pe.status = 'entregue' LEFT JOIN itens i ON i.pedido_id = pe.id", "LEFT JOIN itens i ON i.pedido_id = pe.id WHERE pe.status = 'entregue'"),
    ['a3j04', "SELECT substr(pe.data, 1, 7) AS mes, SUM(pe.frete) AS total_frete FROM pedidos pe JOIN itens i ON i.pedido_id = pe.id WHERE pe.status = 'entregue' GROUP BY mes ORDER BY mes"],
    troca('a3j10', 'COUNT(DISTINCT pe.id)', 'COUNT(*)'),
    troca('a3f01', 'COUNT(pe.id)', 'COUNT(*)'),
    ['a3f01', 'SELECT v.nome AS vendedor, COUNT(pe.id) AS pedidos FROM vendedores v LEFT JOIN pedidos pe ON v.id = pe.vendedor_id GROUP BY v.id, v.nome'],
    troca('a3f03', 's.v IS NOT b.v', 's.v <> b.v'),
    troca('a3t01', 'COMMIT;', ''),
    ['a3t02', 'UPDATE produtos SET preco = ROUND(preco * 1.05, 2) WHERE categoria_id = 3'],
    troca('a3t03', 'ROLLBACK TO limpeza;', 'ROLLBACK;'),
    troca('a3t04', '> 1000', '>= 1000'),
    troca('a3t05', 'quantidade + excluded.quantidade', 'excluded.quantidade'),
    ['a3i01', 'CREATE INDEX x ON vendas (data, loja_id)'],
    ['a3i01', 'CREATE INDEX x ON vendas (loja_id)'],
    ['a3i02', 'CREATE INDEX x ON clientes (email)'],
    ['a3i03', 'CREATE INDEX x ON vendas (cliente_id)'],
    ['a3i04', 'CREATE INDEX x ON vendas (status)'],
    ['a3i05', "SELECT COUNT(*) AS vendas, ROUND(SUM(valor), 2) AS total FROM vendas WHERE strftime('%Y-%m', data) = '2025-03'"]
  ];
  assert.deepEqual(erradas.filter(([id, sql]) => aceita(por(id), sql)), [], 'erradas aceitas');
  erradas.push(['a3i05', "SELECT 1271 AS vendas, 1.0 AS total FROM vendas WHERE data = '2025-03-01' LIMIT 1"]);
  const certas = [
    ['a3r03', "SELECT i.pedido_id, GROUP_CONCAT(p.nome, ', ') AS produtos FROM produtos p JOIN itens i ON i.produto_id = p.id JOIN pedidos x ON x.id = i.pedido_id WHERE x.status = 'pendente' GROUP BY i.pedido_id"],
    ['a3i01', 'CREATE INDEX outro_nome ON vendas (loja_id, data, valor)'],
    ['a3t05', 'INSERT INTO estoque SELECT produto_id, quantidade FROM entrada WHERE 1 ON CONFLICT(produto_id) DO UPDATE SET quantidade = estoque.quantidade + excluded.quantidade']
  ];
  assert.deepEqual(certas.filter(([id, sql]) => !aceita(por(id), sql)), [], 'certas recusadas');
  console.log('a3 ok:', novos.length, 'exercícios,', erradas.length, 'erros comuns recusados');
});
