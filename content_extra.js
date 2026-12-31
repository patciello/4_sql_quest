/* ═══════════ Treino extra — banco grande de exercícios ═══════════
   Carregado depois de content.js e content_sb.js (usa SEEDS, STRUCT e Q) e antes de roadmap.js.
   Todos os gabaritos são executados pelo "Autoteste" do app e por tests/run_gabaritos.mjs.
   Para adicionar um exercício, acrescente uma linha em XA/XB/XC/XD (ver os helpers abaixo). */

const XT_LOJA = ['clientes', 'produtos', 'pedidos', 'itens_pedido'];
const XT_RH = ['funcionarios', 'departamentos'];
const XT_CINE = ['filmes', 'bilheteria'];

/* X(id, título, dataset, tabelas, revisão, enunciado, gabarito, dicas, {ordered, starter}) → exercício de consulta */
const X = (id, title, dataset, tables, rev, challenge, solution, hints, o = {}) => ({
  id, title, kind: 'query', dataset, tables, ordered: !!o.ordered,
  theory: `<p><b>Revise:</b> ${rev}</p>`, challenge, solution, starter: o.starter || 'SELECT ', hints
});
/* XS(...) → exercício de script (INSERT/UPDATE/DELETE/DDL); `check` é a consulta que confere o estado final do banco */
const XS = (id, title, dataset, tables, rev, challenge, solution, check, hints, o = {}) => ({
  id, title, kind: 'script', dataset, tables, ordered: true,
  theory: `<p><b>Revise:</b> ${rev}</p>`, challenge, solution, check, starter: o.starter || '', hints, ...(o.mustFail ? {mustFail: o.mustFail} : {}), ...(o.mustPass ? {mustPass: o.mustPass} : {})
});

/* ───────── Treino 1 · consultas básicas (12; IS NULL foi para a Fase 2, Alias e COUNT para as lições da Fase 1) ───────── */
const XA = {id: 'xa', group: 'Treino extra', icon: '🌱', title: 'Treino: consultas básicas', tables: XT_LOJA, items: [
 X('xa01', 'Colunas e tabela', 'loja', ['produtos'], '<code>SELECT colunas FROM tabela</code> escolhe o que aparece.',
   'Liste <code>nome</code> e <code>preco</code> de todos os produtos.',
   'SELECT nome, preco FROM produtos', ['Duas colunas, separadas por vírgula.']),
 X('xa02', 'Filtro por texto', 'loja', ['clientes'], 'Textos usam aspas simples no <code>WHERE</code>.',
   'Liste o <code>nome</code> dos clientes do estado <b>SP</b>.',
   "SELECT nome FROM clientes WHERE estado = 'SP'", ["WHERE estado = 'SP'."]),
 X('xa03', 'Comparação numérica', 'loja', ['produtos'], 'Operadores <code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code> <code>&lt;&gt;</code>.',
   'Liste <code>nome</code> e <code>preco</code> dos produtos que custam <b>mais de 500</b>.',
   'SELECT nome, preco FROM produtos WHERE preco > 500', ['Número não leva aspas.']),
 X('xa04', 'AND', 'loja', ['produtos'], '<code>AND</code> exige que as duas condições sejam verdadeiras.',
   "Liste <code>nome</code> e <code>preco</code> dos produtos da categoria <b>'Periféricos'</b> que custam <b>menos de 200</b>.",
   "SELECT nome, preco FROM produtos WHERE categoria = 'Periféricos' AND preco < 200", ['Combine duas condições com AND.']),
 X('xa05', 'IN', 'loja', ['clientes'], '<code>IN (a, b)</code> troca vários <code>OR</code> por uma lista.',
   'Liste <code>nome</code> e <code>estado</code> dos clientes de <b>PE ou BA</b>.',
   "SELECT nome, estado FROM clientes WHERE estado IN ('PE', 'BA')", ["WHERE estado IN ('PE','BA')."]),
 X('xa06', 'LIKE', 'loja', ['clientes'], '<code>LIKE</code> usa <code>%</code> como curinga: <code>\'S%\'</code> = começa com S.',
   "Liste <code>nome</code> e <code>cidade</code> dos clientes cuja <b>cidade começa com 'S'</b>.",
   "SELECT nome, cidade FROM clientes WHERE cidade LIKE 'S%'", ["cidade LIKE 'S%'."]),
 X('xa07', 'BETWEEN', 'loja', ['produtos'], '<code>BETWEEN a AND b</code> inclui os dois extremos.',
   'Liste <code>nome</code> e <code>preco</code> dos produtos com preço <b>entre 100 e 1000</b> (inclusive).',
   'SELECT nome, preco FROM produtos WHERE preco BETWEEN 100 AND 1000', ['BETWEEN 100 AND 1000.']),
 X('xa08', 'Ordenar', 'loja', ['pedidos'], '<code>ORDER BY coluna DESC</code> ordena do maior para o menor.',
   'Liste <code>id</code> e <code>data</code> dos pedidos, do <b>mais recente ao mais antigo</b>.',
   'SELECT id, data FROM pedidos ORDER BY data DESC', ['Datas em formato AAAA-MM-DD ordenam bem como texto.'], {ordered: true}),
 X('xa09', 'DISTINCT', 'loja', ['clientes'], '<code>DISTINCT</code> remove linhas repetidas do resultado.',
   'Liste os <b>estados distintos</b> dos clientes, em ordem alfabética (coluna <code>estado</code>).',
   'SELECT DISTINCT estado FROM clientes ORDER BY estado', ['SELECT DISTINCT estado ... ORDER BY estado.'], {ordered: true}),
 X('xa10', 'Alias e cálculo', 'loja', ['produtos'], '<code>expressão AS apelido</code> nomeia colunas calculadas.',
   'A loja vai dar <b>10% de desconto</b>. Para todos os produtos, mostre <code>nome</code> e o preço já com desconto, numa coluna <code>preco_com_desconto</code>.',
   'SELECT nome, preco * 0.9 AS preco_com_desconto FROM produtos', ['preco * 0.9 AS preco_com_desconto.']),
 X('xa11', 'COUNT', 'loja', ['clientes'], '<code>COUNT(*)</code> conta linhas.',
   'Quantos clientes existem? Devolva uma coluna chamada <code>total_clientes</code>.',
   'SELECT COUNT(*) AS total_clientes FROM clientes', ['COUNT(*) AS total_clientes.']),
 X('xa12', 'Desempate na ordenação', 'rh', XT_RH.slice(0, 1), '<code>ORDER BY a DESC, b</code>: o segundo critério desempata.',
   'Liste <code>nome</code> e <code>salario</code> dos funcionários do departamento <b>20</b>, do maior salário ao menor; empates por nome.',
   'SELECT nome, salario FROM funcionarios WHERE departamento_id = 20 ORDER BY salario DESC, nome', ['Dois critérios no ORDER BY.'], {ordered: true}),
 X('xa13', 'IS NOT NULL', 'rh', ['funcionarios'], 'Compare NULL com <code>IS NULL</code> / <code>IS NOT NULL</code>, nunca com <code>=</code>.',
   'Liste <code>nome</code> e <code>comissao</code> de quem <b>tem comissão</b> (não nula).',
   'SELECT nome, comissao FROM funcionarios WHERE comissao IS NOT NULL', ['WHERE comissao IS NOT NULL.']),
 X('xa14', 'IS NULL', 'rh', ['funcionarios'], '<code>coluna = NULL</code> nunca é verdadeiro; use <code>IS NULL</code>.',
   'Liste o <code>nome</code> dos funcionários que <b>não têm departamento</b>.',
   'SELECT nome FROM funcionarios WHERE departamento_id IS NULL', ['WHERE departamento_id IS NULL.']),
 X('xa15', 'Top 3', 'rh', ['funcionarios'], '<code>ORDER BY ... DESC LIMIT n</code> cria rankings.',
   'Mostre <code>nome</code> e <code>salario</code> dos <b>3 maiores salários</b>, do maior ao menor.',
   'SELECT nome, salario FROM funcionarios ORDER BY salario DESC LIMIT 3', ['ORDER BY salario DESC LIMIT 3.'], {ordered: true}),
 X('xa16', 'Intervalo de anos', 'cinema', ['filmes'], 'Combine <code>BETWEEN</code> com ordenação por duas colunas.',
   'Liste <code>titulo</code> e <code>ano</code> dos filmes de <b>2000 a 2010</b>, por ano e depois por título.',
   'SELECT titulo, ano FROM filmes WHERE ano BETWEEN 2000 AND 2010 ORDER BY ano, titulo', ['BETWEEN 2000 AND 2010; ORDER BY ano, titulo.'], {ordered: true})
]};

/* ───────── Treino 2 · JOIN, NULL e agregação (18) ───────── */
const XB = {id: 'xb', group: 'Treino extra', icon: '🔗', title: 'Treino: JOIN, NULL e agregações', tables: XT_LOJA, items: [
 X('xb01', 'INNER JOIN', 'loja', ['itens_pedido', 'produtos'], '<code>JOIN ... ON a.chave = b.chave</code> liga duas tabelas.',
   'Vamos ver o que há no <b>pedido 1</b>. Para cada item dele, mostre <code>produto</code> (o nome do produto) e <code>quantidade</code>.',
   'SELECT p.nome AS produto, i.quantidade FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id WHERE i.pedido_id = 1',
   ['itens_pedido.produto_id = produtos.id.']),
 X('xb02', 'JOIN com 3 tabelas', 'loja', XT_LOJA, 'Encadeie vários <code>JOIN</code> na ordem do relacionamento.',
   'Veja o que já foi entregue. Para cada item de pedido com status <b>\'entregue\'</b>, mostre <code>cliente</code> (nome do cliente), <code>produto</code> (nome do produto) e <code>quantidade</code>.',
   "SELECT c.nome AS cliente, pr.nome AS produto, i.quantidade FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue'",
   ['pedidos → clientes e pedidos → itens_pedido → produtos.']),
 X('xb03', 'LEFT JOIN + IS NULL', 'loja', ['clientes', 'pedidos'], '<code>LEFT JOIN</code> mantém quem não tem par; esses ficam com NULL.',
   'Liste o <code>nome</code> dos clientes que <b>nunca fizeram pedido</b>.',
   'SELECT c.nome FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.id IS NULL', ['LEFT JOIN e filtre p.id IS NULL.']),
 X('xb04', 'COUNT com LEFT JOIN', 'loja', ['clientes', 'pedidos'], '<code>COUNT(coluna)</code> ignora NULL; <code>COUNT(*)</code> não.',
   'Queremos contar os pedidos de cada pessoa. Mostre <code>cliente</code> (o nome) e <code>total_pedidos</code> de <b>todos</b> os clientes. Quem nunca pediu aparece com 0.',
   'SELECT c.nome AS cliente, COUNT(p.id) AS total_pedidos FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id, c.nome',
   ['Use COUNT(p.id), não COUNT(*).']),
 X('xb05', 'GROUP BY com várias métricas', 'loja', ['produtos'], 'Várias agregações no mesmo <code>GROUP BY</code>.',
   'Um resumo por categoria de produto. Colunas: <code>categoria</code>, <code>qtd_produtos</code> (quantos produtos) e <code>preco_medio</code> (média dos preços).',
   'SELECT categoria, COUNT(*) AS qtd_produtos, AVG(preco) AS preco_medio FROM produtos GROUP BY categoria', ['COUNT(*) e AVG(preco).']),
 X('xb06', 'SUM de uma expressão', 'loja', ['itens_pedido', 'produtos'], 'Dentro de <code>SUM</code> cabe uma conta: <code>SUM(preco * quantidade)</code>.',
   'O total de um pedido é a soma de preço × quantidade dos itens. Mostre uma linha por pedido que tem itens, com <code>pedido_id</code> e <code>total</code>.',
   'SELECT i.pedido_id, SUM(pr.preco * i.quantidade) AS total FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id GROUP BY i.pedido_id',
   ['JOIN itens_pedido com produtos e agrupe por pedido_id.']),
 X('xb07', 'HAVING', 'loja', ['produtos'], '<code>HAVING</code> filtra grupos depois do <code>GROUP BY</code>.',
   'Procuramos as categorias caras. Mostre <code>categoria</code> e <code>media</code> (preço médio), só das categorias com média <b>acima de 500</b>.',
   'SELECT categoria, AVG(preco) AS media FROM produtos GROUP BY categoria HAVING AVG(preco) > 500', ['HAVING AVG(preco) > 500.']),
 X('xb08', 'Faturamento por estado', 'loja', XT_LOJA, 'Junte tudo, filtre linhas com <code>WHERE</code>, depois agrupe.',
   'Quanto cada estado comprou? Considere só pedidos <b>\'entregue\'</b>. Mostre <code>estado</code> (do cliente) e <code>faturamento</code> (soma de preço × quantidade).',
   "SELECT c.estado, SUM(pr.preco * i.quantidade) AS faturamento FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY c.estado",
   ['Quatro tabelas no JOIN; WHERE antes do GROUP BY.']),
 X('xb09', 'MAX por grupo', 'loja', ['produtos'], '<code>MAX</code> e <code>MIN</code> também funcionam com <code>GROUP BY</code>.',
   'Queremos o produto mais caro de cada categoria, só o valor. Colunas: <code>categoria</code> e <code>preco_maximo</code>.',
   'SELECT categoria, MAX(preco) AS preco_maximo FROM produtos GROUP BY categoria', ['MAX(preco) AS preco_maximo.']),
 X('xb10', 'Join para achar origem', 'loja', XT_LOJA, 'Para saber "quais X estão em Y", ligue as tabelas e filtre.',
   'Quais produtos estavam em pedidos <b>\'cancelado\'</b>? Mostre a coluna <code>nome</code>, com o nome do produto.',
   "SELECT pr.nome FROM pedidos pe JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'cancelado'",
   ['pedidos → itens_pedido → produtos.']),
 X('xb11', 'JOIN no RH', 'rh', XT_RH, 'A chave estrangeira <code>departamento_id</code> aponta para <code>departamentos.id</code>.',
   'Liste <code>nome</code> e <code>departamento</code> (nome do departamento) dos funcionários, só de quem tem departamento. Ordene por nome.',
   'SELECT f.nome, d.nome AS departamento FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id ORDER BY f.nome',
   ['INNER JOIN deixa de fora quem não tem departamento.'], {ordered: true}),
 X('xb12', 'COALESCE', 'rh', XT_RH, '<code>COALESCE(a, b)</code> devolve o primeiro valor não nulo.',
   "Liste <code>nome</code> e <code>departamento</code> de <b>todos</b> os funcionários; sem departamento, mostre <b>'Sem departamento'</b>. Ordene por nome.",
   "SELECT f.nome, COALESCE(d.nome, 'Sem departamento') AS departamento FROM funcionarios f LEFT JOIN departamentos d ON d.id = f.departamento_id ORDER BY f.nome",
   ['LEFT JOIN + COALESCE.'], {ordered: true}),
 X('xb13', 'Departamento vazio', 'rh', XT_RH, 'Parta da tabela "pai" com <code>LEFT JOIN</code> e procure o NULL.',
   'Há departamentos vazios. Mostre o <code>nome</code> dos departamentos que <b>não têm nenhum funcionário</b>.',
   'SELECT d.nome FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id WHERE f.id IS NULL', ['departamentos LEFT JOIN funcionarios.']),
 X('xb14', 'Média por departamento', 'rh', XT_RH, 'Agrupe pela chave e pelo nome para evitar ambiguidade.',
   'Um resumo de cada departamento que tem gente. Colunas: <code>departamento</code> (nome), <code>total</code> (número de funcionários) e <code>media</code> (salário médio).',
   'SELECT d.nome AS departamento, COUNT(*) AS total, AVG(f.salario) AS media FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id GROUP BY d.id, d.nome',
   ['JOIN e GROUP BY d.id, d.nome.']),
 X('xb15', 'Self join', 'rh', ['funcionarios'], 'Uma tabela pode se juntar a ela mesma usando dois aliases.',
   'Liste <code>funcionario</code> e <code>gerente</code> (nome do gerente) de quem tem gerente.',
   'SELECT f.nome AS funcionario, g.nome AS gerente FROM funcionarios f JOIN funcionarios g ON g.id = f.gerente_id', ['funcionarios f JOIN funcionarios g ON g.id = f.gerente_id.']),
 X('xb16', 'HAVING com COUNT', 'rh', XT_RH, 'Filtre grupos pelo tamanho com <code>HAVING COUNT(*)</code>.',
   'Liste <code>departamento</code> e <code>total</code> dos departamentos com <b>mais de 3 funcionários</b>.',
   'SELECT d.nome AS departamento, COUNT(*) AS total FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id GROUP BY d.id, d.nome HAVING COUNT(*) > 3', ['HAVING COUNT(*) > 3.']),
 X('xb17', 'Ranking com JOIN', 'cinema', XT_CINE, 'Junte e ordene por duas colunas para desempatar.',
   'Liste <code>titulo</code> e <code>nota</code> dos filmes com bilheteria, da maior nota para a menor; empates por título.',
   'SELECT f.titulo, b.nota FROM filmes f JOIN bilheteria b ON b.filme_id = f.id ORDER BY b.nota DESC, f.titulo', ['filmes.id = bilheteria.filme_id.'], {ordered: true}),
 X('xb18', 'NULL em soma', 'cinema', XT_CINE, 'Qualquer conta com NULL vira NULL; trate com <code>COALESCE(col, 0)</code>.',
   'Quanto cada filme vendeu no total? Para os filmes com bilheteria, mostre <code>titulo</code> e <code>total</code> (nacional + internacional; venda vazia conta como 0). Ordene do maior para o menor total.',
   'SELECT f.titulo, b.vendas_nacional + COALESCE(b.vendas_internacional, 0) AS total FROM filmes f JOIN bilheteria b ON b.filme_id = f.id ORDER BY total DESC', ['COALESCE(b.vendas_internacional, 0).'], {ordered: true})
]};

/* ───────── Treino 3 · alterar dados e estruturas (9) ───────── */
const XC = {id: 'xc', group: 'Treino extra', icon: '✏️', title: 'Treino: INSERT, UPDATE, DELETE e DDL', tables: XT_LOJA, items: [
 XS('xc01', 'INSERT de uma linha', 'loja', ['clientes'], '<code>INSERT INTO tabela VALUES (...)</code> na ordem das colunas.',
   'Há um cliente novo. Insira em <code>clientes</code>, com id, nome, cidade e estado: <b>(7, \'Gabi Nunes\', \'Recife\', \'PE\')</b>.',
   "INSERT INTO clientes VALUES (7, 'Gabi Nunes', 'Recife', 'PE');", 'SELECT * FROM clientes WHERE id = 7',
   ['Quatro valores: id, nome, cidade, estado.'], {starter: 'INSERT INTO clientes VALUES ();'}),
 XS('xc02', 'INSERT de várias linhas', 'loja', ['produtos'], 'Separe as linhas por vírgula em um único <code>INSERT</code>.',
   'Dois produtos novos chegaram. Insira em <code>produtos</code>, com id, nome, categoria e preço:<br><b>(8, \'Headset\', \'Periféricos\', 300)</b><br><b>(9, \'Hub USB\', \'Periféricos\', 90)</b>',
   "INSERT INTO produtos VALUES (8, 'Headset', 'Periféricos', 300), (9, 'Hub USB', 'Periféricos', 90);", 'SELECT id, nome, preco FROM produtos WHERE id > 7 ORDER BY id',
   ['VALUES (...), (...);']),
 XS('xc03', 'UPDATE com cálculo', 'loja', ['produtos'], '<code>UPDATE ... SET col = expressão WHERE ...</code>. Sem WHERE, todas as linhas mudam.',
   "Reajuste em <b>10%</b> o preço dos produtos da categoria <b>'Periféricos'</b>.",
   "UPDATE produtos SET preco = preco * 1.10 WHERE categoria = 'Periféricos';", 'SELECT nome, ROUND(preco, 2) AS preco FROM produtos ORDER BY id',
   ['SET preco = preco * 1.10 e WHERE categoria = ...'], {starter: 'UPDATE produtos\nSET \nWHERE ;'}),
 XS('xc04', 'UPDATE condicional', 'loja', ['pedidos'], 'Combine condições no <code>WHERE</code> com <code>AND</code>.',
   "Marque como <b>'entregue'</b> os pedidos <b>pendentes</b> feitos <b>antes de 2025-04-01</b>.",
   "UPDATE pedidos SET status = 'entregue' WHERE status = 'pendente' AND data < '2025-04-01';", 'SELECT id, status FROM pedidos ORDER BY id',
   ["WHERE status = 'pendente' AND data < '2025-04-01'."]),
 XS('xc05', 'DELETE com chave estrangeira', 'loja', ['pedidos', 'itens_pedido'], 'Apague primeiro os filhos (<code>itens_pedido</code>) e depois o pai (<code>pedidos</code>).',
   'O pedido <b>cancelado</b> (id 3) deve sair do sistema. Apague os itens dele e o próprio pedido.',
   'DELETE FROM itens_pedido WHERE pedido_id = 3; DELETE FROM pedidos WHERE id = 3;',
   'SELECT (SELECT COUNT(*) FROM pedidos) AS pedidos, (SELECT COUNT(*) FROM itens_pedido) AS itens',
   ['A FK impede apagar o pedido enquanto houver itens.']),
 XS('xc06', 'CREATE TABLE com CHECK', 'loja', ['produtos'], 'Restrições: <code>NOT NULL</code>, <code>REFERENCES</code> (FK) e <code>CHECK</code>.',
   'Vamos guardar avaliações de produtos. Crie a tabela <code>avaliacoes</code> com:<br>• <code>id INTEGER PRIMARY KEY</code><br>• <code>produto_id INTEGER NOT NULL</code>, chave estrangeira para <code>produtos(id)</code><br>• <code>nota INTEGER NOT NULL</code>, com CHECK: só de 1 a 5',
   'CREATE TABLE avaliacoes (id INTEGER PRIMARY KEY, produto_id INTEGER NOT NULL REFERENCES produtos(id), nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5));',
   STRUCT('avaliacoes'), ['CHECK (nota BETWEEN 1 AND 5).'],
   {starter: 'CREATE TABLE avaliacoes (\n  \n);', mustFail: ['INSERT INTO avaliacoes VALUES (1, 999, 5);', 'INSERT INTO avaliacoes VALUES (1, 1, 9);'],
     mustPass: ['INSERT INTO avaliacoes (id, produto_id, nota) VALUES (1, 1, 1), (2, 1, 5);']}),
 XS('xc07', 'ALTER TABLE', 'loja', ['produtos'], '<code>ALTER TABLE t ADD COLUMN c TIPO ...</code> acrescenta uma coluna.',
   'Adicione em <code>produtos</code> a coluna <code>estoque</code> INTEGER NOT NULL com valor padrão <b>0</b>.',
   'ALTER TABLE produtos ADD COLUMN estoque INTEGER NOT NULL DEFAULT 0;',
   "SELECT name, upper(type) AS tipo, \"notnull\" AS nn, dflt_value AS padrao FROM pragma_table_info('produtos') WHERE name = 'estoque'",
   ['ADD COLUMN estoque INTEGER NOT NULL DEFAULT 0.']),
 XS('xc08', 'CREATE VIEW', 'loja', ['clientes'], 'Uma <code>VIEW</code> é uma consulta com nome.',
   "Crie a view <code>v_clientes_pe</code> com <code>nome</code> e <code>cidade</code> dos clientes de <b>PE</b>.",
   "CREATE VIEW v_clientes_pe AS SELECT nome, cidade FROM clientes WHERE estado = 'PE';", 'SELECT * FROM v_clientes_pe ORDER BY nome',
   ['CREATE VIEW nome AS SELECT ...']),
 XS('xc09', 'CREATE INDEX', 'loja', ['pedidos'], 'Índices aceleram buscas e junções por uma coluna.',
   'Crie o índice <code>idx_pedidos_cliente</code> na coluna <code>cliente_id</code> de <code>pedidos</code>.',
   'CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);',
   "SELECT m.name AS indice, m.tbl_name AS tabela, ii.name AS coluna FROM sqlite_master m JOIN pragma_index_info(m.name) ii WHERE m.type = 'index' AND m.name NOT LIKE 'sqlite_%' ORDER BY 1",
   ['CREATE INDEX nome ON tabela (coluna).'])
]};

/* ───────── Treino 4 · subqueries, CASE, conjuntos e janelas (16) ───────── */
const XD = {id: 'xd', group: 'Treino extra', icon: '🚀', title: 'Treino: subqueries, CASE e janelas', tables: XT_LOJA, items: [
 X('xd01', 'Subquery escalar', 'loja', ['produtos'], 'Uma subquery entre parênteses pode devolver um único valor para comparar.',
   'Liste <code>nome</code> e <code>preco</code> dos produtos <b>acima do preço médio</b> de todos os produtos.',
   'SELECT nome, preco FROM produtos WHERE preco > (SELECT AVG(preco) FROM produtos)', ['WHERE preco > (SELECT AVG(preco) FROM produtos).']),
 X('xd02', 'IN com subquery', 'loja', ['clientes', 'pedidos'], '<code>WHERE x IN (SELECT ...)</code> filtra por uma lista calculada.',
   'Alguns clientes têm pedidos cancelados. Mostre o <code>nome</code> de quem tem algum pedido <b>\'cancelado\'</b>.',
   "SELECT nome FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos WHERE status = 'cancelado')", ['Subquery em pedidos devolvendo cliente_id.']),
 X('xd03', 'NOT EXISTS', 'loja', ['clientes', 'pedidos'], '<code>EXISTS</code> / <code>NOT EXISTS</code> testam se a subquery devolve alguma linha.',
   'Use <code>NOT EXISTS</code> para listar o <code>nome</code> dos clientes <b>sem pedidos</b>.',
   'SELECT c.nome FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id)', ['A subquery referencia c.id (correlacionada).']),
 X('xd04', 'EXISTS', 'loja', ['clientes', 'pedidos'], '<code>EXISTS</code> para em quanto acha a primeira linha.',
   "Liste o <code>nome</code> dos clientes com <b>pelo menos um pedido pendente</b>.",
   "SELECT c.nome FROM clientes c WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status = 'pendente')", ['EXISTS (SELECT 1 FROM pedidos ... AND status = ...).']),
 X('xd05', 'CASE WHEN', 'loja', ['produtos'], '<code>CASE WHEN cond THEN a ... ELSE b END</code> cria uma coluna condicional.',
   'Separe os produtos por faixa de preço: <b>\'barato\'</b> (preço menor que 200), <b>\'medio\'</b> (de 200 a 999,99) ou <b>\'caro\'</b> (1000 ou mais). Colunas: <code>nome</code>, <code>faixa</code>.',
   "SELECT nome, CASE WHEN preco < 200 THEN 'barato' WHEN preco < 1000 THEN 'medio' ELSE 'caro' END AS faixa FROM produtos", ['As condições são avaliadas de cima para baixo.']),
 X('xd06', 'CASE com GROUP BY', 'loja', ['produtos'], 'O mesmo <code>CASE</code> pode ser agrupado para contar por faixa.',
   'Faixas de preço: <b>\'barato\'</b> (preço menor que 200), <b>\'medio\'</b> (de 200 a 999,99) ou <b>\'caro\'</b> (1000 ou mais). Conte os produtos de cada uma. Colunas: <code>faixa</code>, <code>qtd</code>.',
   "SELECT CASE WHEN preco < 200 THEN 'barato' WHEN preco < 1000 THEN 'medio' ELSE 'caro' END AS faixa, COUNT(*) AS qtd FROM produtos GROUP BY faixa", ['No SQLite, GROUP BY aceita o alias faixa.']),
 X('xd07', 'CTE (WITH)', 'loja', XT_LOJA, '<code>WITH nome AS (consulta)</code> dá nome a um passo intermediário.',
   'Quem gastou mais que o normal? Use só pedidos <b>\'entregue\'</b>. O total de um pedido é a soma de preço × quantidade dos itens. Some por cliente e mostre quem ficou <b>acima da média</b> dessas somas. Colunas: <code>nome</code>, <code>total</code>.',
   "WITH t AS (SELECT c.nome, SUM(pr.preco * i.quantidade) AS total FROM clientes c JOIN pedidos pe ON pe.cliente_id = c.id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY c.id, c.nome) SELECT nome, total FROM t WHERE total > (SELECT AVG(total) FROM t)",
   ['Primeiro a CTE com o total por cliente; depois compare com AVG(total) da própria CTE.'], {starter: 'WITH t AS (\n  SELECT \n)\nSELECT nome, total FROM t\nWHERE '}),
 X('xd08', 'RANK', 'rh', ['funcionarios'], '<code>RANK() OVER (ORDER BY ...)</code> numera com empates repetindo a posição.',
   'Faça um ranking de salários: o maior é a posição 1; salários iguais dividem a posição (RANK). Colunas: <code>nome</code>, <code>salario</code>, <code>posicao</code>. Ordene por <code>posicao</code> e <code>nome</code>.',
   'SELECT nome, salario, RANK() OVER (ORDER BY salario DESC) AS posicao FROM funcionarios ORDER BY posicao, nome', ['RANK() OVER (ORDER BY salario DESC).'], {ordered: true}),
 X('xd09', 'Janela com PARTITION BY', 'rh', ['funcionarios'], '<code>AVG(col) OVER (PARTITION BY g)</code> mostra o resumo do grupo em cada linha.',
   'Compare cada pessoa com a média do seu departamento. Colunas: <code>nome</code>, <code>departamento_id</code>, <code>salario</code>, <code>media_dep</code>, para todos os funcionários. Quem não tem departamento forma um grupo próprio.',
   'SELECT nome, departamento_id, salario, AVG(salario) OVER (PARTITION BY departamento_id) AS media_dep FROM funcionarios', ['AVG(salario) OVER (PARTITION BY departamento_id).']),
 X('xd10', 'Soma acumulada', 'loja', XT_LOJA, '<code>SUM(x) OVER (ORDER BY y)</code> gera total acumulado.',
   'Para os pedidos <b>\'entregue\'</b>, some os totais aos poucos. O total de um pedido é a soma de preço × quantidade dos itens. Colunas: <code>pedido_id</code>, <code>total</code>, <code>acumulado</code> (soma dos totais até aquele pedido). Ordene por <code>pedido_id</code>.',
   "WITH t AS (SELECT pe.id AS pedido_id, SUM(pr.preco * i.quantidade) AS total FROM pedidos pe JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY pe.id) SELECT pedido_id, total, SUM(total) OVER (ORDER BY pedido_id) AS acumulado FROM t ORDER BY pedido_id",
   ['CTE com o total por pedido; depois SUM(total) OVER (ORDER BY pedido_id).'], {ordered: true}),
 X('xd11', 'EXCEPT', 'loja', ['clientes', 'pedidos'], '<code>A EXCEPT B</code> devolve o que está em A e não está em B.',
   "Use <code>EXCEPT</code> para listar o <code>id</code> dos clientes que <b>nunca tiveram pedido 'entregue'</b>.",
   "SELECT id FROM clientes EXCEPT SELECT cliente_id FROM pedidos WHERE status = 'entregue'", ['Todos os clientes menos os que têm pedido entregue.']),
 X('xd12', 'INTERSECT', 'loja', ['pedidos'], '<code>A INTERSECT B</code> devolve só o que está nos dois.',
   "Use <code>INTERSECT</code> para achar o <code>cliente_id</code> de quem tem pedido <b>'entregue' e também 'pendente'</b>.",
   "SELECT cliente_id FROM pedidos WHERE status = 'entregue' INTERSECT SELECT cliente_id FROM pedidos WHERE status = 'pendente'", ['Duas consultas sobre pedidos, uma por status.']),
 X('xd13', 'UNION ALL', 'loja', ['clientes', 'produtos'], '<code>UNION ALL</code> empilha resultados com as mesmas colunas, sem remover repetidos.',
   'Faça uma lista só com duas coisas: os clientes da <b>BA</b> e os produtos da categoria <b>\'Móveis\'</b>. Colunas: <code>tipo</code>, <code>nome</code>. Em <code>tipo</code> vai <b>\'cliente\'</b> ou <b>\'produto\'</b>.',
   "SELECT 'cliente' AS tipo, nome FROM clientes WHERE estado = 'BA' UNION ALL SELECT 'produto', nome FROM produtos WHERE categoria = 'Móveis'", ['Os nomes de coluna vêm do primeiro SELECT.']),
 X('xd14', 'Subquery correlacionada', 'rh', ['funcionarios'], 'A subquery pode usar colunas da consulta de fora.',
   'Liste <code>nome</code> e <code>salario</code> de quem ganha <b>mais que a média do próprio departamento</b>.',
   'SELECT f.nome, f.salario FROM funcionarios f WHERE f.salario > (SELECT AVG(salario) FROM funcionarios WHERE departamento_id = f.departamento_id)', ['Compare com AVG(salario) do mesmo departamento_id.']),
 X('xd15', 'Acima da média', 'cinema', XT_CINE, 'Subquery escalar sobre outra tabela.',
   'Liste <code>titulo</code> e <code>nota</code> dos filmes com <b>nota acima da média</b> de todas as notas.',
   'SELECT f.titulo, b.nota FROM filmes f JOIN bilheteria b ON b.filme_id = f.id WHERE b.nota > (SELECT AVG(nota) FROM bilheteria)', ['AVG(nota) ignora NULL.']),
 X('xd16', 'Maior por grupo', 'cinema', ['filmes'], 'Para "o maior de cada grupo", use <code>RANK() OVER (PARTITION BY ...)</code> e filtre.',
   'Qual é o filme mais longo de cada diretor? Colunas: <code>diretor</code>, <code>titulo</code>, <code>duracao_min</code>. Se houver empate, mostre todos.',
   'SELECT diretor, titulo, duracao_min FROM (SELECT diretor, titulo, duracao_min, RANK() OVER (PARTITION BY diretor ORDER BY duracao_min DESC) AS r FROM filmes) WHERE r = 1',
   ['Envolva o RANK em uma subquery e filtre r = 1.'], {starter: 'SELECT diretor, titulo, duracao_min\nFROM (\n  SELECT diretor, titulo, duracao_min,\n         RANK() OVER (...) AS r\n  FROM filmes\n)\nWHERE '})
]};

/* ───────── Quiz rápido de lógica SQL (10) ───────── */
const XQ = {id: 'xq', group: 'Treino extra', icon: '🧠', title: 'Quiz: lógica e pegadinhas', tables: [], items: [
 Q('xq01', 'Ordem de execução', 'Qual cláusula o banco executa <b>primeiro</b>?', ['SELECT', 'WHERE', 'FROM', 'ORDER BY'], 2,
   'A ordem lógica é <code>FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</code>. Por isso um alias criado no <code>SELECT</code> não funciona no <code>WHERE</code>.'),
 Q('xq02', 'WHERE × HAVING', 'Você quer manter só os <b>grupos</b> com mais de 3 linhas. Qual usar?', ['WHERE COUNT(*) > 3', 'HAVING COUNT(*) > 3', 'ORDER BY COUNT(*) > 3', 'LIMIT 3'], 1,
   '<code>WHERE</code> filtra linhas antes do agrupamento e não enxerga agregações. <code>HAVING</code> filtra grupos depois do <code>GROUP BY</code>.'),
 Q('xq03', 'INNER × LEFT JOIN', 'Há um cliente sem pedidos. O que acontece com ele em <code>clientes JOIN pedidos</code>?', ['Aparece com NULL', 'Some do resultado', 'Gera erro', 'Aparece duplicado'], 1,
   'O <code>INNER JOIN</code> só mantém linhas com par nas duas tabelas. Para manter o cliente (com NULL nas colunas de pedido), use <code>LEFT JOIN</code>.'),
 Q('xq04', 'COUNT e NULL', 'Uma coluna tem 5 linhas e 2 delas são NULL. Quanto vale <code>COUNT(coluna)</code>?', ['5', '3', '2', '0'], 1,
   '<code>COUNT(coluna)</code> ignora NULL (retorna 3). <code>COUNT(*)</code> conta todas as linhas (retorna 5).'),
 Q('xq05', 'Comparar com NULL', 'O que retorna <code>WHERE comissao = NULL</code>?', ['As linhas sem comissão', 'As linhas com comissão', 'Nenhuma linha', 'Erro de sintaxe'], 2,
   'NULL significa "desconhecido": nenhuma comparação com <code>=</code> é verdadeira, nem NULL = NULL. Use <code>IS NULL</code>.'),
 Q('xq06', 'UPDATE sem WHERE', 'O que faz <code>UPDATE produtos SET preco = 0;</code>?', ['Zera só o primeiro produto', 'Zera o preço de todos os produtos', 'Dá erro por falta de WHERE', 'Não faz nada'], 1,
   'Sem <code>WHERE</code>, o comando atinge todas as linhas. Antes de rodar <code>UPDATE</code> ou <code>DELETE</code>, teste o mesmo <code>WHERE</code> em um <code>SELECT</code>.'),
 Q('xq07', 'GROUP BY', 'Qual consulta é válida?', ['SELECT categoria, nome, COUNT(*) FROM produtos GROUP BY categoria', 'SELECT categoria, COUNT(*) FROM produtos GROUP BY categoria', 'SELECT categoria, COUNT(*) FROM produtos', 'SELECT nome FROM produtos GROUP BY categoria, COUNT(*)'], 1,
   'Toda coluna do <code>SELECT</code> que não é agregada deve estar no <code>GROUP BY</code>. Em <code>nome</code>, o banco não saberia qual valor mostrar para o grupo (o SQLite deixa passar, mas outros bancos dão erro).'),
 Q('xq08', 'DISTINCT', '<code>SELECT DISTINCT cidade, estado FROM clientes</code> remove repetições de quê?', ['De cidade apenas', 'De estado apenas', 'Do par (cidade, estado)', 'De todas as colunas da tabela'], 2,
   '<code>DISTINCT</code> vale para a linha inteira do resultado, isto é, para a combinação de todas as colunas listadas no <code>SELECT</code>.'),
 Q('xq09', 'LIMIT sem ORDER BY', 'Por que <code>SELECT * FROM produtos LIMIT 3</code> não é um "top 3"?', ['Porque LIMIT não existe no SQLite', 'Porque sem ORDER BY a ordem das linhas não é garantida', 'Porque LIMIT só funciona com GROUP BY', 'Porque devolve sempre as 3 últimas linhas'], 1,
   'Sem <code>ORDER BY</code>, o banco pode devolver as linhas em qualquer ordem. Ranking exige <code>ORDER BY ... LIMIT n</code>.'),
 Q('xq10', 'NOT IN e NULL', 'Se a subquery de <code>x NOT IN (SELECT y FROM t)</code> devolver algum NULL, o que acontece?', ['Funciona normalmente', 'Nenhuma linha passa no filtro', 'Todas as linhas passam', 'O banco remove o NULL sozinho'], 1,
   'Com um NULL na lista, <code>x NOT IN (...)</code> nunca é verdadeiro (vira "desconhecido"). Prefira <code>NOT EXISTS</code> ou filtre <code>WHERE y IS NOT NULL</code> na subquery.')
]};

/* ───────── Fase 4 · reforço: Window Functions (wf01–wf11, junto de 'window-rank') e CTEs (cte01–cte08) ─────────
   XW = exercício de consulta com teoria própria; o título diz o que o exercício ensina.
   Cada teoria termina com uma linha "Oracle / Postgres" quando o dialeto muda algo. */
const XW = (id, title, dataset, tables, theory, challenge, solution, hints, o = {}) => ({...X(id, title, dataset, tables, '', challenge, solution, hints, o), theory});
const DIF = t => `<p class="dif"><b>Oracle × Postgres:</b> ${t}</p>`;

T_AVANC.items.unshift(
 XW('wf01', 'OVER () vazio: o total em cada linha', 'loja', ['produtos'],
  `<p>Uma <strong>window function</strong> calcula sobre um conjunto de linhas (a <em>janela</em>) sem juntá-las. Com <code>OVER ()</code> vazio, a janela é a tabela inteira: o mesmo número aparece em todas as linhas.</p>
<pre>SELECT nome, preco, COUNT(*) OVER () AS linhas
FROM produtos;</pre><p>Compare com <code>GROUP BY</code>, que devolveria uma linha só.</p>` + DIF('o <code>OVER ()</code> funciona igual nos dois (e no SQLite).'),
  'Queremos ver cada produto ao lado do total. Mostre <code>nome</code>, <code>preco</code>, <code>total_geral</code>, onde <code>total_geral</code> é a soma dos preços de <b>todos</b> os produtos, repetida em cada linha.',
  'SELECT nome, preco, SUM(preco) OVER () AS total_geral FROM produtos',
  ['SUM(preco) OVER () não precisa de GROUP BY.', 'Cada linha continua aparecendo: são 7 produtos, 7 linhas.']),
 XW('wf02', 'PARTITION BY: um grupo, sem colapsar', 'rh', ['funcionarios'],
  `<p><code>PARTITION BY</code> divide a janela em grupos. A função roda dentro de cada grupo e todas as linhas continuam na resposta.</p>
<pre>SELECT nome, departamento_id,
  AVG(salario) OVER (PARTITION BY departamento_id) AS media_dep
FROM funcionarios;</pre><p>O <code>WHERE</code> roda <em>antes</em> da janela: as linhas filtradas nem entram no cálculo.</p>` + DIF('igual nos dois. No Oracle, <code>NULL</code> forma o seu próprio grupo na partição, como no Postgres.'),
  'Quanto falta para cada pessoa chegar ao topo do seu departamento? Só departamentos <b>10 e 30</b>. Colunas: <code>nome</code>, <code>salario</code>, <code>diferenca</code>. <code>diferenca</code> = maior salário do departamento − salário da pessoa.',
  'SELECT nome, salario, MAX(salario) OVER (PARTITION BY departamento_id) - salario AS diferenca FROM funcionarios WHERE departamento_id IN (10, 30)',
  ['MAX(salario) OVER (PARTITION BY departamento_id) é o maior do grupo.', 'Subtraia o salário da própria linha.']),
 XW('wf03', 'ROW_NUMBER: numerar dentro do grupo', 'loja', ['pedidos'],
  `<p><code>ROW_NUMBER()</code> numera as linhas 1, 2, 3... segundo o <code>ORDER BY</code> dentro do <code>OVER</code>. Nunca repete número; com <code>PARTITION BY</code> a contagem recomeça em cada grupo.</p>
<pre>ROW_NUMBER() OVER (PARTITION BY grupo ORDER BY data)</pre>` + DIF('igual nos dois. O <code>ORDER BY</code> dentro do <code>OVER</code> não ordena a resposta final: para isso, use um <code>ORDER BY</code> no fim.'),
  'Numere os pedidos de cada cliente: o mais antigo é 1, o seguinte é 2, e assim por diante. Colunas: <code>cliente_id</code>, <code>pedido_id</code>, <code>data</code>, <code>n</code> (<code>n</code> é o número).',
  'SELECT cliente_id, id AS pedido_id, data, ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data) AS n FROM pedidos',
  ['PARTITION BY cliente_id para recomeçar a cada cliente.', 'ORDER BY data dentro do OVER.']),
 XW('wf04', 'RANK e DENSE_RANK: o que muda no empate', 'rh', ['funcionarios'],
  `<p>Os dois dão a mesma posição a empatados. A diferença está no número seguinte: <code>RANK</code> <b>pula</b> (1, 1, 3) e <code>DENSE_RANK</code> <b>não pula</b> (1, 1, 2).</p>
<pre>RANK()       OVER (ORDER BY salario)
DENSE_RANK() OVER (ORDER BY salario)</pre>` + DIF('o Oracle também tem <code>RANK</code> e <code>DENSE_RANK</code> com a mesma regra; no Oracle, <code>NULL</code> fica por último em ordem crescente (<code>NULLS LAST</code> é o padrão), e no Postgres também.'),
  'Vamos comparar dois tipos de ranking de salário no departamento <b>20</b>. O menor salário é a posição 1. Colunas: <code>nome</code>, <code>salario</code>, <code>pos_rank</code>, <code>pos_denso</code> (<code>pos_rank</code> usa RANK; <code>pos_denso</code> usa DENSE_RANK).',
  'SELECT nome, salario, RANK() OVER (ORDER BY salario) AS pos_rank, DENSE_RANK() OVER (ORDER BY salario) AS pos_denso FROM funcionarios WHERE departamento_id = 20',
  ['Dois funcionários ganham 6000: eles empatam.', 'Duas colunas calculadas, uma com cada função.']),
 XW('wf05', 'Soma acumulada com ORDER BY no OVER', 'rh', ['funcionarios'],
  `<p>Com <code>ORDER BY</code> dentro do <code>OVER</code>, funções como <code>SUM</code> viram <b>acumuladas</b>: cada linha soma ela e todas as anteriores.</p>
<pre>SUM(valor) OVER (ORDER BY data)</pre><p>Atenção: o padrão é <code>RANGE</code>, então linhas <em>empatadas</em> no <code>ORDER BY</code> entram juntas na mesma soma.</p>` + DIF('igual nos dois (o quadro padrão é <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>).'),
  'Quanto a folha do departamento <b>20</b> cresceu a cada contratação? Colunas: <code>nome</code>, <code>admissao</code>, <code>salario</code>, <code>folha_acumulada</code> (soma dos salários até aquela linha). Ordene por <code>admissao</code>.',
  'SELECT nome, admissao, salario, SUM(salario) OVER (ORDER BY admissao) AS folha_acumulada FROM funcionarios WHERE departamento_id = 20 ORDER BY admissao',
  ['SUM(salario) OVER (ORDER BY admissao).', 'Termine com ORDER BY admissao para a resposta sair na ordem.'], {ordered: true}),
 XW('wf06', 'Média móvel com ROWS BETWEEN', 'rh', ['funcionarios'],
  `<p>O <strong>quadro</strong> (<em>frame</em>) escolhe quais linhas da janela entram na conta. <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> pega a linha atual e as 2 anteriores: uma <b>média móvel</b> de 3.</p>
<pre>AVG(x) OVER (ORDER BY data
  ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)</pre><p>No começo sobram menos de 3 linhas, e a média usa só as que existem.</p>` + DIF('igual nos dois. No Oracle e no Postgres, <code>RANGE</code> também aceita intervalo de datas (Oracle: <code>INTERVAL \'7\' DAY</code>; Postgres: <code>INTERVAL \'7 days\'</code>).'),
  'Vamos calcular uma média móvel. Para todos os funcionários, mostre <code>nome</code>, <code>admissao</code>, <code>salario</code>, <code>media_3</code>. <code>media_3</code> é a média do salário da linha com as <b>2 anteriores</b> (por admissão). Ordene por <code>admissao</code>.',
  'SELECT nome, admissao, salario, AVG(salario) OVER (ORDER BY admissao ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS media_3 FROM funcionarios ORDER BY admissao',
  ['O quadro é ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.', 'O ORDER BY de dentro do OVER define quem é "anterior".'], {ordered: true}),
 XW('wf07', 'LAG e LEAD: olhar a linha vizinha', 'loja', ['pedidos'],
  `<p><code>LAG(col)</code> traz o valor da linha <b>anterior</b> na ordem da janela; <code>LEAD(col)</code>, o da <b>próxima</b>. Sem vizinha, o resultado é <code>NULL</code> (ou o 3º argumento: <code>LAG(col, 1, 0)</code>).</p>
<pre>LAG(data)  OVER (PARTITION BY cliente_id ORDER BY data)
LEAD(data) OVER (PARTITION BY cliente_id ORDER BY data)</pre>` + DIF('igual nos dois, inclusive o deslocamento e o valor padrão.'),
  'Para cada pedido, queremos ver o anterior e o próximo <b>do mesmo cliente</b>. Colunas: <code>cliente_id</code>, <code>pedido_id</code>, <code>data</code>, <code>anterior</code>, <code>proximo</code> (as duas últimas são datas). Se não houver, fica vazio (NULL).',
  'SELECT cliente_id, id AS pedido_id, data, LAG(data) OVER (PARTITION BY cliente_id ORDER BY data) AS anterior, LEAD(data) OVER (PARTITION BY cliente_id ORDER BY data) AS proximo FROM pedidos',
  ['Repita PARTITION BY cliente_id ORDER BY data nas duas funções.', 'O primeiro pedido do cliente não tem anterior: NULL.']),
 XW('wf08', 'Percentual do total e do grupo', 'loja', ['produtos'],
  `<p>Misturar o valor da linha com um total da janela dá <b>participação</b>: <code>valor * 100.0 / SUM(valor) OVER ()</code>. Com <code>PARTITION BY</code> o total passa a ser o do grupo.</p>
<pre>preco * 100.0 / SUM(preco) OVER (PARTITION BY categoria)</pre><p>O <code>100.0</code> evita divisão inteira (<code>1/2</code> daria 0).</p>` + DIF('no Oracle e no Postgres, <code>ROUND(x, 1)</code> funciona igual; no Postgres, <code>ROUND(x, n)</code> exige <code>numeric</code> (se a coluna for <code>double precision</code>, use <code>::numeric</code>). Inteiro ÷ inteiro dá decimal no Oracle, mas trunca no Postgres e no SQLite: o <code>100.0</code> resolve.'),
  'Quanto cada produto pesa na sua categoria? Colunas: <code>nome</code>, <code>categoria</code>, <code>preco</code>, <code>pct_categoria</code>. <code>pct_categoria</code> = preço em % da soma dos preços da categoria, com 1 casa decimal.',
  'SELECT nome, categoria, preco, ROUND(preco * 100.0 / SUM(preco) OVER (PARTITION BY categoria), 1) AS pct_categoria FROM produtos',
  ['SUM(preco) OVER (PARTITION BY categoria) é o total da categoria.', 'Multiplique por 100.0 e use ROUND(..., 1).']),
 XW('wf09', 'NTILE: dividir em faixas iguais', 'rh', ['funcionarios'],
  `<p><code>NTILE(n)</code> reparte as linhas, na ordem da janela, em <code>n</code> faixas do mesmo tamanho (a primeira recebe o resto). Serve para quartis, decis, "top 25%".</p>
<pre>NTILE(4) OVER (ORDER BY salario DESC)</pre><p>Com empate no valor, desempate pelo <code>id</code> para a divisão ser sempre a mesma.</p>` + DIF('igual nos dois. Se as linhas não dividem por igual, as primeiras faixas ganham uma linha a mais em ambos.'),
  'Divida os funcionários em <b>4 grupos</b> pelo salário: grupo 1 tem os maiores (empate: menor id primeiro). Colunas: <code>nome</code>, <code>salario</code>, <code>quartil</code> (<code>quartil</code> é o número do grupo).',
  'SELECT nome, salario, NTILE(4) OVER (ORDER BY salario DESC, id) AS quartil FROM funcionarios',
  ['NTILE(4) OVER (ORDER BY salario DESC, id).', '14 linhas em 4 faixas: duas faixas de 4 e duas de 3.']),
 XW('wf10', 'FIRST_VALUE e LAST_VALUE por grupo', 'rh', ['funcionarios'],
  `<p><code>FIRST_VALUE</code> e <code>LAST_VALUE</code> devolvem o valor da primeira e da última linha do quadro. Cuidado: o quadro padrão termina na <em>linha atual</em>, então <code>LAST_VALUE</code> sem ajuste devolve a própria linha. Para pegar a última do grupo, amplie o quadro:</p>
<pre>LAST_VALUE(nome) OVER (PARTITION BY dep ORDER BY admissao
  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)</pre>` + DIF('o Oracle aceita <code>IGNORE NULLS</code> em <code>FIRST_VALUE</code>/<code>LAST_VALUE</code>; o Postgres não. A cláusula <code>WINDOW w AS (...)</code> para nomear a janela existe no Postgres e no SQLite, mas não no Oracle.'),
  'Quem é o mais antigo e o mais novo de casa em cada departamento? Só departamentos <b>10 e 30</b>, uma linha por funcionário. Colunas: <code>nome</code>, <code>departamento_id</code>, <code>mais_antigo</code>, <code>mais_recente</code> (as duas últimas são nomes, pela data de admissão).',
  'SELECT nome, departamento_id, FIRST_VALUE(nome) OVER (PARTITION BY departamento_id ORDER BY admissao ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS mais_antigo, LAST_VALUE(nome) OVER (PARTITION BY departamento_id ORDER BY admissao ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS mais_recente FROM funcionarios WHERE departamento_id IN (10, 30)',
  ['As duas funções usam PARTITION BY departamento_id ORDER BY admissao.', 'Para LAST_VALUE funcionar, use ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.'],
  {starter: 'SELECT nome, departamento_id,\n  FIRST_VALUE(nome) OVER (...) AS mais_antigo,\n  LAST_VALUE(nome) OVER (...) AS mais_recente\nFROM funcionarios\nWHERE '})
);
T_AVANC.items.push(
 XW('wf11', 'Top N por grupo com ROW_NUMBER', 'rh', ['funcionarios'],
  `<p>O <code>WHERE</code> não enxerga o resultado de uma window function na mesma consulta. Para "os N primeiros de cada grupo": numere com <code>ROW_NUMBER</code> numa subconsulta (ou CTE) e filtre por fora.</p>
<pre>SELECT * FROM (
  SELECT ..., ROW_NUMBER() OVER (PARTITION BY g ORDER BY x DESC) AS n
  FROM t) AS q
WHERE n &lt;= 2;</pre><p>Com <code>ROW_NUMBER</code> o corte é exato; com <code>RANK</code> empatados podem passar de N.</p>` + DIF('o Postgres exige um <b>alias</b> na subconsulta do <code>FROM</code> (<code>AS q</code>); o SQLite e o Oracle aceitam sem. O Oracle também tem <code>FETCH FIRST n ROWS ONLY</code> para o top N geral, mas não por grupo.'),
  'Queremos os maiores salários de cada departamento. Colunas: <code>departamento_id</code>, <code>nome</code>, <code>salario</code>. Mostre até <b>2 pessoas</b> por departamento (empate: menor id primeiro). Deixe de fora quem não tem departamento.',
  'SELECT departamento_id, nome, salario FROM (SELECT departamento_id, nome, salario, ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario DESC, id) AS n FROM funcionarios WHERE departamento_id IS NOT NULL) AS q WHERE n <= 2',
  ['Numere com ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario DESC).', 'Coloque numa subconsulta e filtre WHERE n <= 2 por fora.'],
  {starter: 'SELECT departamento_id, nome, salario\nFROM (\n  SELECT departamento_id, nome, salario,\n         ROW_NUMBER() OVER (...) AS n\n  FROM funcionarios\n  WHERE departamento_id IS NOT NULL\n) AS q\nWHERE '})
);

const CTE = {id: 'cte', group: 'Fundamentos', icon: '🧩', title: 'CTEs', tables: XT_LOJA, items: [
 XW('cte01', 'WITH: dar nome a uma consulta', 'loja', ['produtos'],
  `<p>Uma <strong>CTE</strong> (<em>Common Table Expression</em>) é uma consulta com nome, escrita antes da consulta principal e usada como se fosse uma tabela.</p>
<pre>WITH caros AS (
  SELECT * FROM produtos WHERE preco &gt;= 700
)
SELECT categoria, COUNT(*) FROM caros GROUP BY categoria;</pre><p>Ela só existe durante aquele comando.</p>` + DIF('o Oracle (desde a 9i) chama de <i>subquery factoring</i>; a sintaxe é a mesma. O Postgres aceita <code>WITH</code> também antes de <code>INSERT</code>, <code>UPDATE</code> e <code>DELETE</code>; no Oracle a CTE fica dentro de um <code>SELECT</code> (ex.: <code>INSERT INTO t WITH ... SELECT ...</code>).'),
  'Primeiro, crie uma CTE <code>caros</code> com os produtos de <b>preço 700 ou mais</b>. Depois, conte quantos deles há em cada categoria. Colunas: <code>categoria</code>, <code>qtd</code>.',
  'WITH caros AS (SELECT nome, categoria, preco FROM produtos WHERE preco >= 700) SELECT categoria, COUNT(*) AS qtd FROM caros GROUP BY categoria',
  ['WITH caros AS ( SELECT ... WHERE preco >= 700 ).', 'A consulta de fora lê FROM caros e agrupa por categoria.'],
  {starter: 'WITH caros AS (\n  SELECT \n)\nSELECT categoria, COUNT(*) AS qtd\nFROM caros\nGROUP BY '}),
 XW('cte02', 'Várias CTEs encadeadas', 'loja', XT_LOJA,
  `<p>Separe por vírgula várias CTEs: cada uma pode usar as que vieram antes. O problema vira uma sequência de passos pequenos, lidos de cima para baixo.</p>
<pre>WITH passo1 AS (...),
     passo2 AS (SELECT ... FROM passo1 ...)
SELECT ... FROM passo2;</pre><p>Só um <code>WITH</code> no começo; as demais CTEs entram depois de vírgula.</p>` + DIF('igual nos dois. No Oracle, uma CTE só enxerga as anteriores (e a si mesma, se recursiva).'),
  'Quem são os clientes frequentes? Ignore pedidos <b>cancelados</b>. O total de um pedido é a soma de preço × quantidade dos itens. Mostre só quem tem <b>2 ou mais</b> pedidos. Colunas: <code>nome</code>, <code>pedidos</code>, <code>total_gasto</code>, <code>ticket_medio</code> (total ÷ pedidos, 2 casas).',
  "WITH total_pedido AS (SELECT pe.id AS pedido_id, pe.cliente_id, SUM(pr.preco * i.quantidade) AS total FROM pedidos pe JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status <> 'cancelado' GROUP BY pe.id, pe.cliente_id), por_cliente AS (SELECT cliente_id, COUNT(*) AS pedidos, SUM(total) AS total_gasto FROM total_pedido GROUP BY cliente_id) SELECT c.nome, pc.pedidos, pc.total_gasto, ROUND(pc.total_gasto * 1.0 / pc.pedidos, 2) AS ticket_medio FROM por_cliente pc JOIN clientes c ON c.id = pc.cliente_id WHERE pc.pedidos >= 2",
  ['Primeira CTE: total por pedido (preco × quantidade), sem os cancelados.', 'Segunda CTE: agrupe a primeira por cliente_id. Por fim, junte com clientes.'],
  {starter: 'WITH total_pedido AS (\n  SELECT \n),\npor_cliente AS (\n  SELECT \n)\nSELECT c.nome, \nFROM por_cliente pc\nJOIN clientes c ON \nWHERE '}),
 XW('cte03', 'CTE no lugar da subconsulta repetida', 'rh', ['funcionarios'],
  `<p>Quando a mesma subconsulta aparece duas vezes (por exemplo, a média no <code>SELECT</code> e no <code>WHERE</code>), calcule uma vez numa CTE e junte com <code>CROSS JOIN</code>. O texto fica mais curto e há um só lugar para corrigir.</p>
<pre>WITH media AS (SELECT AVG(salario) AS m FROM funcionarios)
SELECT f.nome, f.salario - media.m
FROM funcionarios f CROSS JOIN media
WHERE f.salario &gt; media.m;</pre>` + DIF('o Oracle também aceita <code>CROSS JOIN</code>; no Postgres 12 em diante a CTE simples é "expandida" como subconsulta, então não custa mais caro.'),
  'Quem ganha acima da média geral? Calcule a média numa CTE. Colunas: <code>nome</code>, <code>salario</code>, <code>acima_da_media</code> (salário − média, com 2 casas). Só quem ganha <b>mais</b> que a média.',
  'WITH media AS (SELECT AVG(salario) AS m FROM funcionarios) SELECT f.nome, f.salario, ROUND(f.salario - media.m, 2) AS acima_da_media FROM funcionarios f CROSS JOIN media WHERE f.salario > media.m',
  ['A CTE devolve uma linha só, com a média.', 'Junte com CROSS JOIN media e use media.m no SELECT e no WHERE.']),
 XW('cte04', 'CTE + window function: filtrar o ranking', 'rh', ['funcionarios'],
  `<p>CTE e window function se completam: a CTE calcula a posição e a consulta de fora filtra por ela, sem subconsulta aninhada.</p>
<pre>WITH r AS (
  SELECT ..., DENSE_RANK() OVER (PARTITION BY g ORDER BY x DESC) AS pos
  FROM t)
SELECT ... FROM r WHERE pos = 2;</pre><p><code>DENSE_RANK</code> garante que o 2º lugar existe mesmo com empate no 1º.</p>` + DIF('igual nos dois: o filtro por janela só pode ficar fora da consulta que a calcula, em ambos.'),
  'Procuramos o <b>segundo maior salário</b> de cada departamento. Se várias pessoas recebem esse valor, mostre todas. Deixe de fora quem não tem departamento. Colunas: <code>departamento_id</code>, <code>nome</code>, <code>salario</code>.',
  'WITH r AS (SELECT departamento_id, nome, salario, DENSE_RANK() OVER (PARTITION BY departamento_id ORDER BY salario DESC) AS pos FROM funcionarios WHERE departamento_id IS NOT NULL) SELECT departamento_id, nome, salario FROM r WHERE pos = 2',
  ['DENSE_RANK() OVER (PARTITION BY departamento_id ORDER BY salario DESC) dentro da CTE.', 'Fora da CTE, filtre WHERE pos = 2.']),
 XW('cte05', 'CTE recursiva: gerar uma sequência', 'vazio', [],
  `<p>Uma CTE <strong>recursiva</strong> chama a si mesma: uma parte <em>âncora</em> (ponto de partida), <code>UNION ALL</code> e uma parte <em>recursiva</em> que lê a própria CTE. Ela termina quando a parte recursiva não devolve mais linhas, por isso precisa de uma condição de parada.</p>
<pre>WITH RECURSIVE n(i) AS (
  SELECT 1
  UNION ALL
  SELECT i + 1 FROM n WHERE i &lt; 5
)
SELECT i FROM n;</pre>` + DIF('o <b>Postgres</b> exige a palavra <code>RECURSIVE</code>; o <b>Oracle</b> (11gR2+) <b>não</b> aceita <code>RECURSIVE</code>: escreve <code>WITH n(i) AS (...)</code>, com a lista de colunas obrigatória.'),
  'Gere os números de <b>1 a 10</b> e o quadrado de cada um. Colunas: <code>i</code> e <code>quadrado</code>.',
  'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 10) SELECT i, i * i AS quadrado FROM n',
  ['Âncora: SELECT 1. Parte recursiva: SELECT i + 1 FROM n WHERE i < 10.', 'Na consulta final, calcule i * i AS quadrado.'],
  {starter: 'WITH RECURSIVE n(i) AS (\n  SELECT 1\n  UNION ALL\n  SELECT \n)\nSELECT i, '}),
 XW('cte06', 'CTE recursiva: percorrer uma hierarquia', 'rh', ['funcionarios'],
  `<p>A recursão brilha em árvores: cada funcionário aponta para o gerente (<code>gerente_id</code>). A âncora pega o topo (sem gerente) e a parte recursiva desce um nível por vez, juntando a CTE com a tabela.</p>
<pre>WITH RECURSIVE org(id, nome, nivel) AS (
  SELECT id, nome, 1 FROM funcionarios WHERE gerente_id IS NULL
  UNION ALL
  SELECT f.id, f.nome, o.nivel + 1
  FROM funcionarios f JOIN org o ON f.gerente_id = o.id
)
SELECT nome, nivel FROM org;</pre>` + DIF('o Oracle tem também <code>CONNECT BY PRIOR</code> com <code>LEVEL</code> (só dele); a CTE recursiva do Postgres e do SQLite funciona no Oracle sem a palavra <code>RECURSIVE</code>.'),
  'Cada funcionário tem um gerente, menos a diretora. Mostre <code>nome</code>, <code>nivel</code>: a diretora é nível <b>1</b>, quem responde a ela é 2, e assim por diante. Ordene por <code>nivel</code> e <code>nome</code>.',
  'WITH RECURSIVE org(id, nome, nivel) AS (SELECT id, nome, 1 FROM funcionarios WHERE gerente_id IS NULL UNION ALL SELECT f.id, f.nome, o.nivel + 1 FROM funcionarios f JOIN org o ON f.gerente_id = o.id) SELECT nome, nivel FROM org ORDER BY nivel, nome',
  ['Âncora: quem tem gerente_id IS NULL, com nivel 1.', 'Parte recursiva: junte funcionarios com org por f.gerente_id = o.id e some 1 ao nivel.'],
  {ordered: true, starter: 'WITH RECURSIVE org(id, nome, nivel) AS (\n  SELECT \n  UNION ALL\n  SELECT \n)\nSELECT nome, nivel FROM org\nORDER BY '}),
 XW('cte07', 'CTE com LEFT JOIN: manter quem tem zero', 'loja', ['clientes', 'pedidos'],
  `<p>Uma CTE agregada pode ser tratada como tabela em qualquer <code>JOIN</code>. Com <code>LEFT JOIN</code>, quem não aparece na CTE fica com <code>NULL</code>, que <code>COALESCE</code> troca por 0.</p>
<pre>WITH qtd AS (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id)
SELECT c.nome, COALESCE(q.n, 0)
FROM clientes c LEFT JOIN qtd q ON q.cliente_id = c.id;</pre>` + DIF('no Oracle, use <code>NVL(q.n, 0)</code> ou <code>COALESCE</code> (as duas funcionam).'),
  'Quantos pedidos cada cliente fez? Mostre <code>nome</code>, <code>pedidos</code> de <b>todos</b> os clientes. Quem não fez nenhum aparece com 0.',
  'WITH qtd AS (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id) SELECT c.nome, COALESCE(q.n, 0) AS pedidos FROM clientes c LEFT JOIN qtd q ON q.cliente_id = c.id',
  ['A CTE conta pedidos por cliente_id.', 'LEFT JOIN a partir de clientes e COALESCE(q.n, 0).']),
 XW('cte08', 'Reaproveitar a CTE: quando vale mais que subconsulta', 'loja', XT_LOJA,
  `<p><b>CTE ou subconsulta?</b> A subconsulta serve quando o resultado é usado <em>uma vez</em>, num ponto só. A CTE vale a pena quando você usa o mesmo resultado <em>mais de uma vez</em>, quer dar um nome que explique o passo ou precisa de recursão.</p>
<pre>WITH cat AS (...)
SELECT categoria, receita,
  receita * 100.0 / (SELECT SUM(receita) FROM cat)
FROM cat;   -- cat usada duas vezes</pre><p>Para uso único, a subconsulta é igualmente boa; o desempenho costuma ser o mesmo.</p>` + DIF('no Postgres 12+ e no Oracle, o otimizador pode expandir a CTE como subconsulta; no Postgres você pode forçar com <code>AS MATERIALIZED</code> / <code>NOT MATERIALIZED</code>, e no Oracle com a dica <code>/*+ MATERIALIZE */</code>.'),
  'Quanto cada categoria faturou? Conte só pedidos <b>\'entregue\'</b>; receita = preço × quantidade. Use uma CTE <b>duas vezes</b>. Colunas: <code>categoria</code>, <code>receita</code>, <code>pct</code> (<code>pct</code> = % da receita total, 1 casa).',
  "WITH cat AS (SELECT p.categoria, SUM(p.preco * i.quantidade) AS receita FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id JOIN pedidos pe ON pe.id = i.pedido_id WHERE pe.status = 'entregue' GROUP BY p.categoria) SELECT categoria, receita, ROUND(receita * 100.0 / (SELECT SUM(receita) FROM cat), 1) AS pct FROM cat",
  ['A CTE agrupa por p.categoria, juntando itens_pedido, produtos e pedidos.', 'O total geral é (SELECT SUM(receita) FROM cat), na própria consulta final.'],
  {starter: 'WITH cat AS (\n  SELECT \n)\nSELECT categoria, receita,\n       ROUND(\n)\nFROM cat'})
]};

/* ───────── Fase 4 · Modelagem dimensional (dim01–dim10): star schema com uma loja de exemplo ─────────
   Bancos próprios (SEEDS.dw*): vendas_brutas (tabela bruta) e, conforme o passo, dim_cliente, dim_produto, fato_vendas.
   Chaves: *_sk = chave substituta (surrogate key). Cada passo parte do banco já montado pelo anterior. */
const DW_RAW = `
CREATE TABLE vendas_brutas (id INTEGER PRIMARY KEY, cliente TEXT NOT NULL, cidade TEXT NOT NULL, produto TEXT NOT NULL, categoria TEXT NOT NULL, data TEXT NOT NULL, valor REAL NOT NULL);
INSERT INTO vendas_brutas VALUES (1,'Ana','Recife','Notebook','Eletrônicos','2025-01-10',3500),(2,'Bruno','São Paulo','Mouse','Periféricos','2025-01-15',80),(3,'Ana','Recife','Mouse','Periféricos','2025-02-03',80),(4,'Carla','Olinda','Teclado','Periféricos','2025-02-10',150),(5,'Bruno','São Paulo','Monitor','Eletrônicos','2025-02-20',1200),(6,'Ana','Recife','Monitor','Eletrônicos','2025-03-05',1200),(7,'Carla','Olinda','Notebook','Eletrônicos','2025-03-12',3500),(8,'Diego','Campinas','Teclado','Periféricos','2025-03-20',150),(9,'Bruno','São Paulo','Notebook','Eletrônicos','2025-03-28',3500),(10,'Diego','Campinas','Mouse','Periféricos','2025-04-02',80);`;
const DW_DIMS = `
CREATE TABLE dim_cliente (cliente_sk INTEGER PRIMARY KEY, cliente TEXT NOT NULL, cidade TEXT NOT NULL);
INSERT INTO dim_cliente SELECT ROW_NUMBER() OVER (ORDER BY cliente), cliente, cidade FROM (SELECT DISTINCT cliente, cidade FROM vendas_brutas);
CREATE TABLE dim_produto (produto_sk INTEGER PRIMARY KEY, produto TEXT NOT NULL, categoria TEXT NOT NULL);
INSERT INTO dim_produto SELECT ROW_NUMBER() OVER (ORDER BY produto), produto, categoria FROM (SELECT DISTINCT produto, categoria FROM vendas_brutas);`;
const DW_FATO = `
CREATE TABLE fato_vendas (venda_id INTEGER PRIMARY KEY, cliente_sk INTEGER NOT NULL REFERENCES dim_cliente(cliente_sk), produto_sk INTEGER NOT NULL REFERENCES dim_produto(produto_sk), data TEXT NOT NULL, valor REAL NOT NULL);
INSERT INTO fato_vendas SELECT v.id, c.cliente_sk, p.produto_sk, v.data, v.valor FROM vendas_brutas v JOIN dim_cliente c ON c.cliente = v.cliente AND c.cidade = v.cidade JOIN dim_produto p ON p.produto = v.produto AND p.categoria = v.categoria;`;
const DW_SCD = `
CREATE TABLE dim_cliente_scd (cliente_sk INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL, cliente TEXT NOT NULL, cidade TEXT NOT NULL, valido_de TEXT NOT NULL, valido_ate TEXT NOT NULL, atual INTEGER NOT NULL);
INSERT INTO dim_cliente_scd VALUES (1,1,'Ana','Recife','2025-01-01','9999-12-31',1),(2,2,'Bruno','São Paulo','2025-01-01','9999-12-31',1),(3,3,'Carla','Olinda','2025-01-01','9999-12-31',1),(4,4,'Diego','Campinas','2025-01-01','9999-12-31',1);`;
SEEDS.dw = DW_RAW;
SEEDS.dw_dim = DW_RAW + DW_DIMS;
SEEDS.dw_star = DW_RAW + DW_DIMS + DW_FATO + `
CREATE TABLE entregas (id INTEGER PRIMARY KEY, venda_id INTEGER NOT NULL REFERENCES fato_vendas(venda_id), status TEXT NOT NULL);
INSERT INTO entregas VALUES (1,1,'enviada'),(2,1,'entregue'),(3,2,'entregue'),(4,3,'enviada'),(5,3,'entregue'),(6,4,'entregue'),(7,5,'enviada'),(8,5,'enviada'),(9,5,'entregue'),(10,6,'entregue'),(11,7,'enviada'),(12,7,'entregue'),(13,8,'entregue'),(14,9,'entregue'),(15,10,'entregue');`;
SEEDS.dw_scd = DW_RAW + DW_SCD;
SEEDS.dw_scd2 = DW_RAW + DW_SCD + `
UPDATE dim_cliente_scd SET valido_ate = '2025-02-28', atual = 0 WHERE cliente_sk = 1;
INSERT INTO dim_cliente_scd VALUES (5,1,'Ana','Salvador','2025-03-01','9999-12-31',1);`;
/* modelo com defeitos de propósito: sem PK/FK, para os dados ruins entrarem */
SEEDS.dw_bad = DW_RAW + `
CREATE TABLE dim_cliente (cliente_sk INTEGER, cliente TEXT, cidade TEXT);
INSERT INTO dim_cliente SELECT ROW_NUMBER() OVER (ORDER BY cliente), cliente, cidade FROM (SELECT DISTINCT cliente, cidade FROM vendas_brutas);
CREATE TABLE dim_produto (produto_sk INTEGER, produto TEXT, categoria TEXT);
INSERT INTO dim_produto SELECT ROW_NUMBER() OVER (ORDER BY produto), produto, categoria FROM (SELECT DISTINCT produto, categoria FROM vendas_brutas);
INSERT INTO dim_produto VALUES (1, 'Monitor', 'Eletrônicos');
CREATE TABLE fato_vendas (venda_id INTEGER, cliente_sk INTEGER, produto_sk INTEGER, data TEXT, valor REAL);
INSERT INTO fato_vendas SELECT v.id, c.cliente_sk, p.produto_sk, v.data, v.valor FROM vendas_brutas v JOIN dim_cliente c ON c.cliente = v.cliente JOIN (SELECT MIN(produto_sk) AS produto_sk, produto FROM dim_produto GROUP BY produto) p ON p.produto = v.produto;
UPDATE fato_vendas SET cliente_sk = 99 WHERE venda_id IN (4, 6);
UPDATE fato_vendas SET produto_sk = NULL WHERE venda_id = 8;
UPDATE fato_vendas SET produto_sk = 77 WHERE venda_id = 9;`;
const XWS = (id, title, dataset, tables, theory, challenge, solution, check, hints, o = {}) => ({...XS(id, title, dataset, tables, '', challenge, solution, check, hints, o), theory});

const DIM = {id: 'dim', group: 'Fundamentos', icon: '⭐', title: 'Modelagem dimensional', tables: ['vendas_brutas'], items: [
 XW('dim01', 'Fato x dimensão: o que repete e o que se soma', 'dw', ['vendas_brutas'],
  `<p>Na modelagem dimensional, cada coluna de uma tabela bruta vira <b>fato</b> ou <b>dimensão</b>. O <strong>fato</strong> é o evento medido (uma venda) e traz <em>medidas</em> numéricas que se somam (<code>valor</code>). As <strong>dimensões</strong> descrevem o evento: quem (cliente, cidade), o quê (produto, categoria) e quando (data). Elas se <em>repetem</em> em muitas linhas, e por isso ganham tabela própria.</p>
<pre>vendas_brutas
  fato:      id, valor
  dimensões: cliente, cidade | produto, categoria | data</pre><p>Teste prático: se o valor se repete muito e não faz sentido somar, é dimensão; se cada linha tem o seu e a soma tem significado, é medida.</p>` + DIF('o conceito é o mesmo nos dois (e no BigQuery). <code>COUNT(DISTINCT ...)</code> existe nos três; no Oracle, <code>COUNT(DISTINCT x)</code> ignora <code>NULL</code>, como no Postgres.'),
  'Vamos conhecer a tabela <code>vendas_brutas</code>. Numa linha só: <code>linhas</code> (quantas vendas), <code>clientes</code>, <code>produtos</code>, <code>categorias</code> (quantos diferentes de cada) e <code>receita</code> (soma de <code>valor</code>).',
  'SELECT COUNT(*) AS linhas, COUNT(DISTINCT cliente) AS clientes, COUNT(DISTINCT produto) AS produtos, COUNT(DISTINCT categoria) AS categorias, SUM(valor) AS receita FROM vendas_brutas',
  ['COUNT(*) conta as linhas; COUNT(DISTINCT coluna) conta os valores diferentes.', 'São 10 vendas, mas só 4 clientes: cliente é dimensão. Já valor é a medida que se soma.']),
 XWS('dim02', 'Criar dimensões com CREATE TABLE AS SELECT DISTINCT', 'dw', ['vendas_brutas'],
  `<p>Para tirar as dimensões da tabela bruta, selecione só as colunas descritivas com <code>DISTINCT</code> (uma linha por cliente) e crie a tabela com <code>CREATE TABLE ... AS SELECT</code>. Cada linha ganha uma <strong>chave substituta</strong> (<em>surrogate key</em>): um número sem significado de negócio, gerado por você, que o fato usará no lugar do nome.</p>
<pre>CREATE TABLE dim_categoria AS
SELECT ROW_NUMBER() OVER (ORDER BY categoria)
         AS categoria_sk, categoria
FROM (SELECT DISTINCT categoria
      FROM vendas_brutas);</pre><p>Atenção: <code>CREATE TABLE AS</code> não cria chave primária; em produção, acrescente-a depois.</p>` + DIF('o <b>Oracle</b> e o <b>Postgres</b> também têm <code>CREATE TABLE ... AS SELECT</code>. Para a chave substituta, o Oracle 12c+ usa <code>GENERATED AS IDENTITY</code> (ou <code>SEQUENCE</code>); o Postgres, <code>GENERATED ALWAYS AS IDENTITY</code> ou <code>SERIAL</code>. No <b>BigQuery</b> não há chave automática: usa-se <code>ROW_NUMBER()</code> ou um hash.'),
  'Vamos separar clientes e produtos de <code>vendas_brutas</code>. Crie:<br>• <code>dim_cliente</code>: <code>cliente_sk</code>, <code>cliente</code>, <code>cidade</code>, uma linha por cliente<br>• <code>dim_produto</code>: <code>produto_sk</code>, <code>produto</code>, <code>categoria</code>, uma linha por produto<br>Os <code>_sk</code> são 1, 2, 3… na ordem alfabética do nome (<code>ROW_NUMBER</code>).',
  `CREATE TABLE dim_cliente AS SELECT ROW_NUMBER() OVER (ORDER BY cliente) AS cliente_sk, cliente, cidade FROM (SELECT DISTINCT cliente, cidade FROM vendas_brutas);
CREATE TABLE dim_produto AS SELECT ROW_NUMBER() OVER (ORDER BY produto) AS produto_sk, produto, categoria FROM (SELECT DISTINCT produto, categoria FROM vendas_brutas);`,
  "SELECT 'cliente' AS dim, cliente_sk AS sk, cliente AS nome, cidade AS detalhe FROM dim_cliente UNION ALL SELECT 'produto', produto_sk, produto, categoria FROM dim_produto ORDER BY 1, 2",
  ['Subconsulta no FROM: SELECT DISTINCT cliente, cidade FROM vendas_brutas.', 'Por fora: ROW_NUMBER() OVER (ORDER BY cliente) AS cliente_sk. Faça o mesmo para produto.'],
  {starter: 'CREATE TABLE dim_cliente AS\nSELECT ROW_NUMBER() OVER (ORDER BY cliente) AS cliente_sk, cliente, cidade\nFROM (SELECT DISTINCT cliente, cidade FROM vendas_brutas);\n\nCREATE TABLE dim_produto AS\n'}),
 XWS('dim03', 'Tabela fato: INSERT ... SELECT com JOIN nas dimensões', 'dw_dim', ['vendas_brutas', 'dim_cliente', 'dim_produto'],
  `<p>A tabela <strong>fato</strong> guarda só <em>chaves</em> das dimensões e as medidas. Para carregá-la, junte a tabela bruta às dimensões pelo valor natural (nome) e leve a chave substituta:</p>
<pre>INSERT INTO fato_x (venda_id, produto_sk)
SELECT v.id, p.produto_sk
FROM vendas_brutas v
JOIN dim_produto p
  ON p.produto = v.produto;</pre><p>Com <code>REFERENCES dim(chave)</code> no fato, o banco recusa uma chave que não existe na dimensão.</p>` + DIF('igual no <b>Oracle</b> e no <b>Postgres</b> (<code>INSERT INTO ... SELECT</code>). No Oracle o tipo de texto seria <code>VARCHAR2</code> e a data, <code>DATE</code>; em bancos analíticos como o <b>BigQuery</b>, as chaves estrangeiras são só documentação e <b>não</b> são impostas.'),
  'Agora a tabela de vendas. Crie <code>fato_vendas</code>, nesta ordem:<br>• <code>venda_id</code>: chave primária<br>• <code>cliente_sk</code> e <code>produto_sk</code>: obrigatórias, chaves estrangeiras para as dimensões<br>• <code>data</code> (texto) e <code>valor</code> (número)<br>Carregue as 10 vendas com <code>INSERT ... SELECT</code>, juntando <code>vendas_brutas</code> a <code>dim_cliente</code> (cliente e cidade) e <code>dim_produto</code> (produto e categoria). <code>venda_id</code> é o <code>id</code> da venda.',
  `CREATE TABLE fato_vendas (venda_id INTEGER PRIMARY KEY, cliente_sk INTEGER NOT NULL REFERENCES dim_cliente(cliente_sk), produto_sk INTEGER NOT NULL REFERENCES dim_produto(produto_sk), data TEXT NOT NULL, valor REAL NOT NULL);
INSERT INTO fato_vendas SELECT v.id, c.cliente_sk, p.produto_sk, v.data, v.valor FROM vendas_brutas v JOIN dim_cliente c ON c.cliente = v.cliente AND c.cidade = v.cidade JOIN dim_produto p ON p.produto = v.produto AND p.categoria = v.categoria;`,
  'SELECT venda_id, cliente_sk, produto_sk, data, valor FROM fato_vendas ORDER BY venda_id',
  ['Primeiro o CREATE TABLE com as duas REFERENCES; depois o INSERT INTO fato_vendas SELECT ...', 'No SELECT: v.id, c.cliente_sk, p.produto_sk, v.data, v.valor, com dois JOINs.'],
  {mustFail: ["INSERT INTO fato_vendas VALUES (99, 999, 1, '2025-05-01', 10);"], starter: 'CREATE TABLE fato_vendas (\n  \n);\n\nINSERT INTO fato_vendas\nSELECT \nFROM vendas_brutas v\nJOIN dim_cliente c ON \nJOIN dim_produto p ON '}),
 XW('dim04', 'Consultar o star schema: fato + 2 dimensões', 'dw_star', ['fato_vendas', 'dim_cliente', 'dim_produto'],
  `<p>No <strong>star schema</strong> (esquema estrela) o fato fica no centro e as dimensões em volta, ligadas por uma chave cada. Toda consulta tem o mesmo desenho: o fato, um <code>JOIN</code> por dimensão que você precisa, <code>GROUP BY</code> nos atributos das dimensões e <code>SUM</code> nas medidas.</p>
<pre>SELECT d.atributo, SUM(f.valor)
FROM fato f
JOIN dim d ON d.sk = f.sk
GROUP BY d.atributo;</pre><p>Só junte as dimensões usadas na pergunta.</p>` + DIF('a consulta é idêntica nos três (Oracle, Postgres, BigQuery). No Oracle, apelido de tabela não leva <code>AS</code> (<code>fato_vendas f</code>); no Postgres e BigQuery o <code>AS</code> é opcional.'),
  'Quanto cada cidade comprou de cada categoria? Colunas: <code>categoria</code> (do produto), <code>cidade</code> (do cliente) e <code>receita</code> (soma de <code>valor</code>). Ordene por <code>categoria</code> e <code>cidade</code>.',
  'SELECT p.categoria, c.cidade, SUM(f.valor) AS receita FROM fato_vendas f JOIN dim_produto p ON p.produto_sk = f.produto_sk JOIN dim_cliente c ON c.cliente_sk = f.cliente_sk GROUP BY p.categoria, c.cidade ORDER BY p.categoria, c.cidade',
  ['FROM fato_vendas f, com um JOIN para dim_produto e outro para dim_cliente.', 'GROUP BY p.categoria, c.cidade e SUM(f.valor).'],
  {ordered: true, starter: 'SELECT p.categoria, c.cidade, \nFROM fato_vendas f\nJOIN dim_produto p ON \nJOIN dim_cliente c ON \nGROUP BY \nORDER BY '}),
 XW('dim05', 'Dimensão data: calendário com CTE recursiva', 'vazio', [],
  `<p>Quase todo modelo tem uma <strong>dimensão data</strong>: uma linha por dia, com ano, mês, trimestre e dia da semana já prontos. Assim o fato guarda só a data e as consultas agrupam por <code>trimestre</code> sem repetir cálculo. Dá para gerar o calendário com uma CTE recursiva:</p>
<pre>WITH RECURSIVE d(data) AS (
  SELECT '2025-03-28'
  UNION ALL
  SELECT date(data, '+1 day') FROM d WHERE data &lt; '2025-04-04'
)
SELECT data, strftime('%Y', data)
FROM d;</pre><p>No SQLite, <code>strftime('%w', data)</code> dá o dia da semana (0 = domingo) e o trimestre sai de <code>(mês + 2) / 3</code>.</p>` + DIF('o <b>Postgres</b> tem <code>generate_series(data1, data2, interval \'1 day\')</code> e <code>EXTRACT(QUARTER FROM d)</code>; o <b>Oracle</b> usa <code>TO_CHAR(d, \'Q\')</code>, <code>TO_CHAR(d, \'D\')</code> e a recursão sem <code>RECURSIVE</code> (soma de dias: <code>d + 1</code>); o <b>BigQuery</b> tem <code>GENERATE_DATE_ARRAY</code>.'),
  'Crie um calendário com um dia por linha, de <b>2025-03-28 a 2025-04-04</b>. Colunas: <code>data</code>, <code>ano</code>, <code>mes</code>, <code>trimestre</code>, <code>dia_semana</code> (0 = domingo). Menos <code>data</code>, todas são <b>números inteiros</b>.',
  "WITH RECURSIVE d(data) AS (SELECT '2025-03-28' UNION ALL SELECT date(data, '+1 day') FROM d WHERE data < '2025-04-04') SELECT data, CAST(strftime('%Y', data) AS INTEGER) AS ano, CAST(strftime('%m', data) AS INTEGER) AS mes, (CAST(strftime('%m', data) AS INTEGER) + 2) / 3 AS trimestre, CAST(strftime('%w', data) AS INTEGER) AS dia_semana FROM d",
  ["Âncora: SELECT '2025-03-28'. Recursão: SELECT date(data, '+1 day') FROM d WHERE data < '2025-04-04'.", "Use CAST(strftime('%m', data) AS INTEGER) para o mês e (mês + 2) / 3 para o trimestre (divisão inteira)."],
  {starter: "WITH RECURSIVE d(data) AS (\n  SELECT '2025-03-28'\n  UNION ALL\n  SELECT \n)\nSELECT data,\n       CAST(strftime('%Y', data) AS INTEGER) AS ano,\n       \nFROM d"}),
 XW('dim06', 'Grão errado: o JOIN duplica a soma', 'dw_star', ['fato_vendas', 'dim_produto', 'entregas'],
  `<p><strong>Grão</strong> é o que uma linha da tabela representa: no fato, <em>uma venda</em>. Se você junta o fato a uma tabela de grão mais fino (aqui, <code>entregas</code>: várias por venda), cada venda se repete e o <code>SUM</code> conta o valor várias vezes.</p>
<pre>SELECT COUNT(*), COUNT(DISTINCT f.venda_id)
FROM fato_vendas f
JOIN entregas e ON e.venda_id = f.venda_id;</pre><p><b>Como conferir:</b> compare <code>COUNT(*)</code> depois do JOIN com <code>COUNT(DISTINCT venda_id)</code>. Se forem diferentes, houve duplicação e a soma está inflada. A correção é agregar a tabela mais fina <em>antes</em> de juntar.</p>` + DIF('o problema e o teste com <code>COUNT</code> são iguais no <b>Oracle</b>, <b>Postgres</b> e <b>BigQuery</b>: é lógica de modelo, não de dialeto. Nenhum dos três avisa sobre a duplicação.'),
  'Vamos ver como um JOIN pode inflar somas. Junte <code>fato_vendas</code>, <code>dim_produto</code> e <code>entregas</code>. Por <code>categoria</code>, mostre: <code>categoria</code>, <code>vendas</code> (vendas diferentes), <code>linhas_no_join</code> (<code>COUNT(*)</code>) e <code>receita_inflada</code> (soma de <code>valor</code>). Ordene por <code>categoria</code>.',
  'SELECT p.categoria, COUNT(DISTINCT f.venda_id) AS vendas, COUNT(*) AS linhas_no_join, SUM(f.valor) AS receita_inflada FROM fato_vendas f JOIN dim_produto p ON p.produto_sk = f.produto_sk JOIN entregas e ON e.venda_id = f.venda_id GROUP BY p.categoria ORDER BY p.categoria',
  ['Três tabelas: fato_vendas f, dim_produto p e entregas e (e.venda_id = f.venda_id).', 'COUNT(DISTINCT f.venda_id) conta cada venda uma vez; COUNT(*) conta as linhas depois do JOIN. As duas categorias têm mais linhas que vendas.'],
  {ordered: true}),
 XW('dim07', 'ROLLUP simulado: subtotal e total com UNION ALL', 'dw_star', ['fato_vendas', 'dim_produto', 'dim_cliente'],
  `<p>Relatórios pedem o detalhe, o <strong>subtotal</strong> por grupo e o <strong>total geral</strong> na mesma tabela. Bancos com <code>ROLLUP</code> fazem isso num <code>GROUP BY</code>; o SQLite não tem, então empilhamos três agregações com <code>UNION ALL</code>, cada uma num nível:</p>
<pre>SELECT 0 AS nivel, a, b, SUM(x)
  FROM ... GROUP BY a, b
UNION ALL
SELECT 1, a, 'Todas', SUM(x)
  FROM ... GROUP BY a
UNION ALL
SELECT 2, 'Total', 'Todas', SUM(x) FROM ...
ORDER BY 2, 1, 3;</pre><p>Num <code>UNION ALL</code>, o <code>ORDER BY</code> vem só no fim e usa nomes ou posições das colunas.</p>` + DIF('<b>Oracle</b> e <b>Postgres</b> (e BigQuery) fazem tudo com <code>GROUP BY ROLLUP (a, b)</code>; <code>GROUPING(coluna)</code> diz quais linhas são totais. O Postgres também tem <code>CUBE</code> e <code>GROUPING SETS</code>. O <b>SQLite</b> não tem nenhum deles.'),
  'Um relatório de receita com subtotais. Colunas: <code>nivel</code>, <code>categoria</code>, <code>cidade</code>, <code>receita</code>.<br>• nível 0: por categoria e cidade do cliente<br>• nível 1: subtotal da categoria, com cidade <code>\'Todas\'</code><br>• nível 2: total geral, com categoria <code>\'Total geral\'</code> e cidade <code>\'Todas\'</code><br>Ordene por categoria, nível e cidade.',
  "SELECT 0 AS nivel, p.categoria, c.cidade, SUM(f.valor) AS receita FROM fato_vendas f JOIN dim_produto p ON p.produto_sk = f.produto_sk JOIN dim_cliente c ON c.cliente_sk = f.cliente_sk GROUP BY p.categoria, c.cidade UNION ALL SELECT 1, p.categoria, 'Todas', SUM(f.valor) FROM fato_vendas f JOIN dim_produto p ON p.produto_sk = f.produto_sk GROUP BY p.categoria UNION ALL SELECT 2, 'Total geral', 'Todas', SUM(valor) FROM fato_vendas ORDER BY 2, 1, 3",
  ['Três SELECTs com as mesmas 4 colunas, ligados por UNION ALL.', 'ORDER BY 2, 1, 3 no final: categoria, nível, cidade. "Total geral" fica depois de "Periféricos" na ordem alfabética.'],
  {ordered: true, starter: 'SELECT 0 AS nivel, p.categoria, c.cidade, SUM(f.valor) AS receita\nFROM \nGROUP BY p.categoria, c.cidade\nUNION ALL\nSELECT 1, \nUNION ALL\nSELECT 2, \nORDER BY 2, 1, 3'}),
 XWS('dim08', 'SCD tipo 2: fechar a linha antiga e inserir a nova', 'dw_scd', ['dim_cliente_scd'],
  `<p>Dimensões mudam: o cliente se muda de cidade. Na <strong>SCD tipo 2</strong> (<em>slowly changing dimension</em>) não se sobrescreve: guarda-se a história. Cada versão tem <code>valido_de</code>, <code>valido_ate</code> e o marcador <code>atual</code>, e uma <b>nova chave substituta</b>. A mudança tem dois passos:</p>
<pre>UPDATE dim
SET valido_ate = '2025-02-28', atual = 0
WHERE cliente_id = 7 AND atual = 1;
INSERT INTO dim VALUES (novo_sk, 7, ...);</pre><p>A versão aberta usa uma data muito distante (<code>9999-12-31</code>) para facilitar o filtro por intervalo.</p>` + DIF('o <b>Oracle</b> (e Postgres 15+, BigQuery) tem <code>MERGE</code> para fazer os dois passos num comando; o SQLite não. No Oracle a data seria <code>DATE \'9999-12-31\'</code> e o marcador, <code>CHAR(1)</code> ou <code>NUMBER(1)</code>.'),
  'A cliente <b>Ana</b> mudou de Recife para <b>Salvador</b> em 2025-03-01. Guarde o histórico em <code>dim_cliente_scd</code>:<br>1. Feche a linha atual (<code>cliente_sk</code> 1): <code>valido_ate = \'2025-02-28\'</code>, <code>atual = 0</code>.<br>2. Insira a nova: <code>cliente_sk</code> 5, <code>cliente_id</code> 1, <code>Ana</code>, <code>Salvador</code>, de <code>2025-03-01</code> até <code>9999-12-31</code>, <code>atual = 1</code>.',
  `UPDATE dim_cliente_scd SET valido_ate = '2025-02-28', atual = 0 WHERE cliente_sk = 1;
INSERT INTO dim_cliente_scd VALUES (5, 1, 'Ana', 'Salvador', '2025-03-01', '9999-12-31', 1);`,
  'SELECT cliente_sk, cliente_id, cliente, cidade, valido_de, valido_ate, atual FROM dim_cliente_scd ORDER BY cliente_sk',
  ['Um UPDATE na linha cliente_sk = 1 e um INSERT com os 7 valores, na ordem das colunas.', "Ordem: cliente_sk, cliente_id, cliente, cidade, valido_de, valido_ate, atual."],
  {starter: "UPDATE dim_cliente_scd\nSET \nWHERE cliente_sk = 1;\n\nINSERT INTO dim_cliente_scd VALUES ("}),
 XW('dim09', 'Versão certa da dimensão: JOIN por intervalo de datas', 'dw_scd2', ['vendas_brutas', 'dim_cliente_scd'],
  `<p>Com SCD tipo 2, uma venda deve ver a dimensão <em>como era na data da venda</em>. Junte pelo valor natural <b>e</b> pelo intervalo de validade:</p>
<pre>FROM fato f
JOIN dim d ON d.cliente = f.cliente
          AND f.data BETWEEN d.valido_de AND d.valido_ate</pre><p>Sem a condição de data, a Ana casaria com <em>as duas</em> versões e cada venda dela apareceria em dobro (o erro de grão da aula anterior).</p>` + DIF('igual no <b>Oracle</b> e no <b>Postgres</b> com colunas <code>DATE</code> (<code>BETWEEN</code> inclui os dois limites). Por isso muita gente usa <code>valido_ate</code> exclusivo (<code>f.data &gt;= valido_de AND f.data &lt; valido_ate</code>) e evita erro com horas em <code>TIMESTAMP</code>.'),
  'Onde cada cliente morava <b>na data da compra</b>? Junte <code>vendas_brutas</code> a <code>dim_cliente_scd</code> pelo nome e pelas datas de validade. Colunas: <code>cidade</code>, <code>receita</code> (soma de <code>valor</code>). Ordene por <code>cidade</code>.',
  'SELECT d.cidade, SUM(v.valor) AS receita FROM vendas_brutas v JOIN dim_cliente_scd d ON d.cliente = v.cliente AND v.data BETWEEN d.valido_de AND d.valido_ate GROUP BY d.cidade ORDER BY d.cidade',
  ['ON d.cliente = v.cliente AND v.data BETWEEN d.valido_de AND d.valido_ate.', 'Os pedidos da Ana até fevereiro contam em Recife; o de março, em Salvador.'],
  {ordered: true, starter: 'SELECT d.cidade, SUM(v.valor) AS receita\nFROM vendas_brutas v\nJOIN dim_cliente_scd d ON \nGROUP BY \nORDER BY '}),
 XW('dim10', 'Checagens do modelo: órfãos, duplicatas e chaves nulas', 'dw_bad', ['fato_vendas', 'dim_cliente', 'dim_produto'],
  `<p>Antes de confiar no modelo, rode checagens de qualidade. As três clássicas:</p>
<ul><li><b>Fato órfão</b>: chave que não existe na dimensão. <code>LEFT JOIN</code> a partir do fato e <code>WHERE dim.chave IS NULL</code>.</li><li><b>Chave duplicada</b> na dimensão: <code>GROUP BY chave HAVING COUNT(*) &gt; 1</code>.</li><li><b>Chave nula</b> no fato: <code>WHERE chave IS NULL</code>.</li></ul>
<pre>SELECT COUNT(*) FROM fato f
LEFT JOIN dim d ON d.sk = f.sk
WHERE d.sk IS NULL
  AND f.sk IS NOT NULL;</pre><p>Separe o nulo do órfão: um <code>NULL</code> nunca casa no JOIN e apareceria como órfão por engano.</p>` + DIF('no <b>Oracle</b> e no <b>Postgres</b> o ideal é impedir o defeito com <code>PRIMARY KEY</code>, <code>NOT NULL</code> e <code>FOREIGN KEY</code>. No <b>BigQuery</b> essas restrições não são impostas, então essas checagens viram rotina de teste do pipeline. Atenção: no Oracle, uma string vazia <code>\'\'</code> também vira <code>NULL</code>.'),
  'Vamos procurar erros nos dados. Colunas: <code>checagem</code>, <code>problemas</code> (a quantidade). São 4 linhas, com estes textos em <code>checagem</code>:<br>• <code>\'fatos sem cliente\'</code> e <code>\'fatos sem produto\'</code>: chave preenchida que não existe na dimensão<br>• <code>\'chaves nulas no fato\'</code>: cliente ou produto vazio<br>• <code>\'chaves duplicadas em dim_produto\'</code>: quantas chaves se repetem',
  "SELECT 'fatos sem cliente' AS checagem, COUNT(*) AS problemas FROM fato_vendas f LEFT JOIN dim_cliente c ON c.cliente_sk = f.cliente_sk WHERE c.cliente_sk IS NULL AND f.cliente_sk IS NOT NULL UNION ALL SELECT 'fatos sem produto', COUNT(*) FROM fato_vendas f LEFT JOIN dim_produto p ON p.produto_sk = f.produto_sk WHERE p.produto_sk IS NULL AND f.produto_sk IS NOT NULL UNION ALL SELECT 'chaves nulas no fato', COUNT(*) FROM fato_vendas WHERE cliente_sk IS NULL OR produto_sk IS NULL UNION ALL SELECT 'chaves duplicadas em dim_produto', COUNT(*) FROM (SELECT produto_sk FROM dim_produto GROUP BY produto_sk HAVING COUNT(*) > 1)",
  ['Quatro SELECTs com UNION ALL, cada um com um texto fixo e um COUNT(*).', 'Órfão: LEFT JOIN do fato na dimensão, WHERE dim.chave IS NULL AND fato.chave IS NOT NULL. Duplicata: subconsulta com GROUP BY ... HAVING COUNT(*) > 1.'],
  {starter: "SELECT 'fatos sem cliente' AS checagem, COUNT(*) AS problemas\nFROM fato_vendas f\nLEFT JOIN dim_cliente c ON \nWHERE \nUNION ALL\nSELECT 'fatos sem produto', \nUNION ALL\n"})
]};

TRACKS.push(XA, XB, XC, XD, XQ, CTE, DIM);

/* ───────── Fase 1 · Alias (AS) e COUNT: exercícios do mesmo assunto juntos num só item (campo `lesson`) ─────────
   xa10 ("Alias e cálculo") e xa11 ("COUNT") já existiam: saem do treino e viram uma parte de cada lição (ids mantidos,
   o progresso salvo continua valendo). O roadmap.js põe as duas lições na trilha da Fase 1, antes da revisão. */
const XL = (id, lesson, title, theory, tables, o) => ({id, title, kind: 'query', dataset: 'cinema', ordered: false, lesson, tables, theory, starter: 'SELECT ', ...o});
const XA_PULL = (id, o) => Object.assign(XA.items.splice(XA.items.findIndex(i => i.id === id), 1)[0], o);

const ALIAS_T = 'Alias (AS): nomear colunas e tabelas';
const ALIAS_TH = `<p>Um <strong>alias</strong> é um apelido: dá outro nome a uma coluna, a uma conta ou a uma tabela, só dentro daquele comando. Nada muda no banco.</p>
<pre>SELECT titulo AS filme,
       duracao_min / 60.0 AS horas
FROM filmes AS f;</pre>
<ul><li>Em coluna e em conta, <code>AS nome</code> define o nome da coluna no resultado.</li><li>Em tabela, o alias abrevia: <code>f.titulo</code>.</li><li>Nome com espaço, acento ou símbolo vai entre <strong>aspas duplas</strong>: <code>AS "Duração (min)"</code>.</li><li>O <code>ORDER BY</code> enxerga o alias da coluna; o <code>WHERE</code> ainda não: repita a conta nele.</li></ul>`
  + DIF('no <b>Oracle</b>, o alias de <em>tabela</em> não aceita <code>AS</code> (<code>FROM filmes f</code>); o de coluna aceita. Sem aspas, o Oracle mostra o nome em MAIÚSCULAS e o Postgres em minúsculas; com aspas duplas os dois guardam o que você escreveu. Aspas simples em alias só funcionam no SQLite. Nos dois, o <code>WHERE</code> não enxerga alias de coluna (o SQLite deixa passar, mas não conte com isso) e o <code>ORDER BY</code> enxerga. O <code>GROUP BY</code> aceita alias no Postgres, mas não no Oracle (antes do 23ai).');
const ALIAS_ITEMS = [
 XL('al1', 'Alias', ALIAS_T, ALIAS_TH, ['filmes'], {
  challenge: 'Vamos trocar o nome de duas colunas. Para todos os filmes, mostre o título numa coluna <code>filme</code> e o diretor numa coluna <code>direcao</code>.',
  solution: 'SELECT titulo AS filme, diretor AS direcao FROM filmes', starter: 'SELECT titulo AS , \nFROM filmes',
  hints: ['Depois de cada coluna: AS e o novo nome.', 'SELECT titulo AS filme, diretor AS direcao.'],
  how: OL('<code>titulo AS filme</code> troca só o nome da coluna no resultado.', 'O mesmo vale para <code>diretor AS direcao</code>.', 'A tabela <code>filmes</code> continua com os nomes de sempre.')}),
 XA_PULL('xa10', {title: ALIAS_T, lesson: 'Alias', theory: ALIAS_TH,
  how: OL('<code>preco * 0.9</code> calcula o preço com 10% de desconto em cada linha.', '<code>AS preco_com_desconto</code> dá nome à coluna calculada; sem ele, o título seria a própria conta.')}),
 XL('al3', 'Alias', ALIAS_T, ALIAS_TH, ['filmes'], {
  challenge: 'Dê à tabela <code>filmes</code> o alias <code>f</code> e liste <code>titulo</code> e <code>ano</code> dos filmes de <b>2010 em diante</b>, escrevendo <code>f.</code> antes de cada coluna.',
  solution: 'SELECT f.titulo, f.ano FROM filmes AS f WHERE f.ano >= 2010', starter: 'SELECT f.titulo, \nFROM filmes AS \nWHERE ',
  hints: ['FROM filmes AS f; depois use f.coluna em todo o comando.', 'WHERE f.ano >= 2010.'],
  how: OL('<code>FROM filmes AS f</code> dá o apelido <code>f</code> à tabela.', 'Daí em diante, <code>f.titulo</code> e <code>f.ano</code> dizem de qual tabela vem cada coluna, útil quando há JOIN.', 'No Oracle, escreva <code>filmes f</code>, sem o AS.')}),
 XL('al4', 'Alias', ALIAS_T, ALIAS_TH, ['filmes'], {
  challenge: 'Mostre <code>titulo</code> como <code>Título do filme</code> e <code>duracao_min</code> como <code>Duração (min)</code>, com <b>esses nomes exatos</b> (maiúsculas, acento, espaço e parênteses).',
  solution: 'SELECT titulo AS "Título do filme", duracao_min AS "Duração (min)" FROM filmes', starter: 'SELECT titulo AS "", \nFROM filmes',
  hints: ['Nome com espaço precisa de aspas duplas, não simples.', 'AS "Título do filme", AS "Duração (min)".'],
  how: OL('Espaços, acentos e parênteses só cabem num alias entre <b>aspas duplas</b>.', 'As aspas guardam o nome exatamente como escrito, inclusive as maiúsculas.', 'Aspas simples servem para texto (valores), não para nomes.')}),
 XL('al5', 'Alias', ALIAS_T, ALIAS_TH, ['filmes'], {ordered: true,
  challenge: 'Mostre <code>titulo</code> e <code>horas</code> (duração em horas, <code>ROUND(duracao_min / 60.0, 1)</code>) só dos filmes com <b>mais de 2 horas</b>, do mais longo ao mais curto; empates por título. Use o alias no <code>ORDER BY</code> e repita a conta no <code>WHERE</code>.',
  solution: 'SELECT titulo, ROUND(duracao_min / 60.0, 1) AS horas FROM filmes WHERE duracao_min / 60.0 > 2 ORDER BY horas DESC, titulo',
  starter: 'SELECT titulo, \nFROM filmes\nWHERE \nORDER BY ',
  hints: ['No WHERE, escreva a conta de novo: duracao_min / 60.0 > 2.', 'ORDER BY horas DESC, titulo.'],
  how: OL('O <code>WHERE</code> roda antes do <code>SELECT</code>: o alias <code>horas</code> ainda não existe, então repita a conta.', 'O <code>SELECT</code> cria <code>horas</code>.', 'O <code>ORDER BY</code> roda por último e já enxerga o alias.')})
];

const COUNT_T = 'COUNT: contar linhas e valores';
const COUNT_TH = `<p><code>COUNT</code> conta linhas ou valores e devolve um número só.</p>
<pre>SELECT COUNT(*),
       COUNT(col),
       COUNT(DISTINCT col)
FROM tabela;</pre>
<ul><li><code>COUNT(*)</code> conta todas as linhas, mesmo as que têm NULL.</li><li><code>COUNT(coluna)</code> pula as linhas em que a coluna é NULL.</li><li><code>COUNT(DISTINCT coluna)</code> conta cada valor uma vez.</li><li>O <code>WHERE</code> filtra antes de contar.</li><li>Para contar só o que atende a uma condição: <code>COUNT(CASE WHEN condição THEN 1 END)</code>; o <code>CASE</code> devolve NULL no resto, e o COUNT ignora NULL.</li></ul>`
  + DIF('nos dois, <code>COUNT</code> ignora NULL (menos o <code>COUNT(*)</code>) e devolve 0 em tabela vazia. O Postgres também tem <code>COUNT(*) FILTER (WHERE condição)</code>, que o Oracle não tem; <code>COUNT(CASE WHEN ...)</code> funciona nos dois. Sem alias, a coluna se chama <code>count</code> no Postgres e <code>COUNT(*)</code> no Oracle: use <code>AS</code>.');
const COUNT_ITEMS = [
 XA_PULL('xa11', {title: COUNT_T, lesson: 'COUNT', theory: COUNT_TH,
  how: OL('<code>COUNT(*)</code> conta as linhas da tabela <code>clientes</code>.', '<code>AS total_clientes</code> dá nome ao número.')}),
 XL('ct1', 'COUNT', COUNT_T, COUNT_TH, ['filmes'], {
  challenge: 'Quantos filmes foram lançados a partir de <b>2010</b> (inclusive)? Devolva uma coluna chamada <code>lancados_desde_2010</code>.',
  solution: 'SELECT COUNT(*) AS lancados_desde_2010 FROM filmes WHERE ano >= 2010', starter: 'SELECT COUNT(*) AS \nFROM filmes\nWHERE ',
  hints: ['O WHERE filtra as linhas antes de o COUNT contar.', 'WHERE ano >= 2010.'],
  how: OL('<code>WHERE ano &gt;= 2010</code> deixa só os filmes recentes.', '<code>COUNT(*)</code> conta o que sobrou: um número só.')}),
 XL('ct2', 'COUNT', COUNT_T, COUNT_TH, ['bilheteria'], {
  challenge: 'Nem todo registro de <code>bilheteria</code> tem venda no exterior. Numa linha só, conte: <code>linhas</code> (todos os registros) e <code>com_venda_exterior</code> (os que têm <code>vendas_internacional</code> preenchida).',
  solution: 'SELECT COUNT(*) AS linhas, COUNT(vendas_internacional) AS com_venda_exterior FROM bilheteria', starter: 'SELECT  AS linhas,  AS com_venda_exterior\nFROM bilheteria',
  hints: ['COUNT(coluna) não conta as linhas em que a coluna é NULL.', 'COUNT(vendas_internacional).'],
  how: OL('<code>COUNT(*)</code> conta as 10 linhas, com ou sem NULL.', '<code>COUNT(vendas_internacional)</code> pula o NULL de um filme e conta 9.', 'A diferença entre os dois mostra quantos valores faltam.')}),
 XL('ct3', 'COUNT', COUNT_T, COUNT_TH, ['filmes'], {
  challenge: 'Quantos <b>anos de lançamento diferentes</b> aparecem em <code>filmes</code>? Coluna <code>anos_diferentes</code>.',
  solution: 'SELECT COUNT(DISTINCT ano) AS anos_diferentes FROM filmes', starter: 'SELECT COUNT() AS anos_diferentes\nFROM filmes',
  hints: ['Há 11 filmes, mas anos se repetem (2019 aparece duas vezes).', 'COUNT(DISTINCT ano).'],
  how: OL('<code>COUNT(ano)</code> contaria 11 anos, com repetições.', '<code>COUNT(DISTINCT ano)</code> conta cada ano uma vez: 10.')}),
 XL('ct4', 'COUNT', COUNT_T, COUNT_TH, ['filmes'], {
  challenge: 'Um resumo de <code>filmes</code> numa linha só. Colunas: <code>total_filmes</code> (quantos filmes), <code>diretores</code> (quantos diretores diferentes) e <code>anos</code> (quantos anos diferentes).',
  solution: 'SELECT COUNT(*) AS total_filmes, COUNT(DISTINCT diretor) AS diretores, COUNT(DISTINCT ano) AS anos FROM filmes', starter: 'SELECT  AS total_filmes,\n        AS diretores,\n        AS anos\nFROM filmes',
  hints: ['Três contagens separadas por vírgula, cada uma com o seu AS.', 'COUNT(*), COUNT(DISTINCT diretor), COUNT(DISTINCT ano).'],
  how: OL('Cada <code>COUNT</code> calcula sobre as mesmas linhas.', 'O alias dá nome a cada número, e o resultado é uma linha só.')}),
 XL('ct5', 'COUNT', COUNT_T, COUNT_TH, ['filmes'], {
  challenge: 'Numa linha só, mostre <code>recentes</code> (filmes de 2010 em diante) e <code>antigos</code> (filmes de antes de 2010), contando <b>sem usar WHERE</b>.',
  solution: 'SELECT COUNT(CASE WHEN ano >= 2010 THEN 1 END) AS recentes, COUNT(CASE WHEN ano < 2010 THEN 1 END) AS antigos FROM filmes', starter: 'SELECT COUNT(CASE WHEN  THEN 1 END) AS recentes,\n       COUNT(CASE WHEN  THEN 1 END) AS antigos\nFROM filmes',
  hints: ['CASE WHEN condição THEN 1 END devolve 1 quando vale e NULL quando não vale.', 'COUNT(CASE WHEN ano >= 2010 THEN 1 END).'],
  how: OL('<code>CASE WHEN ano &gt;= 2010 THEN 1 END</code> vira 1 para filme recente e NULL para os outros.', '<code>COUNT</code> ignora NULL, então conta só os recentes.', 'A segunda contagem faz o mesmo com a condição oposta: duas contagens na mesma linha, sem WHERE.')})
];
