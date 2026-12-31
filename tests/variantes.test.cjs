/* Uso: node tests/variantes.test.cjs (precisa do sql.js em node_modules) */
const assert = require('node:assert/strict');
const carrega = require('./oculto.cjs');

carrega().then(({itens, banco, roda, resultado, visivel, escondido, constraints, aceita, cenarios, SEM_TESTE}) => {
  const por = id => itens.find(i => i.id === id);

  /* gabaritos passam; e cada cenário de linhas novas/fronteira realmente roda (se quebrasse, seria pulado em silêncio) */
  const DDL = /^(create table (?!\w+ as)|alter|drop)/i;
  for (const item of itens) {
    assert.ok(aceita(item, item.solution), 'gabarito recusado: ' + item.id);
    if (SEM_TESTE.includes(item.id) || DDL.test(item.solution)) continue;
    for (const prepara of cenarios(item).slice(3)) {
      const db = banco(item)();
      try { prepara(db); } catch (e) { assert.fail(`cenário quebrado em ${item.id}: ${e.message}`); }
      assert.equal(roda(item)(db, item.solution).ok, true, 'cenário quebrado: ' + item.id);
      db.close();
    }
  }
  console.log('itens:', itens.length, '· sem teste oculto (o id automático muda com os dados):', SEM_TESTE.join(' '));

  /* resposta digitada à mão */
  const lit = v => v === null ? 'NULL' : typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`;
  const passam = [];
  for (const item of itens.filter(i => i.kind === 'query')) {
    const r = resultado(item, item.solution);
    const digitada = r.rows.map(l => 'SELECT ' + l.map((v, i) => `${lit(v)} AS "${r.columns[i]}"`).join(', ')).join(' UNION ALL ');
    if (visivel(item, digitada) && !escondido(item, digitada)) passam.push(item.id);
  }
  console.log('consultas com resposta digitada que ainda passa:', passam.join(' '));
  assert.deepEqual(passam, ['cte05', 'dim05']);  // geram os próprios dados: não há o que mudar

  /* erradas que antes eram aceitas: todas acertam o que o aluno vê e precisam cair no teste oculto */
  for (const [id, sql] of [
    ['xa02', 'SELECT nome FROM clientes WHERE id IN (2,4)'],
    ['xa03', 'SELECT nome, preco FROM produtos WHERE preco >= 500'],
    ['xa03', 'SELECT nome, preco FROM produtos WHERE preco >= 700'],
    ['xa04', "SELECT nome, preco FROM produtos WHERE categoria = 'Periféricos' AND preco <= 200"],
    ['xc03', 'UPDATE produtos SET preco = CASE id WHEN 2 THEN 88 WHEN 3 THEN 165 WHEN 7 THEN 242 ELSE preco END'],
    ['xc04', "UPDATE pedidos SET status = 'entregue' WHERE id = 5"],
    ['xc05', 'DELETE FROM itens_pedido WHERE id = 5; DELETE FROM pedidos WHERE id = 3'],
    ['d8s3', 'DELETE FROM funcionarios WHERE id = 13'],
    ['p10', "SELECT l.titulo, m.nome AS membro, e.data_emprestimo FROM emprestimos e JOIN livros l ON l.id = e.livro_id JOIN membros m ON m.id = e.membro_id WHERE e.id IN (2,4,5,7,8) ORDER BY e.data_emprestimo"],
    ['p14', 'DELETE FROM emprestimos WHERE id IN (SELECT id FROM emprestimos WHERE membro_id = 4 AND id < 100); DELETE FROM membros WHERE id = 4']
  ]) {
    assert.ok(visivel(por(id), sql), 'deveria acertar os dados visíveis: ' + id + ': ' + sql);
    assert.ok(escondido(por(id), sql), 'errada aceita em ' + id + ': ' + sql);
  }

  /* certas escritas de outro jeito */
  const certas = [
    ['a3j05', "WITH f AS (SELECT substr(data,1,7) AS mes, SUM(frete) AS total_frete FROM pedidos WHERE status='entregue' GROUP BY mes), r AS (SELECT substr(pe.data,1,7) AS mes, SUM(i.quantidade*i.preco_unitario) AS receita FROM pedidos pe JOIN itens i ON i.pedido_id=pe.id WHERE pe.status='entregue' GROUP BY mes) SELECT f.mes, f.total_frete, r.receita FROM f JOIN r ON r.mes=f.mes ORDER BY f.mes"],
    ['a3j10', "SELECT v.nome AS vendedor, COUNT(DISTINCT pe.id) AS pedidos, COUNT(DISTINCT pe.cliente_id) AS clientes, SUM(i.quantidade*i.preco_unitario) AS receita FROM vendedores v JOIN pedidos pe ON pe.vendedor_id=v.id LEFT JOIN itens i ON i.pedido_id=pe.id WHERE pe.status='entregue' GROUP BY v.id, v.nome"],
    ['a3t03', "BEGIN; UPDATE pedidos SET status='cancelado' WHERE status='pendente'; SAVEPOINT s; DELETE FROM pagamentos; ROLLBACK TO s; DELETE FROM pagamentos WHERE id NOT IN (SELECT MIN(id) FROM pagamentos GROUP BY pedido_id, valor, forma); COMMIT;"],
    ['a3t01', "BEGIN; INSERT INTO pedidos (cliente_id, vendedor_id, data, status, frete) VALUES (6,4,'2025-04-01','pendente',25); INSERT INTO itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES (last_insert_rowid(),7,1,300); INSERT INTO itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES (13,1,2,80); COMMIT;"],
    ['a3j04', "SELECT substr(data,1,7) AS mes, SUM(frete) AS total_frete FROM pedidos pe WHERE status='entregue' AND EXISTS (SELECT 1 FROM itens i WHERE i.pedido_id=pe.id) GROUP BY 1 ORDER BY 1"],
    ['a3j06', "SELECT c.cidade, ROUND(SUM(i.quantidade*i.preco_unitario)*1.0/COUNT(DISTINCT pe.id),2) AS ticket_medio FROM clientes c JOIN pedidos pe ON pe.cliente_id=c.id JOIN itens i ON i.pedido_id=pe.id WHERE pe.status='entregue' GROUP BY c.cidade"],
    ['a3i03', 'CREATE INDEX y ON vendas (cliente_id, valor, data)'],
    ['a3i05', "SELECT COUNT(*) AS vendas, ROUND(SUM(valor), 2) AS total FROM vendas WHERE data BETWEEN '2025-03-01' AND '2025-03-31'"],
    ['xc05', "DELETE FROM itens_pedido WHERE pedido_id IN (SELECT id FROM pedidos WHERE status = 'cancelado'); DELETE FROM pedidos WHERE status = 'cancelado'"],
    ['sb2a', 'SELECT titulo, ano FROM filmes WHERE ano > 2009'],
    ['sb2a', 'SELECT f.titulo, f.ano FROM filmes f WHERE NOT f.ano < 2010'],
    ['xa02', "SELECT nome FROM clientes WHERE estado LIKE 'SP'"],
    ['xa03', 'SELECT nome, preco FROM produtos WHERE NOT preco <= 500'],
    ['xa04', "SELECT nome, preco FROM produtos WHERE preco < 200 AND categoria IN ('Periféricos')"],
    ['xa07', 'SELECT nome, preco FROM produtos WHERE preco >= 100 AND preco <= 1000'],
    ['xa11', 'SELECT COUNT(id) AS total_clientes FROM clientes'],
    ['xa14', 'SELECT nome FROM funcionarios f WHERE NOT EXISTS (SELECT 1 FROM departamentos d WHERE d.id = f.departamento_id)'],
    ['xb04', 'SELECT c.nome AS cliente, (SELECT COUNT(*) FROM pedidos p WHERE p.cliente_id = c.id) AS total_pedidos FROM clientes c'],
    ['xb13', 'SELECT nome FROM departamentos d WHERE NOT EXISTS (SELECT 1 FROM funcionarios f WHERE f.departamento_id = d.id)'],
    ['xb13', 'SELECT nome FROM departamentos WHERE id NOT IN (SELECT departamento_id FROM funcionarios WHERE departamento_id IS NOT NULL)'],
    ['xb15', 'SELECT f.nome AS funcionario, (SELECT g.nome FROM funcionarios g WHERE g.id = f.gerente_id) AS gerente FROM funcionarios f WHERE f.gerente_id IS NOT NULL'],
    ['xd01', 'WITH m AS (SELECT AVG(preco) AS v FROM produtos) SELECT nome, preco FROM produtos, m WHERE preco > m.v'],
    ['xd05', "SELECT nome, CASE WHEN preco >= 1000 THEN 'caro' WHEN preco >= 200 THEN 'medio' ELSE 'barato' END AS faixa FROM produtos"],
    ['d3p4', "SELECT nome, CAST(substr(admissao, 1, 4) AS INTEGER) AS ano_admissao FROM funcionarios WHERE admissao > '2021-12-31'"],
    ['xc03', "UPDATE produtos SET preco = ROUND(preco + preco / 10, 2) WHERE categoria LIKE 'Perif%'"],
    ['xc04', "UPDATE pedidos SET status = 'entregue' WHERE data <= '2025-03-31' AND status = 'pendente'"],
    ['xc05', 'DELETE FROM itens_pedido WHERE pedido_id IN (SELECT id FROM pedidos WHERE id = 3); DELETE FROM pedidos WHERE id = 3'],
    ['xc01', "INSERT INTO clientes (nome, cidade, estado) VALUES ('Gabi Nunes', 'Recife', 'PE')"],
    ['d8s2', "UPDATE funcionarios SET salario = salario + salario * 0.1 WHERE departamento_id = 20 AND cargo IN ('Desenvolvedor', 'Desenvolvedora')"],
    ['d8s3', "DELETE FROM funcionarios WHERE cargo LIKE 'Estagi%'"],
    ['sb15b', 'DELETE FROM filmes WHERE NOT EXISTS (SELECT 1 FROM bilheteria b WHERE b.filme_id = filmes.id)'],
    ['p10', "SELECT l.titulo, m.nome AS membro, e.data_emprestimo FROM livros l, membros m, emprestimos e WHERE l.id = e.livro_id AND m.id = e.membro_id AND e.data_devolucao IS NULL ORDER BY e.data_emprestimo"],
    ['p11', 'SELECT m.nome, COUNT(e.id) AS total FROM emprestimos e JOIN membros m ON m.id = e.membro_id GROUP BY m.nome, m.id ORDER BY 2 DESC, 1'],
    ['p14', 'DELETE FROM emprestimos WHERE membro_id IN (4); DELETE FROM membros WHERE id NOT IN (SELECT membro_id FROM emprestimos) AND id = 4']
  ];
  const recusadas = certas.filter(([id, sql]) => !aceita(por(id), sql));
  assert.deepEqual(recusadas, [], 'certas recusadas');
  console.log('certas de outro jeito aceitas:', certas.length, '· variantes ok');
});
