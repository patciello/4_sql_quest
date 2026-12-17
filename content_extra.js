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
  theory: `<p><b>Revise:</b> ${rev}</p>`, challenge, solution, check, starter: o.starter || '', hints, ...(o.mustFail ? {mustFail: o.mustFail} : {})
});

/* ───────── Treino 1 · consultas básicas (16) ───────── */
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
   'Mostre <code>nome</code> e o preço com <b>10% de desconto</b> na coluna <code>preco_com_desconto</code>.',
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
   'Liste <code>produto</code> (nome) e <code>quantidade</code> dos itens do <b>pedido 1</b>.',
   'SELECT p.nome AS produto, i.quantidade FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id WHERE i.pedido_id = 1',
   ['itens_pedido.produto_id = produtos.id.']),
 X('xb02', 'JOIN com 3 tabelas', 'loja', XT_LOJA, 'Encadeie vários <code>JOIN</code> na ordem do relacionamento.',
   "Para pedidos <b>'entregue'</b>, liste <code>cliente</code>, <code>produto</code> e <code>quantidade</code>.",
   "SELECT c.nome AS cliente, pr.nome AS produto, i.quantidade FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue'",
   ['pedidos → clientes e pedidos → itens_pedido → produtos.']),
 X('xb03', 'LEFT JOIN + IS NULL', 'loja', ['clientes', 'pedidos'], '<code>LEFT JOIN</code> mantém quem não tem par; esses ficam com NULL.',
   'Liste o <code>nome</code> dos clientes que <b>nunca fizeram pedido</b>.',
   'SELECT c.nome FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.id IS NULL', ['LEFT JOIN e filtre p.id IS NULL.']),
 X('xb04', 'COUNT com LEFT JOIN', 'loja', ['clientes', 'pedidos'], '<code>COUNT(coluna)</code> ignora NULL; <code>COUNT(*)</code> não.',
   'Para <b>todos</b> os clientes, mostre <code>cliente</code> e <code>total_pedidos</code> (quem não tem pedido aparece com 0).',
   'SELECT c.nome AS cliente, COUNT(p.id) AS total_pedidos FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id, c.nome',
   ['Use COUNT(p.id), não COUNT(*).']),
 X('xb05', 'GROUP BY com várias métricas', 'loja', ['produtos'], 'Várias agregações no mesmo <code>GROUP BY</code>.',
   'Por <code>categoria</code>, mostre <code>qtd_produtos</code> e <code>preco_medio</code>.',
   'SELECT categoria, COUNT(*) AS qtd_produtos, AVG(preco) AS preco_medio FROM produtos GROUP BY categoria', ['COUNT(*) e AVG(preco).']),
 X('xb06', 'SUM de uma expressão', 'loja', ['itens_pedido', 'produtos'], 'Dentro de <code>SUM</code> cabe uma conta: <code>SUM(preco * quantidade)</code>.',
   'Mostre o <code>total</code> de cada pedido (<code>pedido_id</code>), somando preço × quantidade dos itens.',
   'SELECT i.pedido_id, SUM(pr.preco * i.quantidade) AS total FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id GROUP BY i.pedido_id',
   ['JOIN itens_pedido com produtos e agrupe por pedido_id.']),
 X('xb07', 'HAVING', 'loja', ['produtos'], '<code>HAVING</code> filtra grupos depois do <code>GROUP BY</code>.',
   'Liste as <code>categoria</code> cujo <b>preço médio passa de 500</b>, com a coluna <code>media</code>.',
   'SELECT categoria, AVG(preco) AS media FROM produtos GROUP BY categoria HAVING AVG(preco) > 500', ['HAVING AVG(preco) > 500.']),
 X('xb08', 'Faturamento por estado', 'loja', XT_LOJA, 'Junte tudo, filtre linhas com <code>WHERE</code>, depois agrupe.',
   "Considerando só pedidos <b>'entregue'</b>, mostre <code>estado</code> e <code>faturamento</code> (soma de preço × quantidade).",
   "SELECT c.estado, SUM(pr.preco * i.quantidade) AS faturamento FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY c.estado",
   ['Quatro tabelas no JOIN; WHERE antes do GROUP BY.']),
 X('xb09', 'MAX por grupo', 'loja', ['produtos'], '<code>MAX</code> e <code>MIN</code> também funcionam com <code>GROUP BY</code>.',
   'Mostre o <code>preco_maximo</code> de cada <code>categoria</code>.',
   'SELECT categoria, MAX(preco) AS preco_maximo FROM produtos GROUP BY categoria', ['MAX(preco) AS preco_maximo.']),
 X('xb10', 'Join para achar origem', 'loja', XT_LOJA, 'Para saber "quais X estão em Y", ligue as tabelas e filtre.',
   "Quais <code>nome</code> de produtos aparecem em pedidos <b>'cancelado'</b>?",
   "SELECT pr.nome FROM pedidos pe JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'cancelado'",
   ['pedidos → itens_pedido → produtos.']),
 X('xb11', 'JOIN no RH', 'rh', XT_RH, 'A chave estrangeira <code>departamento_id</code> aponta para <code>departamentos.id</code>.',
   'Liste <code>nome</code> e <code>departamento</code> (nome do departamento) dos funcionários, por nome.',
   'SELECT f.nome, d.nome AS departamento FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id ORDER BY f.nome',
   ['INNER JOIN deixa de fora quem não tem departamento.'], {ordered: true}),
 X('xb12', 'COALESCE', 'rh', XT_RH, '<code>COALESCE(a, b)</code> devolve o primeiro valor não nulo.',
   "Liste <code>nome</code> e <code>departamento</code> de <b>todos</b> os funcionários; sem departamento, mostre <b>'Sem departamento'</b>. Ordene por nome.",
   "SELECT f.nome, COALESCE(d.nome, 'Sem departamento') AS departamento FROM funcionarios f LEFT JOIN departamentos d ON d.id = f.departamento_id ORDER BY f.nome",
   ['LEFT JOIN + COALESCE.'], {ordered: true}),
 X('xb13', 'Departamento vazio', 'rh', XT_RH, 'Parta da tabela "pai" com <code>LEFT JOIN</code> e procure o NULL.',
   'Quais <code>nome</code> de departamentos <b>não têm nenhum funcionário</b>?',
   'SELECT d.nome FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id WHERE f.id IS NULL', ['departamentos LEFT JOIN funcionarios.']),
 X('xb14', 'Média por departamento', 'rh', XT_RH, 'Agrupe pela chave e pelo nome para evitar ambiguidade.',
   'Por departamento: <code>departamento</code>, <code>total</code> de funcionários e <code>media</code> salarial.',
   'SELECT d.nome AS departamento, COUNT(*) AS total, AVG(f.salario) AS media FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id GROUP BY d.id, d.nome',
   ['JOIN e GROUP BY d.id, d.nome.']),
 X('xb15', 'Self join', 'rh', ['funcionarios'], 'Uma tabela pode se juntar a ela mesma usando dois aliases.',
   'Liste <code>funcionario</code> e <code>gerente</code> (nome do gerente) de quem tem gerente.',
   'SELECT f.nome AS funcionario, g.nome AS gerente FROM funcionarios f JOIN funcionarios g ON g.id = f.gerente_id', ['funcionarios f JOIN funcionarios g ON g.id = f.gerente_id.']),
 X('xb16', 'HAVING com COUNT', 'rh', XT_RH, 'Filtre grupos pelo tamanho com <code>HAVING COUNT(*)</code>.',
   'Liste <code>departamento</code> e <code>total</code> dos departamentos com <b>mais de 3 funcionários</b>.',
   'SELECT d.nome AS departamento, COUNT(*) AS total FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id GROUP BY d.id, d.nome HAVING COUNT(*) > 3', ['HAVING COUNT(*) > 3.']),
 X('xb17', 'Ranking com JOIN', 'cinema', XT_CINE, 'Junte e ordene por duas colunas para desempatar.',
   'Liste <code>titulo</code> e <code>nota</code>, da maior nota para a menor; empates por título.',
   'SELECT f.titulo, b.nota FROM filmes f JOIN bilheteria b ON b.filme_id = f.id ORDER BY b.nota DESC, f.titulo', ['filmes.id = bilheteria.filme_id.'], {ordered: true}),
 X('xb18', 'NULL em soma', 'cinema', XT_CINE, 'Qualquer conta com NULL vira NULL; trate com <code>COALESCE(col, 0)</code>.',
   'Mostre <code>titulo</code> e <code>total</code> (nacional + internacional, NULL contando como 0), do maior para o menor.',
   'SELECT f.titulo, b.vendas_nacional + COALESCE(b.vendas_internacional, 0) AS total FROM filmes f JOIN bilheteria b ON b.filme_id = f.id ORDER BY total DESC', ['COALESCE(b.vendas_internacional, 0).'], {ordered: true})
]};

/* ───────── Treino 3 · alterar dados e estruturas (9) ───────── */
const XC = {id: 'xc', group: 'Treino extra', icon: '✏️', title: 'Treino: INSERT, UPDATE, DELETE e DDL', tables: XT_LOJA, items: [
 XS('xc01', 'INSERT de uma linha', 'loja', ['clientes'], '<code>INSERT INTO tabela VALUES (...)</code> na ordem das colunas.',
   "Insira o cliente <b>(7, 'Gabi Nunes', 'Recife', 'PE')</b>.",
   "INSERT INTO clientes VALUES (7, 'Gabi Nunes', 'Recife', 'PE');", 'SELECT * FROM clientes WHERE id = 7',
   ['Quatro valores: id, nome, cidade, estado.'], {starter: 'INSERT INTO clientes VALUES ();'}),
 XS('xc02', 'INSERT de várias linhas', 'loja', ['produtos'], 'Separe as linhas por vírgula em um único <code>INSERT</code>.',
   "Insira dois produtos: <b>(8, 'Headset', 'Periféricos', 300)</b> e <b>(9, 'Hub USB', 'Periféricos', 90)</b>.",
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
   "Remova o pedido <b>cancelado</b> (id 3) e os itens dele.",
   'DELETE FROM itens_pedido WHERE pedido_id = 3; DELETE FROM pedidos WHERE id = 3;',
   'SELECT (SELECT COUNT(*) FROM pedidos) AS pedidos, (SELECT COUNT(*) FROM itens_pedido) AS itens',
   ['A FK impede apagar o pedido enquanto houver itens.']),
 XS('xc06', 'CREATE TABLE com CHECK', 'loja', ['produtos'], 'Restrições: <code>NOT NULL</code>, <code>REFERENCES</code> (FK) e <code>CHECK</code>.',
   'Crie <code>avaliacoes</code>: <code>id</code> INTEGER PK; <code>produto_id</code> INTEGER NOT NULL (FK para produtos); <code>nota</code> INTEGER NOT NULL com <b>CHECK entre 1 e 5</b>.',
   'CREATE TABLE avaliacoes (id INTEGER PRIMARY KEY, produto_id INTEGER NOT NULL REFERENCES produtos(id), nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5));',
   STRUCT('avaliacoes'), ['CHECK (nota BETWEEN 1 AND 5).'],
   {starter: 'CREATE TABLE avaliacoes (\n  \n);', mustFail: ['INSERT INTO avaliacoes VALUES (1, 999, 5);', 'INSERT INTO avaliacoes VALUES (1, 1, 9);']}),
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
   "Liste o <code>nome</code> dos clientes que têm algum pedido <b>'cancelado'</b>.",
   "SELECT nome FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos WHERE status = 'cancelado')", ['Subquery em pedidos devolvendo cliente_id.']),
 X('xd03', 'NOT EXISTS', 'loja', ['clientes', 'pedidos'], '<code>EXISTS</code> / <code>NOT EXISTS</code> testam se a subquery devolve alguma linha.',
   'Use <code>NOT EXISTS</code> para listar o <code>nome</code> dos clientes <b>sem pedidos</b>.',
   'SELECT c.nome FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id)', ['A subquery referencia c.id (correlacionada).']),
 X('xd04', 'EXISTS', 'loja', ['clientes', 'pedidos'], '<code>EXISTS</code> para em quanto acha a primeira linha.',
   "Liste o <code>nome</code> dos clientes com <b>pelo menos um pedido pendente</b>.",
   "SELECT c.nome FROM clientes c WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status = 'pendente')", ['EXISTS (SELECT 1 FROM pedidos ... AND status = ...).']),
 X('xd05', 'CASE WHEN', 'loja', ['produtos'], '<code>CASE WHEN cond THEN a ... ELSE b END</code> cria uma coluna condicional.',
   "Classifique cada produto em <code>faixa</code>: <b>'barato'</b> (&lt; 200), <b>'medio'</b> (200 a 999,99) ou <b>'caro'</b> (≥ 1000). Colunas: <code>nome</code>, <code>faixa</code>.",
   "SELECT nome, CASE WHEN preco < 200 THEN 'barato' WHEN preco < 1000 THEN 'medio' ELSE 'caro' END AS faixa FROM produtos", ['As condições são avaliadas de cima para baixo.']),
 X('xd06', 'CASE com GROUP BY', 'loja', ['produtos'], 'O mesmo <code>CASE</code> pode ser agrupado para contar por faixa.',
   'Conte quantos produtos há em cada <code>faixa</code> (mesmas regras do exercício anterior): colunas <code>faixa</code> e <code>qtd</code>.',
   "SELECT CASE WHEN preco < 200 THEN 'barato' WHEN preco < 1000 THEN 'medio' ELSE 'caro' END AS faixa, COUNT(*) AS qtd FROM produtos GROUP BY faixa", ['No SQLite, GROUP BY aceita o alias faixa.']),
 X('xd07', 'CTE (WITH)', 'loja', XT_LOJA, '<code>WITH nome AS (consulta)</code> dá nome a um passo intermediário.',
   "Com pedidos <b>'entregue'</b>, calcule o total gasto por cliente e liste (<code>nome</code>, <code>total</code>) só quem gastou <b>acima da média</b> desses totais.",
   "WITH t AS (SELECT c.nome, SUM(pr.preco * i.quantidade) AS total FROM clientes c JOIN pedidos pe ON pe.cliente_id = c.id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY c.id, c.nome) SELECT nome, total FROM t WHERE total > (SELECT AVG(total) FROM t)",
   ['Primeiro a CTE com o total por cliente; depois compare com AVG(total) da própria CTE.'], {starter: 'WITH t AS (\n  SELECT \n)\nSELECT nome, total FROM t\nWHERE '}),
 X('xd08', 'RANK', 'rh', ['funcionarios'], '<code>RANK() OVER (ORDER BY ...)</code> numera com empates repetindo a posição.',
   'Liste <code>nome</code>, <code>salario</code> e <code>posicao</code> (RANK por salário decrescente), ordenado por posição e nome.',
   'SELECT nome, salario, RANK() OVER (ORDER BY salario DESC) AS posicao FROM funcionarios ORDER BY posicao, nome', ['RANK() OVER (ORDER BY salario DESC).'], {ordered: true}),
 X('xd09', 'Janela com PARTITION BY', 'rh', ['funcionarios'], '<code>AVG(col) OVER (PARTITION BY g)</code> mostra o resumo do grupo em cada linha.',
   'Mostre <code>nome</code>, <code>departamento_id</code>, <code>salario</code> e <code>media_dep</code> (média salarial do próprio departamento) de todos os funcionários.',
   'SELECT nome, departamento_id, salario, AVG(salario) OVER (PARTITION BY departamento_id) AS media_dep FROM funcionarios', ['AVG(salario) OVER (PARTITION BY departamento_id).']),
 X('xd10', 'Soma acumulada', 'loja', XT_LOJA, '<code>SUM(x) OVER (ORDER BY y)</code> gera total acumulado.',
   "Para pedidos <b>'entregue'</b>, mostre <code>pedido_id</code>, <code>total</code> e <code>acumulado</code> (soma corrida por id), ordenado por pedido_id.",
   "WITH t AS (SELECT pe.id AS pedido_id, SUM(pr.preco * i.quantidade) AS total FROM pedidos pe JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY pe.id) SELECT pedido_id, total, SUM(total) OVER (ORDER BY pedido_id) AS acumulado FROM t ORDER BY pedido_id",
   ['CTE com o total por pedido; depois SUM(total) OVER (ORDER BY pedido_id).'], {ordered: true}),
 X('xd11', 'EXCEPT', 'loja', ['clientes', 'pedidos'], '<code>A EXCEPT B</code> devolve o que está em A e não está em B.',
   "Use <code>EXCEPT</code> para listar o <code>id</code> dos clientes que <b>nunca tiveram pedido 'entregue'</b>.",
   "SELECT id FROM clientes EXCEPT SELECT cliente_id FROM pedidos WHERE status = 'entregue'", ['Todos os clientes menos os que têm pedido entregue.']),
 X('xd12', 'INTERSECT', 'loja', ['pedidos'], '<code>A INTERSECT B</code> devolve só o que está nos dois.',
   "Use <code>INTERSECT</code> para achar o <code>cliente_id</code> de quem tem pedido <b>'entregue' e também 'pendente'</b>.",
   "SELECT cliente_id FROM pedidos WHERE status = 'entregue' INTERSECT SELECT cliente_id FROM pedidos WHERE status = 'pendente'", ['Duas consultas sobre pedidos, uma por status.']),
 X('xd13', 'UNION ALL', 'loja', ['clientes', 'produtos'], '<code>UNION ALL</code> empilha resultados com as mesmas colunas, sem remover repetidos.',
   "Empilhe: clientes da <b>BA</b> com <code>tipo</code> = <b>'cliente'</b> e produtos da categoria <b>'Móveis'</b> com <code>tipo</code> = <b>'produto'</b>. Colunas: <code>tipo</code>, <code>nome</code>.",
   "SELECT 'cliente' AS tipo, nome FROM clientes WHERE estado = 'BA' UNION ALL SELECT 'produto', nome FROM produtos WHERE categoria = 'Móveis'", ['Os nomes de coluna vêm do primeiro SELECT.']),
 X('xd14', 'Subquery correlacionada', 'rh', ['funcionarios'], 'A subquery pode usar colunas da consulta de fora.',
   'Liste <code>nome</code> e <code>salario</code> de quem ganha <b>mais que a média do próprio departamento</b>.',
   'SELECT f.nome, f.salario FROM funcionarios f WHERE f.salario > (SELECT AVG(salario) FROM funcionarios WHERE departamento_id = f.departamento_id)', ['Compare com AVG(salario) do mesmo departamento_id.']),
 X('xd15', 'Acima da média', 'cinema', XT_CINE, 'Subquery escalar sobre outra tabela.',
   'Liste <code>titulo</code> e <code>nota</code> dos filmes com <b>nota acima da média</b> de todas as notas.',
   'SELECT f.titulo, b.nota FROM filmes f JOIN bilheteria b ON b.filme_id = f.id WHERE b.nota > (SELECT AVG(nota) FROM bilheteria)', ['AVG(nota) ignora NULL.']),
 X('xd16', 'Maior por grupo', 'cinema', ['filmes'], 'Para "o maior de cada grupo", use <code>RANK() OVER (PARTITION BY ...)</code> e filtre.',
   'Para cada <code>diretor</code>, mostre o <b>filme mais longo</b>: colunas <code>diretor</code>, <code>titulo</code>, <code>duracao_min</code>.',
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
  'Mostre <code>nome</code>, <code>preco</code> e <code>total_geral</code>: a soma dos preços de <b>todos</b> os produtos, repetida em cada linha.',
  'SELECT nome, preco, SUM(preco) OVER () AS total_geral FROM produtos',
  ['SUM(preco) OVER () não precisa de GROUP BY.', 'Cada linha continua aparecendo: são 7 produtos, 7 linhas.']),
 XW('wf02', 'PARTITION BY: um grupo, sem colapsar', 'rh', ['funcionarios'],
  `<p><code>PARTITION BY</code> divide a janela em grupos. A função roda dentro de cada grupo e todas as linhas continuam na resposta.</p>
<pre>SELECT nome, departamento_id,
  AVG(salario) OVER (PARTITION BY departamento_id) AS media_dep
FROM funcionarios;</pre><p>O <code>WHERE</code> roda <em>antes</em> da janela: as linhas filtradas nem entram no cálculo.</p>` + DIF('igual nos dois. No Oracle, <code>NULL</code> forma o seu próprio grupo na partição, como no Postgres.'),
  'Dos funcionários dos departamentos <b>10 e 30</b>, mostre <code>nome</code>, <code>salario</code> e <code>diferenca</code>: quanto falta para o <b>maior salário do próprio departamento</b>.',
  'SELECT nome, salario, MAX(salario) OVER (PARTITION BY departamento_id) - salario AS diferenca FROM funcionarios WHERE departamento_id IN (10, 30)',
  ['MAX(salario) OVER (PARTITION BY departamento_id) é o maior do grupo.', 'Subtraia o salário da própria linha.']),
 XW('wf03', 'ROW_NUMBER: numerar dentro do grupo', 'loja', ['pedidos'],
  `<p><code>ROW_NUMBER()</code> numera as linhas 1, 2, 3... segundo o <code>ORDER BY</code> dentro do <code>OVER</code>. Nunca repete número; com <code>PARTITION BY</code> a contagem recomeça em cada grupo.</p>
<pre>ROW_NUMBER() OVER (PARTITION BY grupo ORDER BY data)</pre>` + DIF('igual nos dois. O <code>ORDER BY</code> dentro do <code>OVER</code> não ordena a resposta final: para isso, use um <code>ORDER BY</code> no fim.'),
  'Numere os pedidos de cada cliente do mais antigo para o mais novo. Colunas: <code>cliente_id</code>, <code>pedido_id</code>, <code>data</code>, <code>n</code>.',
  'SELECT cliente_id, id AS pedido_id, data, ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data) AS n FROM pedidos',
  ['PARTITION BY cliente_id para recomeçar a cada cliente.', 'ORDER BY data dentro do OVER.']),
 XW('wf04', 'RANK e DENSE_RANK: o que muda no empate', 'rh', ['funcionarios'],
  `<p>Os dois dão a mesma posição a empatados. A diferença está no número seguinte: <code>RANK</code> <b>pula</b> (1, 1, 3) e <code>DENSE_RANK</code> <b>não pula</b> (1, 1, 2).</p>
<pre>RANK()       OVER (ORDER BY salario)
DENSE_RANK() OVER (ORDER BY salario)</pre>` + DIF('o Oracle também tem <code>RANK</code> e <code>DENSE_RANK</code> com a mesma regra; no Oracle, <code>NULL</code> fica por último em ordem crescente (<code>NULLS LAST</code> é o padrão), e no Postgres também.'),
  'No departamento <b>20</b>, ordene pelo <b>menor salário</b> e mostre <code>nome</code>, <code>salario</code>, <code>pos_rank</code> (RANK) e <code>pos_denso</code> (DENSE_RANK).',
  'SELECT nome, salario, RANK() OVER (ORDER BY salario) AS pos_rank, DENSE_RANK() OVER (ORDER BY salario) AS pos_denso FROM funcionarios WHERE departamento_id = 20',
  ['Dois funcionários ganham 6000: eles empatam.', 'Duas colunas calculadas, uma com cada função.']),
 XW('wf05', 'Soma acumulada com ORDER BY no OVER', 'rh', ['funcionarios'],
  `<p>Com <code>ORDER BY</code> dentro do <code>OVER</code>, funções como <code>SUM</code> viram <b>acumuladas</b>: cada linha soma ela e todas as anteriores.</p>
<pre>SUM(valor) OVER (ORDER BY data)</pre><p>Atenção: o padrão é <code>RANGE</code>, então linhas <em>empatadas</em> no <code>ORDER BY</code> entram juntas na mesma soma.</p>` + DIF('igual nos dois (o quadro padrão é <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>).'),
  'No departamento <b>20</b>, em ordem de admissão, mostre <code>nome</code>, <code>admissao</code>, <code>salario</code> e <code>folha_acumulada</code> (soma corrida dos salários). Ordene por admissão.',
  'SELECT nome, admissao, salario, SUM(salario) OVER (ORDER BY admissao) AS folha_acumulada FROM funcionarios WHERE departamento_id = 20 ORDER BY admissao',
  ['SUM(salario) OVER (ORDER BY admissao).', 'Termine com ORDER BY admissao para a resposta sair na ordem.'], {ordered: true}),
 XW('wf06', 'Média móvel com ROWS BETWEEN', 'rh', ['funcionarios'],
  `<p>O <strong>quadro</strong> (<em>frame</em>) escolhe quais linhas da janela entram na conta. <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> pega a linha atual e as 2 anteriores: uma <b>média móvel</b> de 3.</p>
<pre>AVG(x) OVER (ORDER BY data
  ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)</pre><p>No começo sobram menos de 3 linhas, e a média usa só as que existem.</p>` + DIF('igual nos dois. No Oracle e no Postgres, <code>RANGE</code> também aceita intervalo de datas (Oracle: <code>INTERVAL \'7\' DAY</code>; Postgres: <code>INTERVAL \'7 days\'</code>).'),
  'Em ordem de admissão (todos os funcionários), mostre <code>nome</code>, <code>admissao</code>, <code>salario</code> e <code>media_3</code>: média do salário da linha e das <b>2 anteriores</b>. Ordene por admissão.',
  'SELECT nome, admissao, salario, AVG(salario) OVER (ORDER BY admissao ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS media_3 FROM funcionarios ORDER BY admissao',
  ['O quadro é ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.', 'O ORDER BY de dentro do OVER define quem é "anterior".'], {ordered: true}),
 XW('wf07', 'LAG e LEAD: olhar a linha vizinha', 'loja', ['pedidos'],
  `<p><code>LAG(col)</code> traz o valor da linha <b>anterior</b> na ordem da janela; <code>LEAD(col)</code>, o da <b>próxima</b>. Sem vizinha, o resultado é <code>NULL</code> (ou o 3º argumento: <code>LAG(col, 1, 0)</code>).</p>
<pre>LAG(data)  OVER (PARTITION BY cliente_id ORDER BY data)
LEAD(data) OVER (PARTITION BY cliente_id ORDER BY data)</pre>` + DIF('igual nos dois, inclusive o deslocamento e o valor padrão.'),
  'Para cada pedido, mostre <code>cliente_id</code>, <code>pedido_id</code>, <code>data</code>, <code>anterior</code> (data do pedido anterior <b>do mesmo cliente</b>) e <code>proximo</code> (data do próximo).',
  'SELECT cliente_id, id AS pedido_id, data, LAG(data) OVER (PARTITION BY cliente_id ORDER BY data) AS anterior, LEAD(data) OVER (PARTITION BY cliente_id ORDER BY data) AS proximo FROM pedidos',
  ['Repita PARTITION BY cliente_id ORDER BY data nas duas funções.', 'O primeiro pedido do cliente não tem anterior: NULL.']),
 XW('wf08', 'Percentual do total e do grupo', 'loja', ['produtos'],
  `<p>Misturar o valor da linha com um total da janela dá <b>participação</b>: <code>valor * 100.0 / SUM(valor) OVER ()</code>. Com <code>PARTITION BY</code> o total passa a ser o do grupo.</p>
<pre>preco * 100.0 / SUM(preco) OVER (PARTITION BY categoria)</pre><p>O <code>100.0</code> evita divisão inteira (<code>1/2</code> daria 0).</p>` + DIF('no Oracle e no Postgres, <code>ROUND(x, 1)</code> funciona igual; no Postgres, <code>ROUND(x, n)</code> exige <code>numeric</code> (se a coluna for <code>double precision</code>, use <code>::numeric</code>). Inteiro ÷ inteiro dá decimal no Oracle, mas trunca no Postgres e no SQLite: o <code>100.0</code> resolve.'),
  'Mostre <code>nome</code>, <code>categoria</code>, <code>preco</code> e <code>pct_categoria</code>: o percentual do preço dentro da <b>soma da sua categoria</b>, com 1 casa decimal.',
  'SELECT nome, categoria, preco, ROUND(preco * 100.0 / SUM(preco) OVER (PARTITION BY categoria), 1) AS pct_categoria FROM produtos',
  ['SUM(preco) OVER (PARTITION BY categoria) é o total da categoria.', 'Multiplique por 100.0 e use ROUND(..., 1).']),
 XW('wf09', 'NTILE: dividir em faixas iguais', 'rh', ['funcionarios'],
  `<p><code>NTILE(n)</code> reparte as linhas, na ordem da janela, em <code>n</code> faixas do mesmo tamanho (a primeira recebe o resto). Serve para quartis, decis, "top 25%".</p>
<pre>NTILE(4) OVER (ORDER BY salario DESC)</pre><p>Com empate no valor, desempate pelo <code>id</code> para a divisão ser sempre a mesma.</p>` + DIF('igual nos dois. Se as linhas não dividem por igual, as primeiras faixas ganham uma linha a mais em ambos.'),
  'Divida os 14 funcionários em <b>4 faixas</b> por salário, do maior para o menor (desempate por <code>id</code>). Colunas: <code>nome</code>, <code>salario</code>, <code>quartil</code> (1 = maiores salários).',
  'SELECT nome, salario, NTILE(4) OVER (ORDER BY salario DESC, id) AS quartil FROM funcionarios',
  ['NTILE(4) OVER (ORDER BY salario DESC, id).', '14 linhas em 4 faixas: duas faixas de 4 e duas de 3.']),
 XW('wf10', 'FIRST_VALUE e LAST_VALUE por grupo', 'rh', ['funcionarios'],
  `<p><code>FIRST_VALUE</code> e <code>LAST_VALUE</code> devolvem o valor da primeira e da última linha do quadro. Cuidado: o quadro padrão termina na <em>linha atual</em>, então <code>LAST_VALUE</code> sem ajuste devolve a própria linha. Para pegar a última do grupo, amplie o quadro:</p>
<pre>LAST_VALUE(nome) OVER (PARTITION BY dep ORDER BY admissao
  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)</pre>` + DIF('o Oracle aceita <code>IGNORE NULLS</code> em <code>FIRST_VALUE</code>/<code>LAST_VALUE</code>; o Postgres não. A cláusula <code>WINDOW w AS (...)</code> para nomear a janela existe no Postgres e no SQLite, mas não no Oracle.'),
  'Para os departamentos <b>10 e 30</b>, mostre <code>nome</code>, <code>departamento_id</code>, <code>mais_antigo</code> (nome de quem foi admitido primeiro no departamento) e <code>mais_recente</code> (o último admitido).',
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
  'Mostre os <b>2 maiores salários de cada departamento</b> (ignore quem não tem departamento). Colunas: <code>departamento_id</code>, <code>nome</code>, <code>salario</code>.',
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
  'Crie uma CTE <code>caros</code> com os produtos de <b>preço a partir de 700</b> e, por fora, conte quantos há em cada <code>categoria</code>: colunas <code>categoria</code> e <code>qtd</code>.',
  'WITH caros AS (SELECT nome, categoria, preco FROM produtos WHERE preco >= 700) SELECT categoria, COUNT(*) AS qtd FROM caros GROUP BY categoria',
  ['WITH caros AS ( SELECT ... WHERE preco >= 700 ).', 'A consulta de fora lê FROM caros e agrupa por categoria.'],
  {starter: 'WITH caros AS (\n  SELECT \n)\nSELECT categoria, COUNT(*) AS qtd\nFROM caros\nGROUP BY '}),
 XW('cte02', 'Várias CTEs encadeadas', 'loja', XT_LOJA,
  `<p>Separe por vírgula várias CTEs: cada uma pode usar as que vieram antes. O problema vira uma sequência de passos pequenos, lidos de cima para baixo.</p>
<pre>WITH passo1 AS (...),
     passo2 AS (SELECT ... FROM passo1 ...)
SELECT ... FROM passo2;</pre><p>Só um <code>WITH</code> no começo; as demais CTEs entram depois de vírgula.</p>` + DIF('igual nos dois. No Oracle, uma CTE só enxerga as anteriores (e a si mesma, se recursiva).'),
  'Ignore pedidos <b>cancelados</b>. Passo 1: total de cada pedido. Passo 2: por cliente, nº de pedidos e total gasto. Mostre só clientes com <b>2 ou mais</b> pedidos: <code>nome</code>, <code>pedidos</code>, <code>total_gasto</code> e <code>ticket_medio</code> (total ÷ pedidos, 2 casas).',
  "WITH total_pedido AS (SELECT pe.id AS pedido_id, pe.cliente_id, SUM(pr.preco * i.quantidade) AS total FROM pedidos pe JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status <> 'cancelado' GROUP BY pe.id, pe.cliente_id), por_cliente AS (SELECT cliente_id, COUNT(*) AS pedidos, SUM(total) AS total_gasto FROM total_pedido GROUP BY cliente_id) SELECT c.nome, pc.pedidos, pc.total_gasto, ROUND(pc.total_gasto * 1.0 / pc.pedidos, 2) AS ticket_medio FROM por_cliente pc JOIN clientes c ON c.id = pc.cliente_id WHERE pc.pedidos >= 2",
  ['Primeira CTE: total por pedido (preco × quantidade), sem os cancelados.', 'Segunda CTE: agrupe a primeira por cliente_id. Por fim, junte com clientes.'],
  {starter: 'WITH total_pedido AS (\n  SELECT \n),\npor_cliente AS (\n  SELECT \n)\nSELECT c.nome, \nFROM por_cliente pc\nJOIN clientes c ON \nWHERE '}),
 XW('cte03', 'CTE no lugar da subconsulta repetida', 'rh', ['funcionarios'],
  `<p>Quando a mesma subconsulta aparece duas vezes (por exemplo, a média no <code>SELECT</code> e no <code>WHERE</code>), calcule uma vez numa CTE e junte com <code>CROSS JOIN</code>. O texto fica mais curto e há um só lugar para corrigir.</p>
<pre>WITH media AS (SELECT AVG(salario) AS m FROM funcionarios)
SELECT f.nome, f.salario - media.m
FROM funcionarios f CROSS JOIN media
WHERE f.salario &gt; media.m;</pre>` + DIF('o Oracle também aceita <code>CROSS JOIN</code>; no Postgres 12 em diante a CTE simples é "expandida" como subconsulta, então não custa mais caro.'),
  'Calcule a <b>média geral de salário</b> numa CTE. Liste quem ganha <b>acima dela</b>: <code>nome</code>, <code>salario</code> e <code>acima_da_media</code> (diferença, 2 casas).',
  'WITH media AS (SELECT AVG(salario) AS m FROM funcionarios) SELECT f.nome, f.salario, ROUND(f.salario - media.m, 2) AS acima_da_media FROM funcionarios f CROSS JOIN media WHERE f.salario > media.m',
  ['A CTE devolve uma linha só, com a média.', 'Junte com CROSS JOIN media e use media.m no SELECT e no WHERE.']),
 XW('cte04', 'CTE + window function: filtrar o ranking', 'rh', ['funcionarios'],
  `<p>CTE e window function se completam: a CTE calcula a posição e a consulta de fora filtra por ela, sem subconsulta aninhada.</p>
<pre>WITH r AS (
  SELECT ..., DENSE_RANK() OVER (PARTITION BY g ORDER BY x DESC) AS pos
  FROM t)
SELECT ... FROM r WHERE pos = 2;</pre><p><code>DENSE_RANK</code> garante que o 2º lugar existe mesmo com empate no 1º.</p>` + DIF('igual nos dois: o filtro por janela só pode ficar fora da consulta que a calcula, em ambos.'),
  'Mostre o <b>segundo maior salário</b> de cada departamento (ignore quem não tem departamento): <code>departamento_id</code>, <code>nome</code>, <code>salario</code>.',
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
  'Mostre a hierarquia: <code>nome</code> e <code>nivel</code> de cada funcionário (a diretora é o nível <b>1</b>; quem responde a ela, 2; e assim por diante). Ordene por <code>nivel</code> e <code>nome</code>.',
  'WITH RECURSIVE org(id, nome, nivel) AS (SELECT id, nome, 1 FROM funcionarios WHERE gerente_id IS NULL UNION ALL SELECT f.id, f.nome, o.nivel + 1 FROM funcionarios f JOIN org o ON f.gerente_id = o.id) SELECT nome, nivel FROM org ORDER BY nivel, nome',
  ['Âncora: quem tem gerente_id IS NULL, com nivel 1.', 'Parte recursiva: junte funcionarios com org por f.gerente_id = o.id e some 1 ao nivel.'],
  {ordered: true, starter: 'WITH RECURSIVE org(id, nome, nivel) AS (\n  SELECT \n  UNION ALL\n  SELECT \n)\nSELECT nome, nivel FROM org\nORDER BY '}),
 XW('cte07', 'CTE com LEFT JOIN: manter quem tem zero', 'loja', ['clientes', 'pedidos'],
  `<p>Uma CTE agregada pode ser tratada como tabela em qualquer <code>JOIN</code>. Com <code>LEFT JOIN</code>, quem não aparece na CTE fica com <code>NULL</code>, que <code>COALESCE</code> troca por 0.</p>
<pre>WITH qtd AS (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id)
SELECT c.nome, COALESCE(q.n, 0)
FROM clientes c LEFT JOIN qtd q ON q.cliente_id = c.id;</pre>` + DIF('no Oracle, use <code>NVL(q.n, 0)</code> ou <code>COALESCE</code> (as duas funcionam).'),
  'Mostre todos os clientes com a quantidade de pedidos, <b>incluindo quem não fez nenhum</b> (0): <code>nome</code> e <code>pedidos</code>.',
  'WITH qtd AS (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id) SELECT c.nome, COALESCE(q.n, 0) AS pedidos FROM clientes c LEFT JOIN qtd q ON q.cliente_id = c.id',
  ['A CTE conta pedidos por cliente_id.', 'LEFT JOIN a partir de clientes e COALESCE(q.n, 0).']),
 XW('cte08', 'Reaproveitar a CTE: quando vale mais que subconsulta', 'loja', XT_LOJA,
  `<p><b>CTE ou subconsulta?</b> A subconsulta serve quando o resultado é usado <em>uma vez</em>, num ponto só. A CTE vale a pena quando você usa o mesmo resultado <em>mais de uma vez</em>, quer dar um nome que explique o passo ou precisa de recursão.</p>
<pre>WITH cat AS (...)
SELECT categoria, receita,
  receita * 100.0 / (SELECT SUM(receita) FROM cat)
FROM cat;   -- cat usada duas vezes</pre><p>Para uso único, a subconsulta é igualmente boa; o desempenho costuma ser o mesmo.</p>` + DIF('no Postgres 12+ e no Oracle, o otimizador pode expandir a CTE como subconsulta; no Postgres você pode forçar com <code>AS MATERIALIZED</code> / <code>NOT MATERIALIZED</code>, e no Oracle com a dica <code>/*+ MATERIALIZE */</code>.'),
  "Só com pedidos <b>'entregue'</b>, calcule a receita (preço × quantidade) de cada categoria numa CTE e mostre <code>categoria</code>, <code>receita</code> e <code>pct</code> (percentual da receita total, 1 casa decimal), usando a CTE <b>duas vezes</b>.",
  "WITH cat AS (SELECT p.categoria, SUM(p.preco * i.quantidade) AS receita FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id JOIN pedidos pe ON pe.id = i.pedido_id WHERE pe.status = 'entregue' GROUP BY p.categoria) SELECT categoria, receita, ROUND(receita * 100.0 / (SELECT SUM(receita) FROM cat), 1) AS pct FROM cat",
  ['A CTE agrupa por p.categoria, juntando itens_pedido, produtos e pedidos.', 'O total geral é (SELECT SUM(receita) FROM cat), na própria consulta final.'],
  {starter: 'WITH cat AS (\n  SELECT \n)\nSELECT categoria, receita,\n       ROUND(\n)\nFROM cat'})
]};

TRACKS.push(XA, XB, XC, XD, XQ, CTE);
