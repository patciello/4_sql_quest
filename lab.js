'use strict';
/* ═══════════ Lab visual — o SQL passo a passo, em tabelas pequenas ═══════════
   Aparece recolhido dentro do exercício: LAB_EX pelo id (fases 2 a 4, calculado no SQLite),
   LAB_SB pela lição (fase 1, dados fixos). */

/* Labs das fases 2 a 4, um por exercício. As tabelas saem de consultas no mesmo banco do exercício (SEEDS), com um
   recorte diferente do gabarito para não entregar a resposta.
   Lab: [banco, SQL mostrado, etapas] · etapa: [linha destacada, título, texto, ...tabelas]
   Tabela: [rótulo, consulta, colunas em uso, comando rodado antes ('!' = deve falhar e mostra o erro do banco)]
   A coluna `_s` pinta a linha (k, d, w, g1–g6) e não aparece. */
const labK = c => `, CASE WHEN ${c} THEN 'k' ELSE 'd' END AS _s`;
const labW = c => `, CASE WHEN ${c} THEN 'w' END AS _s`;
const labG = e => `, 'g' || (1 + (DENSE_RANK() OVER (ORDER BY ${e}) - 1) % 6) AS _s`;
const labCols = (t, col) => `SELECT name AS coluna, type AS tipo, "notnull" AS obrigatoria, dflt_value AS padrao${labW(`name = '${col}'`)} FROM pragma_table_info('${t}')`;
const LAB_OBJ = "SELECT name AS objeto, type AS tipo FROM sqlite_master WHERE type IN ('table','view') ORDER BY name";
const labObj = nome => `SELECT name AS objeto, type AS tipo${labW(`name = '${nome}'`)} FROM sqlite_master WHERE type IN ('table','view') ORDER BY name`;

const LAB_PREMIOS = 'CREATE TABLE premios (\n  id INTEGER PRIMARY KEY,\n  filme_id INTEGER NOT NULL REFERENCES filmes(id),\n  festival TEXT NOT NULL,\n  ano INTEGER CHECK (ano >= 1900)\n)';
const LAB_INGRESSOS = "CREATE TABLE ingressos (\n  id INTEGER PRIMARY KEY,\n  filme_id INTEGER NOT NULL REFERENCES filmes(id),\n  tipo TEXT NOT NULL DEFAULT 'inteira'\n)";
const LAB_CUPONS = 'CREATE TABLE cupons (\n  id INTEGER PRIMARY KEY,\n  cliente_id INTEGER NOT NULL REFERENCES clientes(id),\n  desconto INTEGER NOT NULL CHECK (desconto BETWEEN 5 AND 50)\n)';
const LAB_VIEW = "CREATE VIEW v_perifericos AS\nSELECT nome, preco FROM produtos\nWHERE categoria = 'Periféricos'";

const LAB_EX = {
/* ── fase 2: junções ── */
'inner-join': ['loja', "SELECT p.data, c.nome\nFROM pedidos p\nJOIN clientes c ON c.id = p.cliente_id\nWHERE p.status = 'pendente'", [
  [1, 'FROM', 'Começa em pedidos. Cada pedido guarda só o cliente_id, não o nome.', ['pedidos', 'SELECT * FROM pedidos', [1]]],
  [2, 'JOIN', 'Liga pedidos.cliente_id a clientes.id: cada pedido ganha o nome do cliente.', ['clientes', 'SELECT id, nome FROM clientes', [0]], ['tabela combinada', 'SELECT p.id, p.data, p.status, c.nome FROM pedidos p JOIN clientes c ON c.id = p.cliente_id', [3]]],
  [3, 'WHERE', 'Filtra a tabela combinada: só os pendentes.', ['tabela combinada', `SELECT p.id, p.data, p.status, c.nome${labK("p.status = 'pendente'")} FROM pedidos p JOIN clientes c ON c.id = p.cliente_id`, [2]]],
  [0, 'SELECT', 'Ficam as colunas pedidas.', ['resultado', "SELECT p.data, c.nome FROM pedidos p JOIN clientes c ON c.id = p.cliente_id WHERE p.status = 'pendente'"]]]],
sb6a: ['cinema', 'SELECT f.titulo, b.nota\nFROM filmes f\nJOIN bilheteria b ON b.filme_id = f.id', [
  [1, 'duas tabelas', 'O título está em filmes e a nota em bilheteria. A ligação é filme_id = id.', ['filmes', 'SELECT id, titulo FROM filmes', [0]], ['bilheteria', 'SELECT filme_id, nota FROM bilheteria', [0]]],
  [2, 'ON', 'O filme 11 não tem bilheteria: sem par, sai do INNER JOIN.', ['filmes', `SELECT id, titulo${labK('id IN (SELECT filme_id FROM bilheteria)')} FROM filmes`, [0]]],
  [0, 'SELECT', 'Cada linha junta colunas das duas tabelas.', ['resultado', 'SELECT f.titulo, b.nota FROM filmes f JOIN bilheteria b ON b.filme_id = f.id']]]],
sb6b: ['cinema', 'SELECT f.titulo\nFROM filmes f\nJOIN bilheteria b ON b.filme_id = f.id\nWHERE b.vendas_nacional > b.vendas_internacional', [
  [2, 'JOIN', 'Primeiro junta: cada filme ganha as duas vendas.', ['tabela combinada', 'SELECT f.titulo, b.vendas_nacional AS nacional, b.vendas_internacional AS internacional FROM filmes f JOIN bilheteria b ON b.filme_id = f.id', [1, 2]]],
  [3, 'WHERE', 'O WHERE pode comparar duas colunas da mesma linha. Comparação com NULL não passa.', ['tabela combinada', `SELECT f.titulo, b.vendas_nacional AS nacional, b.vendas_internacional AS internacional${labK('b.vendas_nacional > b.vendas_internacional')} FROM filmes f JOIN bilheteria b ON b.filme_id = f.id`, [1, 2]]],
  [0, 'SELECT', 'Só o título aparece.', ['resultado', 'SELECT f.titulo FROM filmes f JOIN bilheteria b ON b.filme_id = f.id WHERE b.vendas_nacional > b.vendas_internacional']]]],
xb01: ['loja', 'SELECT p.nome, i.quantidade\nFROM itens_pedido i\nJOIN produtos p ON p.id = i.produto_id\nWHERE i.pedido_id = 2', [
  [1, 'FROM', 'itens_pedido diz o que há em cada pedido, mas só com o produto_id.', ['itens_pedido', 'SELECT pedido_id, produto_id, quantidade FROM itens_pedido WHERE pedido_id <= 3', [1]]],
  [2, 'JOIN', 'O JOIN troca o número pelo nome do produto.', ['tabela combinada', 'SELECT i.pedido_id, p.nome, i.quantidade FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id WHERE i.pedido_id <= 3', [1]]],
  [3, 'WHERE', 'Fica só um pedido.', ['tabela combinada', `SELECT i.pedido_id, p.nome, i.quantidade${labK('i.pedido_id = 2')} FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id WHERE i.pedido_id <= 3`, [0]]],
  [0, 'SELECT', 'Resultado do pedido 2.', ['resultado', 'SELECT p.nome, i.quantidade FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id WHERE i.pedido_id = 2']]]],
sbq6: ['cinema', 'SELECT e.nome, p.capacidade\nFROM equipe e\nJOIN predios p ON p.nome = e.predio', [
  [1, 'antes', 'Conte as linhas de cada tabela. Repare em quem não tem prédio e no prédio sem ninguém.', ['equipe (9 linhas)', `SELECT nome, predio${labW('predio IS NULL')} FROM equipe`, [1]], ['predios (4 linhas)', 'SELECT * FROM predios', [0]]],
  [2, 'JOIN', 'Sai uma linha para cada par que casa. Não é a soma nem o maior número: é a quantidade de pares.', ['resultado', 'SELECT e.nome, p.capacidade FROM equipe e JOIN predios p ON p.nome = e.predio']]]],
'group-by': ['loja', 'SELECT pedido_id, COUNT(*) AS total_itens\nFROM itens_pedido\nWHERE pedido_id <= 6\nGROUP BY pedido_id\nHAVING COUNT(*) >= 2', [
  [3, 'GROUP BY', 'Linhas do mesmo pedido formam um grupo (mesma cor).', ['grupos', `SELECT pedido_id, produto_id${labG('pedido_id')} FROM itens_pedido WHERE pedido_id <= 6 ORDER BY pedido_id, id`, [0]]],
  [0, 'COUNT', 'Cada grupo vira uma linha com a contagem.', ['por pedido', `SELECT pedido_id, COUNT(*) AS total_itens${labG('pedido_id')} FROM itens_pedido WHERE pedido_id <= 6 GROUP BY pedido_id`]],
  [4, 'HAVING', 'HAVING filtra os grupos já contados.', ['por pedido', `SELECT pedido_id, COUNT(*) AS total_itens${labK('COUNT(*) >= 2')} FROM itens_pedido WHERE pedido_id <= 6 GROUP BY pedido_id`, [1]]],
  [0, 'resultado', 'Entre os pedidos 1 a 6, só os com 2 itens ou mais.', ['resultado', 'SELECT pedido_id, COUNT(*) AS total_itens FROM itens_pedido WHERE pedido_id <= 6 GROUP BY pedido_id HAVING COUNT(*) >= 2']]]],

/* ── fase 2: LEFT JOIN, NULL, expressões, agregações ── */
sb7a: ['cinema', 'SELECT p.nome AS predio, e.nome AS pessoa\nFROM predios p\nLEFT JOIN equipe e ON e.predio = p.nome', [
  [1, 'FROM', 'A tabela da esquerda é predios: todos os 4 vão aparecer.', ['predios', 'SELECT nome FROM predios', [0]]],
  [2, 'LEFT JOIN', 'O Galpão não tem ninguém e continua na lista, com NULL. Num INNER JOIN ele sumiria.', ['resultado', `SELECT p.nome AS predio, e.nome AS pessoa${labW('e.id IS NULL')} FROM predios p LEFT JOIN equipe e ON e.predio = p.nome`, [1]]]]],
sb7b: ['cinema', 'SELECT p.nome\nFROM predios p\nLEFT JOIN equipe e ON e.predio = p.nome\nWHERE e.id IS NULL', [
  [2, 'LEFT JOIN', 'Primeiro mantém todos os prédios. Sem par, as colunas da direita ficam NULL.', ['tabela combinada', 'SELECT p.nome AS predio, e.id, e.nome AS pessoa FROM predios p LEFT JOIN equipe e ON e.predio = p.nome', [1]]],
  [3, 'IS NULL', 'O WHERE fica só com as linhas sem par.', ['tabela combinada', `SELECT p.nome AS predio, e.id, e.nome AS pessoa${labK('e.id IS NULL')} FROM predios p LEFT JOIN equipe e ON e.predio = p.nome`, [1]]],
  [0, 'SELECT', 'Sobra quem não tem correspondência.', ['resultado', 'SELECT p.nome FROM predios p LEFT JOIN equipe e ON e.predio = p.nome WHERE e.id IS NULL']]]],
sb8a: ['cinema', 'SELECT filme_id\nFROM bilheteria\nWHERE vendas_internacional IS NULL', [
  [1, 'NULL', 'NULL quer dizer "sem valor". Não é zero nem texto vazio.', ['bilheteria', `SELECT filme_id, vendas_internacional${labW('vendas_internacional IS NULL')} FROM bilheteria`, [1]]],
  [2, '= NULL não funciona', 'Comparar com = nunca dá verdadeiro: não volta linha nenhuma.', ['WHERE vendas_internacional = NULL', 'SELECT filme_id FROM bilheteria WHERE vendas_internacional = NULL']],
  [2, 'IS NULL', 'IS NULL é o teste certo.', ['resultado', 'SELECT filme_id FROM bilheteria WHERE vendas_internacional IS NULL']]]],
sb8b: ['cinema', 'SELECT nome, predio\nFROM equipe\nWHERE predio IS NOT NULL', [
  [1, 'FROM', 'Uma pessoa está sem prédio.', ['equipe', `SELECT nome, predio${labW('predio IS NULL')} FROM equipe`, [1]]],
  [2, 'IS NOT NULL', 'Fica só quem tem valor na coluna.', ['equipe', `SELECT nome, predio${labK('predio IS NOT NULL')} FROM equipe`, [1]]],
  [0, 'SELECT', 'Resultado sem a linha com NULL.', ['resultado', 'SELECT nome, predio FROM equipe WHERE predio IS NOT NULL']]]],
sbq8: ['cinema', "SELECT nome, predio\nFROM equipe\nWHERE predio <> 'Matriz'", [
  [1, 'FROM', 'Uma linha tem NULL em predio.', ['equipe', `SELECT nome, predio${labW('predio IS NULL')} FROM equipe`, [1]]],
  [2, 'WHERE com <>', "NULL <> 'Matriz' não é verdadeiro nem falso: é desconhecido, e o WHERE só mantém o verdadeiro.", ['equipe', `SELECT nome, predio${labK("predio <> 'Matriz'")} FROM equipe`, [1]]],
  [0, 'resultado', 'Caio não está aqui, mesmo não sendo da Matriz.', ['resultado', "SELECT nome, predio FROM equipe WHERE predio <> 'Matriz'"]]]],
sb9a: ['cinema', 'SELECT titulo,\n  ROUND((2026 - ano) / 10.0, 1) AS decadas\nFROM filmes', [
  [2, 'FROM', 'A conta é feita linha por linha, a partir de uma coluna.', ['filmes', 'SELECT titulo, ano FROM filmes', [1]]],
  [1, 'inteiro × decimal', 'Dividir por 10.0 (com ponto) mantém as casas decimais; por 10, o SQLite corta.', ['sem arredondar', 'SELECT titulo, (2026 - ano) / 10 AS por_10, (2026 - ano) / 10.0 AS por_10_0 FROM filmes', [2]]],
  [1, 'ROUND e AS', 'ROUND(x, 1) deixa uma casa e AS dá nome à coluna.', ['resultado', 'SELECT titulo, ROUND((2026 - ano) / 10.0, 1) AS decadas FROM filmes', [1]]]]],
sb9b: ['cinema', "SELECT nome, COALESCE(predio, 'Remoto') AS local\nFROM equipe\nORDER BY local, nome", [
  [1, 'NULL contamina', 'Somar com NULL dá NULL.', ['bilheteria', `SELECT filme_id, vendas_nacional, vendas_internacional, vendas_nacional + vendas_internacional AS soma${labW('vendas_internacional IS NULL')} FROM bilheteria`, [3]]],
  [0, 'COALESCE', 'COALESCE devolve o primeiro valor que não é NULL.', ['equipe', `SELECT nome, predio, COALESCE(predio, 'Remoto') AS local${labW('predio IS NULL')} FROM equipe`, [2]]],
  [2, 'ORDER BY', 'O ORDER BY pode usar o nome dado no SELECT; o segundo critério desempata.', ['resultado', "SELECT nome, COALESCE(predio, 'Remoto') AS local FROM equipe ORDER BY local, nome", [1]]]]],
sb10a: ['cinema', 'SELECT MAX(duracao_min) AS maior,\n       MIN(duracao_min) AS menor\nFROM filmes', [
  [2, 'FROM', 'Todos os filmes entram na conta.', ['filmes', 'SELECT titulo, duracao_min FROM filmes', [1]]],
  [0, 'MAX e MIN', 'Amarelo: o maior e o menor valor.', ['filmes', `SELECT titulo, duracao_min${labW('duracao_min IN ((SELECT MAX(duracao_min) FROM filmes), (SELECT MIN(duracao_min) FROM filmes))')} FROM filmes ORDER BY duracao_min`, [1]]],
  [0, 'uma linha só', 'Sem GROUP BY, a tabela inteira vira uma linha.', ['resultado', 'SELECT MAX(duracao_min) AS maior, MIN(duracao_min) AS menor FROM filmes']]]],
sb10b: ['cinema', 'SELECT predio,\n  ROUND(AVG(anos_casa), 1) AS media_anos\nFROM equipe\nGROUP BY predio', [
  [3, 'GROUP BY', 'Cada prédio vira um grupo (mesma cor). NULL também forma um grupo.', ['grupos', `SELECT nome, predio, anos_casa${labG('predio')} FROM equipe ORDER BY predio`, [1]]],
  [1, 'AVG', 'A média é calculada dentro de cada grupo e arredondada.', ['resultado', `SELECT predio, ROUND(AVG(anos_casa), 1) AS media_anos${labG('predio')} FROM equipe GROUP BY predio`, [1]]]]],
sb11a: ['cinema', "SELECT CASE WHEN nota >= 8.3 THEN 'alta' ELSE 'normal' END AS faixa,\n       COUNT(*) AS qtd\nFROM bilheteria\nGROUP BY faixa", [
  [3, 'GROUP BY', 'Cada faixa é um grupo (mesma cor).', ['grupos', `SELECT filme_id, nota, CASE WHEN nota >= 8.3 THEN 'alta' ELSE 'normal' END AS faixa${labG('nota >= 8.3')} FROM bilheteria ORDER BY nota`, [2]]],
  [1, 'COUNT(*)', 'Sai uma linha por grupo, com o número de linhas dele.', ['resultado', "SELECT CASE WHEN nota >= 8.3 THEN 'alta' ELSE 'normal' END AS faixa, COUNT(*) AS qtd FROM bilheteria GROUP BY faixa", [1]]]]],
sb11b: ['cinema', 'SELECT predio, COUNT(*) AS qtd\nFROM equipe\nGROUP BY predio\nHAVING COUNT(*) >= 3', [
  [2, 'GROUP BY', 'Primeiro agrupa por prédio.', ['grupos', `SELECT nome, predio${labG('predio')} FROM equipe ORDER BY predio`, [1]]],
  [3, 'HAVING', 'HAVING testa cada grupo pronto. WHERE não aceita COUNT(*).', ['por prédio', `SELECT predio, COUNT(*) AS qtd${labK('COUNT(*) >= 3')} FROM equipe GROUP BY predio`, [1]]],
  [0, 'resultado', 'Só os grupos que passaram.', ['resultado', 'SELECT predio, COUNT(*) AS qtd FROM equipe GROUP BY predio HAVING COUNT(*) >= 3']]]],
sb12a: ['cinema', 'SELECT funcao, COUNT(*) AS qtd\nFROM equipe\nWHERE anos_casa >= 3\nGROUP BY funcao\nHAVING COUNT(*) >= 2\nORDER BY qtd DESC, funcao', [
  [1, '1º FROM', 'O banco começa pela tabela.', ['equipe', 'SELECT nome, funcao, anos_casa FROM equipe']],
  [2, '2º WHERE', 'Filtra linhas, antes de agrupar.', ['equipe', `SELECT nome, funcao, anos_casa${labK('anos_casa >= 3')} FROM equipe`, [2]]],
  [3, '3º GROUP BY', 'Agrupa o que sobrou.', ['grupos', `SELECT nome, funcao${labG('funcao')} FROM equipe WHERE anos_casa >= 3 ORDER BY funcao`, [1]]],
  [4, '4º HAVING', 'Filtra os grupos.', ['por função', `SELECT funcao, COUNT(*) AS qtd${labK('COUNT(*) >= 2')} FROM equipe WHERE anos_casa >= 3 GROUP BY funcao`, [1]]],
  [5, '5º SELECT e ORDER BY', 'Só no fim monta as colunas e ordena.', ['resultado', 'SELECT funcao, COUNT(*) AS qtd FROM equipe WHERE anos_casa >= 3 GROUP BY funcao HAVING COUNT(*) >= 2 ORDER BY qtd DESC, funcao']]]],
sbq12: ['loja', 'SELECT categoria, COUNT(*) AS qtd\nFROM produtos\nWHERE preco > 100\nGROUP BY categoria\nHAVING COUNT(*) >= 2\nORDER BY categoria\nLIMIT 1', [
  [1, '1º FROM', 'Lê a tabela.', ['produtos', 'SELECT nome, categoria, preco FROM produtos']],
  [2, '2º WHERE', 'Filtra linhas.', ['produtos', `SELECT nome, categoria, preco${labK('preco > 100')} FROM produtos`, [2]]],
  [3, '3º GROUP BY', 'Forma os grupos.', ['grupos', `SELECT nome, categoria${labG('categoria')} FROM produtos WHERE preco > 100 ORDER BY categoria`, [1]]],
  [4, '4º HAVING', 'Filtra grupos.', ['por categoria', `SELECT categoria, COUNT(*) AS qtd${labK('COUNT(*) >= 2')} FROM produtos WHERE preco > 100 GROUP BY categoria`, [1]]],
  [5, '5º SELECT e ORDER BY', 'Monta as colunas e depois ordena.', ['ordenado', 'SELECT categoria, COUNT(*) AS qtd FROM produtos WHERE preco > 100 GROUP BY categoria HAVING COUNT(*) >= 2 ORDER BY categoria', [0]]],
  [6, '6º LIMIT', 'Por último corta.', ['resultado', 'SELECT categoria, COUNT(*) AS qtd FROM produtos WHERE preco > 100 GROUP BY categoria HAVING COUNT(*) >= 2 ORDER BY categoria LIMIT 1']]]],

/* ── fase 2: treino ── */
xb02: ['loja', "SELECT c.nome, pr.nome AS produto, i.quantidade\nFROM pedidos pe\nJOIN clientes c ON c.id = pe.cliente_id\nJOIN itens_pedido i ON i.pedido_id = pe.id\nJOIN produtos pr ON pr.id = i.produto_id\nWHERE pe.status = 'pendente'", [
  [2, 'pedidos + clientes', 'Um JOIN de cada vez. O primeiro traz o nome do cliente.', ['parcial', "SELECT pe.id AS pedido, c.nome, pe.status FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id WHERE pe.status = 'pendente'", [1]]],
  [3, '+ itens', 'O segundo abre o pedido em itens.', ['parcial', "SELECT pe.id AS pedido, c.nome, i.produto_id, i.quantidade FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id WHERE pe.status = 'pendente'", [2]]],
  [4, '+ produtos', 'O terceiro troca o produto_id pelo nome.', ['resultado', "SELECT c.nome, pr.nome AS produto, i.quantidade FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'pendente'", [1]]]]],
xb03: ['loja', "SELECT c.nome\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue'\nWHERE p.id IS NULL", [
  [2, 'LEFT JOIN', 'Todos os clientes ficam. Quem não tem pedido entregue fica com NULL.', ['tabela combinada', "SELECT c.nome, p.id AS pedido FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue'", [1]]],
  [3, 'IS NULL', 'Ficam só as linhas sem par.', ['tabela combinada', `SELECT c.nome, p.id AS pedido${labK('p.id IS NULL')} FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue'`, [1]]],
  [0, 'SELECT', 'Clientes sem nenhum pedido entregue.', ['resultado', "SELECT c.nome FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue' WHERE p.id IS NULL"]]]],
xb04: ['loja', "SELECT c.nome, COUNT(p.id) AS entregues\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue'\nGROUP BY c.id, c.nome", [
  [2, 'LEFT JOIN', 'Quem não tem pedido entregue aparece com NULL.', ['tabela combinada', `SELECT c.nome, p.id AS pedido${labG('c.id')} FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue' ORDER BY c.id`, [1]]],
  [0, 'COUNT(*) × COUNT(p.id)', 'COUNT(*) conta a linha com NULL como 1. COUNT(p.id) ignora o NULL e dá 0.', ['comparação', `SELECT c.nome, COUNT(*) AS com_asterisco, COUNT(p.id) AS com_coluna${labW('COUNT(p.id) = 0')} FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue' GROUP BY c.id, c.nome`, [2]]],
  [3, 'GROUP BY', 'Uma linha por cliente, inclusive com zero.', ['resultado', "SELECT c.nome, COUNT(p.id) AS entregues FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'entregue' GROUP BY c.id, c.nome"]]]],
xb05: ['loja', 'SELECT produto_id, COUNT(*) AS vendas, AVG(quantidade) AS media_qtd\nFROM itens_pedido\nWHERE produto_id <= 3\nGROUP BY produto_id', [
  [3, 'GROUP BY', 'Cada produto é um grupo.', ['grupos', `SELECT produto_id, pedido_id, quantidade${labG('produto_id')} FROM itens_pedido WHERE produto_id <= 3 ORDER BY produto_id`, [0]]],
  [0, 'várias métricas', 'No mesmo SELECT cabem várias contas; todas usam o mesmo grupo.', ['resultado', 'SELECT produto_id, COUNT(*) AS vendas, AVG(quantidade) AS media_qtd FROM itens_pedido WHERE produto_id <= 3 GROUP BY produto_id', [1, 2]]]]],
xb06: ['loja', "SELECT pr.nome, SUM(pr.preco * i.quantidade) AS total\nFROM itens_pedido i\nJOIN produtos pr ON pr.id = i.produto_id\nWHERE pr.categoria = 'Periféricos'\nGROUP BY pr.id, pr.nome", [
  [2, 'conta por linha', 'Primeiro a expressão é calculada em cada item.', ['itens', "SELECT pr.nome, pr.preco, i.quantidade, pr.preco * i.quantidade AS subtotal FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id WHERE pr.categoria = 'Periféricos'", [3]]],
  [4, 'GROUP BY', 'Os subtotais do mesmo produto formam um grupo.', ['grupos', `SELECT pr.nome, pr.preco * i.quantidade AS subtotal${labG('pr.id')} FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id WHERE pr.categoria = 'Periféricos' ORDER BY pr.id`, [1]]],
  [0, 'SUM', 'SUM soma os subtotais de cada grupo.', ['resultado', "SELECT pr.nome, SUM(pr.preco * i.quantidade) AS total FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id WHERE pr.categoria = 'Periféricos' GROUP BY pr.id, pr.nome", [1]]]]],
xb07: ['loja', 'SELECT categoria, SUM(preco) AS soma\nFROM produtos\nGROUP BY categoria\nHAVING SUM(preco) > 1000', [
  [2, 'GROUP BY', 'Agrupa por categoria.', ['grupos', `SELECT categoria, nome, preco${labG('categoria')} FROM produtos ORDER BY categoria`, [0]]],
  [3, 'HAVING', 'O teste é sobre o valor do grupo, não de um produto.', ['por categoria', `SELECT categoria, SUM(preco) AS soma${labK('SUM(preco) > 1000')} FROM produtos GROUP BY categoria`, [1]]],
  [0, 'resultado', 'Categorias que passaram.', ['resultado', 'SELECT categoria, SUM(preco) AS soma FROM produtos GROUP BY categoria HAVING SUM(preco) > 1000']]]],
xb08: ['loja', "SELECT c.cidade, SUM(pr.preco * i.quantidade) AS faturamento\nFROM pedidos pe\nJOIN clientes c ON c.id = pe.cliente_id\nJOIN itens_pedido i ON i.pedido_id = pe.id\nJOIN produtos pr ON pr.id = i.produto_id\nWHERE pe.status = 'entregue'\nGROUP BY c.cidade", [
  [4, 'juntar 4 tabelas', 'Cada item entregue ganha cidade do cliente e preço do produto.', ['itens entregues', "SELECT c.cidade, pr.preco, i.quantidade, pr.preco * i.quantidade AS subtotal FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue'", [3]]],
  [6, 'GROUP BY', 'Itens da mesma cidade formam um grupo.', ['grupos', `SELECT c.cidade, pr.preco * i.quantidade AS subtotal${labG('c.cidade')} FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' ORDER BY c.cidade`, [0]]],
  [0, 'SUM', 'O faturamento de cada cidade.', ['resultado', "SELECT c.cidade, SUM(pr.preco * i.quantidade) AS faturamento FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY c.cidade", [1]]]]],
xb09: ['loja', 'SELECT categoria, MIN(preco) AS preco_minimo\nFROM produtos\nGROUP BY categoria', [
  [2, 'GROUP BY', 'Um grupo por categoria.', ['grupos', `SELECT categoria, nome, preco${labG('categoria')} FROM produtos ORDER BY categoria, preco`, [0, 2]]],
  [0, 'MIN por grupo', 'MIN (ou MAX) olha só dentro de cada grupo.', ['resultado', `SELECT categoria, MIN(preco) AS preco_minimo${labG('categoria')} FROM produtos GROUP BY categoria`, [1]]]]],
xb10: ['loja', "SELECT pr.nome\nFROM pedidos pe\nJOIN itens_pedido i ON i.pedido_id = pe.id\nJOIN produtos pr ON pr.id = i.produto_id\nWHERE pe.status = 'pendente'", [
  [4, 'ponto de partida', 'O status está em pedidos, mas o nome do produto está longe dele.', ['pedidos', `SELECT id, status${labK("status = 'pendente'")} FROM pedidos`, [1]]],
  [2, 'o caminho', 'itens_pedido é a ponte entre pedido e produto.', ['ponte', "SELECT pe.id AS pedido, i.produto_id FROM pedidos pe JOIN itens_pedido i ON i.pedido_id = pe.id WHERE pe.status = 'pendente'", [1]]],
  [3, 'nome', 'O último JOIN chega ao nome.', ['resultado', "SELECT pr.nome FROM pedidos pe JOIN itens_pedido i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'pendente'"]]]],
xb11: ['rh', 'SELECT f.nome, d.cidade\nFROM funcionarios f\nJOIN departamentos d ON d.id = f.departamento_id\nWHERE f.salario > 7000\nORDER BY f.nome', [
  [1, 'duas tabelas', 'funcionarios guarda só o número do departamento.', ['funcionarios', 'SELECT nome, departamento_id, salario FROM funcionarios WHERE salario > 7000', [1]], ['departamentos', 'SELECT * FROM departamentos', [0]]],
  [2, 'JOIN', 'O número vira os dados do departamento.', ['tabela combinada', 'SELECT f.nome, d.nome AS departamento, d.cidade FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id WHERE f.salario > 7000', [2]]],
  [4, 'ORDER BY', 'Ordena por nome.', ['resultado', 'SELECT f.nome, d.cidade FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id WHERE f.salario > 7000 ORDER BY f.nome', [0]]]]],
xb12: ['rh', "SELECT f.nome, COALESCE(d.cidade, 'Remoto') AS cidade\nFROM funcionarios f\nLEFT JOIN departamentos d ON d.id = f.departamento_id\nORDER BY f.nome", [
  [2, 'LEFT JOIN', 'Quem não tem departamento continua, com NULL.', ['tabela combinada', `SELECT f.nome, d.cidade${labW('d.id IS NULL')} FROM funcionarios f LEFT JOIN departamentos d ON d.id = f.departamento_id`, [1]]],
  [0, 'COALESCE', 'Troca o NULL por um texto.', ['resultado', "SELECT f.nome, COALESCE(d.cidade, 'Remoto') AS cidade FROM funcionarios f LEFT JOIN departamentos d ON d.id = f.departamento_id ORDER BY f.nome", [1]]]]],
xb13: ['rh', 'SELECT d.nome\nFROM departamentos d\nLEFT JOIN funcionarios f ON f.departamento_id = d.id AND f.salario > 8000\nWHERE f.id IS NULL', [
  [2, 'LEFT JOIN', 'A tabela que se quer manter inteira é departamentos, por isso ela vem primeiro.', ['tabela combinada', 'SELECT d.nome, f.nome AS ganha_mais_de_8000 FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id AND f.salario > 8000', [1]]],
  [3, 'IS NULL', 'Sem par = departamento onde ninguém ganha mais de 8000.', ['resultado', 'SELECT d.nome FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id AND f.salario > 8000 WHERE f.id IS NULL']]]],
xb14: ['rh', 'SELECT d.cidade, COUNT(*) AS total, SUM(f.salario) AS folha\nFROM funcionarios f\nJOIN departamentos d ON d.id = f.departamento_id\nGROUP BY d.cidade', [
  [3, 'GROUP BY', 'Depois do JOIN, agrupa por uma coluna da outra tabela.', ['grupos', `SELECT d.cidade, f.nome, f.salario${labG('d.cidade')} FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id ORDER BY d.cidade`, [0]]],
  [0, 'métricas', 'Contagem e soma (ou média) por grupo.', ['resultado', 'SELECT d.cidade, COUNT(*) AS total, SUM(f.salario) AS folha FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id GROUP BY d.cidade', [1, 2]]]]],
xb15: ['rh', 'SELECT f.nome AS funcionario, g.nome AS gerente\nFROM funcionarios f\nJOIN funcionarios g ON g.id = f.gerente_id\nWHERE f.departamento_id = 10', [
  [1, 'f: o funcionário', 'A tabela é usada duas vezes, com dois apelidos. Aqui ela é a lista de funcionários.', ['f', 'SELECT id, nome, gerente_id FROM funcionarios WHERE departamento_id = 10', [2]]],
  [2, 'g: o gerente', 'A segunda cópia serve de lista de gerentes: g.id = f.gerente_id.', ['g', 'SELECT id, nome FROM funcionarios WHERE id IN (SELECT gerente_id FROM funcionarios WHERE departamento_id = 10)', [0]]],
  [0, 'resultado', 'Cada linha mostra os dois nomes.', ['resultado', 'SELECT f.nome AS funcionario, g.nome AS gerente FROM funcionarios f JOIN funcionarios g ON g.id = f.gerente_id WHERE f.departamento_id = 10']]]],
xb16: ['rh', 'SELECT d.nome, SUM(f.salario) AS folha\nFROM funcionarios f\nJOIN departamentos d ON d.id = f.departamento_id\nGROUP BY d.id, d.nome\nHAVING SUM(f.salario) > 15000', [
  [3, 'GROUP BY', 'Um grupo por departamento.', ['grupos', `SELECT d.nome, f.nome AS pessoa${labG('d.id')} FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id ORDER BY d.id`, [0]]],
  [4, 'HAVING', 'Filtra pelo total do grupo (vale igual para COUNT).', ['por departamento', `SELECT d.nome, COUNT(*) AS pessoas, SUM(f.salario) AS folha${labK('SUM(f.salario) > 15000')} FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id GROUP BY d.id, d.nome`, [2]]],
  [0, 'resultado', 'Só os departamentos que passaram.', ['resultado', 'SELECT d.nome, SUM(f.salario) AS folha FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id GROUP BY d.id, d.nome HAVING SUM(f.salario) > 15000']]]],
xb17: ['cinema', 'SELECT f.titulo, b.vendas_nacional\nFROM filmes f\nJOIN bilheteria b ON b.filme_id = f.id\nORDER BY b.vendas_nacional DESC, f.titulo', [
  [2, 'JOIN', 'Junta o título com o número do ranking.', ['tabela combinada', 'SELECT f.titulo, b.vendas_nacional FROM filmes f JOIN bilheteria b ON b.filme_id = f.id', [1]]],
  [3, 'ORDER BY', 'DESC põe o maior em cima; o título desempata.', ['resultado', 'SELECT f.titulo, b.vendas_nacional FROM filmes f JOIN bilheteria b ON b.filme_id = f.id ORDER BY b.vendas_nacional DESC, f.titulo', [1]]]]],
xb18: ['cinema', 'SELECT f.titulo,\n  COALESCE(b.vendas_internacional, 0) - b.vendas_nacional AS diferenca\nFROM filmes f\nJOIN bilheteria b ON b.filme_id = f.id', [
  [2, 'o problema', 'Uma conta com NULL dá NULL.', ['sem tratar', `SELECT f.titulo, b.vendas_internacional - b.vendas_nacional AS diferenca${labW('b.vendas_internacional IS NULL')} FROM filmes f JOIN bilheteria b ON b.filme_id = f.id`, [1]]],
  [1, 'COALESCE', 'Trate só a coluna que pode ser NULL.', ['resultado', 'SELECT f.titulo, COALESCE(b.vendas_internacional, 0) - b.vendas_nacional AS diferenca FROM filmes f JOIN bilheteria b ON b.filme_id = f.id', [1]]]]],

/* ── fase 2: quizzes ── */
xq01: ['loja', 'SELECT nome\nFROM produtos\nWHERE preco > 500\nORDER BY nome', [
  [1, '1º', 'Antes de filtrar ou escolher colunas, o banco precisa saber de onde ler.', ['FROM produtos', 'SELECT * FROM produtos']],
  [2, '2º', 'WHERE filtra as linhas.', ['filtrando', `SELECT nome, preco${labK('preco > 500')} FROM produtos`, [1]]],
  [0, '3º', 'SELECT escolhe as colunas.', ['colunas', 'SELECT nome FROM produtos WHERE preco > 500']],
  [3, '4º', 'ORDER BY ordena o que foi escolhido.', ['resultado', 'SELECT nome FROM produtos WHERE preco > 500 ORDER BY nome', [0]]]]],
xq02: ['rh', 'SELECT departamento_id, COUNT(*) AS total\nFROM funcionarios\nWHERE salario > 3000\nGROUP BY departamento_id\nHAVING COUNT(*) > 2', [
  [2, 'WHERE: linhas', 'WHERE decide linha por linha, antes de existir grupo.', ['funcionarios', `SELECT nome, departamento_id, salario${labK('salario > 3000')} FROM funcionarios`, [2]]],
  [4, 'HAVING: grupos', 'HAVING decide grupo por grupo, e pode usar COUNT(*).', ['grupos', `SELECT departamento_id, COUNT(*) AS total${labK('COUNT(*) > 2')} FROM funcionarios WHERE salario > 3000 GROUP BY departamento_id`, [1]]],
  [0, 'resultado', 'Os dois filtros juntos.', ['resultado', 'SELECT departamento_id, COUNT(*) AS total FROM funcionarios WHERE salario > 3000 GROUP BY departamento_id HAVING COUNT(*) > 2']]]],
xq03: ['rh', 'SELECT d.nome, f.nome AS pessoa\nFROM departamentos d\nJOIN funcionarios f ON f.departamento_id = d.id\nWHERE d.id >= 40', [
  [1, 'antes', 'O Jurídico (50) não tem ninguém.', ['departamentos', `SELECT id, nome${labW('id = 50')} FROM departamentos WHERE id >= 40`]],
  [2, 'LEFT JOIN', 'Para comparar: o LEFT mantém quem não tem par.', ['LEFT JOIN', `SELECT d.nome, f.nome AS pessoa${labW('f.id IS NULL')} FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id WHERE d.id >= 40`]],
  [2, 'INNER JOIN', 'O JOIN (INNER) só devolve pares que casam.', ['resultado', 'SELECT d.nome, f.nome AS pessoa FROM departamentos d JOIN funcionarios f ON f.departamento_id = d.id WHERE d.id >= 40']]]],
xq04: ['rh', 'SELECT COUNT(*) AS linhas,\n       COUNT(comissao) AS com_comissao\nFROM funcionarios\nWHERE departamento_id = 10', [
  [3, 'as linhas', 'Uma linha tem NULL na comissão.', ['vendas', `SELECT nome, comissao${labW('comissao IS NULL')} FROM funcionarios WHERE departamento_id = 10`, [1]]],
  [0, 'duas contagens', 'COUNT(*) conta linhas. COUNT(coluna) conta só os valores preenchidos.', ['resultado', 'SELECT COUNT(*) AS linhas, COUNT(comissao) AS com_comissao FROM funcionarios WHERE departamento_id = 10']]]],
xq05: ['rh', 'SELECT nome\nFROM funcionarios\nWHERE gerente_id IS NULL', [
  [1, 'os dados', 'Há uma pessoa sem gerente.', ['funcionarios', `SELECT nome, gerente_id${labW('gerente_id IS NULL')} FROM funcionarios`, [1]]],
  [2, 'com =', 'NULL = NULL é desconhecido, não verdadeiro.', ['WHERE gerente_id = NULL', 'SELECT nome FROM funcionarios WHERE gerente_id = NULL']],
  [2, 'com IS NULL', 'O teste certo acha a linha.', ['resultado', 'SELECT nome FROM funcionarios WHERE gerente_id IS NULL']]]],
xq06: ['loja', "UPDATE pedidos\nSET status = 'pendente'", [
  [0, 'antes', 'Pedidos com situações diferentes.', ['pedidos', 'SELECT id, status FROM pedidos', [1]]],
  [1, 'sem WHERE', 'Não há filtro: o comando vale para cada linha da tabela.', ['pedidos depois', `SELECT id, status${labW('1')} FROM pedidos`, [1], "UPDATE pedidos\nSET status = 'pendente'"]]]],
xq07: ['loja', 'SELECT status, COUNT(*) AS qtd\nFROM pedidos\nGROUP BY status', [
  [2, 'grupos', 'Dentro de um grupo há vários id diferentes: não existe um id que represente o grupo.', ['grupos', `SELECT status, id${labG('status')} FROM pedidos ORDER BY status`, [0]]],
  [0, 'SELECT', 'Por isso o SELECT leva a coluna agrupada e funções de agregação.', ['resultado', 'SELECT status, COUNT(*) AS qtd FROM pedidos GROUP BY status']]]],
xq08: ['loja', 'SELECT DISTINCT cliente_id, status\nFROM pedidos', [
  [1, 'antes', 'Há linhas com o mesmo cliente e a mesma situação (amarelo).', ['pedidos', `SELECT cliente_id, status${labW('COUNT(*) OVER (PARTITION BY cliente_id, status) > 1')} FROM pedidos ORDER BY cliente_id, status`]],
  [0, 'DISTINCT', 'A repetição é medida pela linha inteira do resultado.', ['resultado', 'SELECT DISTINCT cliente_id, status FROM pedidos']]]],
xq09: ['loja', 'SELECT nome, preco\nFROM produtos\nORDER BY preco\nLIMIT 3', [
  [1, 'ordem guardada', 'Sem ORDER BY o banco devolve na ordem que for mais fácil (aqui, a de cadastro). Nada garante.', ['LIMIT 3 sem ORDER BY', 'SELECT nome, preco FROM produtos LIMIT 3']],
  [2, 'ORDER BY', 'Com a ordem definida, "os 3 primeiros" passa a ter sentido.', ['ordenado', 'SELECT nome, preco FROM produtos ORDER BY preco', [1]]],
  [3, 'LIMIT', 'Os 3 mais baratos, sempre os mesmos.', ['resultado', 'SELECT nome, preco FROM produtos ORDER BY preco LIMIT 3']]]],
xq10: ['cinema', 'SELECT nome\nFROM predios\nWHERE nome NOT IN\n  (SELECT predio FROM equipe WHERE predio IS NOT NULL)', [
  [3, 'a lista', 'A lista de prédios da equipe tem um NULL.', ['subconsulta sem filtro', `SELECT DISTINCT predio${labW('predio IS NULL')} FROM equipe`]],
  [2, 'NOT IN com NULL', 'Para cada prédio, "é diferente de NULL?" é desconhecido. Veja o que volta.', ['resultado com NULL na lista', 'SELECT nome FROM predios WHERE nome NOT IN (SELECT predio FROM equipe)']],
  [3, 'tirando o NULL', 'Sem o NULL na lista, o Galpão aparece.', ['resultado', 'SELECT nome FROM predios WHERE nome NOT IN (SELECT predio FROM equipe WHERE predio IS NOT NULL)']]]],

/* ── fase 3: INSERT, UPDATE, DELETE ── */
sb13a: ['cinema', "INSERT INTO predios (nome, capacidade)\nVALUES ('Estúdio 2', 60)", [
  [0, 'antes', 'O INSERT diz a tabela e a ordem das colunas.', ['predios', 'SELECT * FROM predios']],
  [1, 'VALUES', 'Um valor para cada coluna, na mesma ordem. Texto vai entre aspas simples.', ['predios depois', `SELECT *${labW("nome = 'Estúdio 2'")} FROM predios`, null, "INSERT INTO predios (nome, capacidade)\nVALUES ('Estúdio 2', 60)"]]]],
sb13b: ['cinema', "INSERT INTO equipe (id, nome, funcao, anos_casa)\nVALUES (10, 'Nara', 'Artista', 0)", [
  [0, 'chave repetida', 'A chave primária não repete. O banco recusa.', ['o filme 1 já tem bilheteria', '', null, '!INSERT INTO bilheteria VALUES (1, 9.0, 1.0, 1.0)']],
  [0, 'chave estrangeira', 'filme_id precisa existir em filmes.', ['o filme 99 não existe', '', null, '!INSERT INTO bilheteria VALUES (99, 9.0, 1.0, 1.0)']],
  [0, 'coluna omitida', 'Coluna fora da lista recebe NULL (ou o padrão dela). Aqui, predio.', ['equipe depois', `SELECT id, nome, predio, anos_casa${labW('id = 10')} FROM equipe`, [2], "INSERT INTO equipe (id, nome, funcao, anos_casa)\nVALUES (10, 'Nara', 'Artista', 0)"]]]],
sb14a: ['cinema', "UPDATE equipe\nSET predio = 'Anexo B'\nWHERE id = 8", [
  [2, 'WHERE', 'Primeiro acha a linha alvo pela chave.', ['equipe', `SELECT id, nome, predio${labW('id = 8')} FROM equipe`, [0]]],
  [1, 'SET', 'Troca a coluna só nessa linha.', ['equipe depois', `SELECT id, nome, predio${labW('id = 8')} FROM equipe`, [2], "UPDATE equipe\nSET predio = 'Anexo B'\nWHERE id = 8"]]]],
sb14b: ['cinema', "UPDATE equipe\nSET anos_casa = anos_casa + 1\nWHERE funcao = 'Artista'", [
  [2, 'WHERE', 'A condição pode pegar várias linhas.', ['equipe', `SELECT nome, funcao, anos_casa${labW("funcao = 'Artista'")} FROM equipe`, [1]]],
  [1, 'SET com conta', 'O valor novo é calculado a partir do antigo, linha por linha.', ['equipe depois', `SELECT nome, funcao, anos_casa${labW("funcao = 'Artista'")} FROM equipe`, [2], "UPDATE equipe\nSET anos_casa = anos_casa + 1\nWHERE funcao = 'Artista'"]]]],
sb15a: ['cinema', 'DELETE FROM equipe\nWHERE anos_casa < 3', [
  [1, 'conferir', 'Veja antes quais linhas a condição pega.', ['equipe', `SELECT id, nome, anos_casa${labW('anos_casa < 3')} FROM equipe`, [2]]],
  [0, 'DELETE', 'As linhas riscadas saem de vez.', ['equipe', `SELECT id, nome, anos_casa${labK('anos_casa >= 3')} FROM equipe`]],
  [0, 'depois', 'Sem WHERE, apagaria tudo.', ['equipe depois', 'SELECT id, nome, anos_casa FROM equipe', null, 'DELETE FROM equipe\nWHERE anos_casa < 3']]]],
sb15b: ['cinema', 'DELETE FROM predios\nWHERE nome NOT IN\n  (SELECT predio FROM equipe WHERE predio IS NOT NULL)', [
  [2, 'subconsulta', 'Primeiro ela monta a lista de quem deve ficar.', ['prédios em uso', 'SELECT DISTINCT predio FROM equipe WHERE predio IS NOT NULL']],
  [1, 'NOT IN', 'Quem não está na lista é apagado. Tire o NULL da lista, senão nada é apagado.', ['predios', `SELECT nome${labK('nome IN (SELECT predio FROM equipe WHERE predio IS NOT NULL)')} FROM predios`]],
  [0, 'chave estrangeira', 'Já uma linha que outra tabela referencia não pode ser apagada.', ['DELETE FROM filmes WHERE id = 1', '', null, '!DELETE FROM filmes WHERE id = 1']],
  [0, 'depois', 'Só os prédios em uso continuam.', ['predios depois', 'SELECT * FROM predios', null, 'DELETE FROM predios\nWHERE nome NOT IN\n  (SELECT predio FROM equipe WHERE predio IS NOT NULL)']]]],

/* ── fase 3: estrutura ── */
sb16a: ['cinema', LAB_PREMIOS, [
  [1, 'colunas', 'Cada coluna tem nome, tipo e regras.', ['premios', labCols('premios', 'id'), null, LAB_PREMIOS]],
  [2, 'REFERENCES', 'A chave estrangeira amarra filme_id a filmes.id.', ['chaves estrangeiras', `SELECT "from" AS coluna, "table" AS tabela, "to" AS referencia FROM pragma_foreign_key_list('premios')`, null, LAB_PREMIOS]],
  [4, 'CHECK', 'O banco recusa valor fora da regra.', ['inserir ano 1800', '', null, `!${LAB_PREMIOS}; INSERT INTO premios VALUES (1, 1, 'Cannes', 1800)`]],
  [0, 'pronta', 'A tabela existe, ainda vazia.', ['linhas de premios', 'SELECT * FROM premios', null, LAB_PREMIOS]]]],
sb16b: ['cinema', LAB_INGRESSOS, [
  [3, 'DEFAULT', 'DEFAULT é o valor usado quando o INSERT não informa a coluna.', ['inserindo só id e filme_id', 'SELECT * FROM ingressos', [2], `${LAB_INGRESSOS}; INSERT INTO ingressos (id, filme_id) VALUES (1, 1)`]],
  [0, 'estrutura', 'A tabela criada, coluna por coluna.', ['ingressos', labCols('ingressos', 'tipo'), null, LAB_INGRESSOS]]]],
sb17a: ['cinema', 'ALTER TABLE predios\nADD COLUMN andar INTEGER', [
  [0, 'antes', 'A tabela tem duas colunas.', ['predios', labCols('predios', '')]],
  [1, 'ADD COLUMN', 'A coluna nova entra no fim.', ['estrutura depois', labCols('predios', 'andar'), null, 'ALTER TABLE predios\nADD COLUMN andar INTEGER']],
  [1, 'dados', 'As linhas que já existiam ficam com NULL nela.', ['predios', 'SELECT * FROM predios', [2], 'ALTER TABLE predios\nADD COLUMN andar INTEGER']]]],
sb17b: ['cinema', "ALTER TABLE filmes\nADD COLUMN idioma TEXT NOT NULL DEFAULT 'pt'", [
  [0, 'antes', 'A tabela já tem linhas: uma coluna NOT NULL precisa de um padrão para elas.', ['sem DEFAULT', '', null, '!ALTER TABLE filmes ADD COLUMN idioma TEXT NOT NULL']],
  [1, 'com DEFAULT', 'Cada linha antiga recebe o valor padrão.', ['filmes', 'SELECT id, titulo, idioma FROM filmes', [2], "ALTER TABLE filmes\nADD COLUMN idioma TEXT NOT NULL DEFAULT 'pt'"]],
  [1, 'estrutura', 'Confira obrigatoriedade e padrão.', ['filmes', labCols('filmes', 'idioma'), null, "ALTER TABLE filmes\nADD COLUMN idioma TEXT NOT NULL DEFAULT 'pt'"]]]],
sb18a: ['cinema', 'DROP TABLE predios', [
  [0, 'antes', 'Tabelas e views do banco.', ['objetos', labObj('predios')]],
  [0, 'DROP TABLE', 'Some a tabela inteira: dados e estrutura. DELETE só apagaria linhas.', ['objetos depois', LAB_OBJ, null, 'DROP TABLE predios']]]],
sb18b: ['cinema', 'DROP VIEW v_longos', [
  [0, 'a view', 'Uma view é uma consulta salva com nome.', ['objetos', labObj('v_longos'), null, 'CREATE VIEW v_longos AS SELECT titulo FROM filmes WHERE duracao_min > 150']],
  [0, 'DROP VIEW', 'A view some; a tabela filmes e seus dados ficam.', ['objetos depois', LAB_OBJ, null, 'CREATE VIEW v_longos AS SELECT titulo FROM filmes WHERE duracao_min > 150; DROP VIEW v_longos']]]],
xc01: ['loja', "INSERT INTO pedidos (id, cliente_id, data, status)\nVALUES (9, 6, '2025-04-10', 'pendente')", [
  [0, 'antes', 'O próximo id livre é 9.', ['pedidos', 'SELECT * FROM pedidos']],
  [1, 'VALUES', 'Uma linha nova, um valor por coluna.', ['pedidos depois', `SELECT *${labW('id = 9')} FROM pedidos`, null, "INSERT INTO pedidos (id, cliente_id, data, status)\nVALUES (9, 6, '2025-04-10', 'pendente')"]]]],
xc02: ['loja', "INSERT INTO clientes VALUES\n  (8, 'Hélio Braga', 'Olinda', 'PE'),\n  (9, 'Íris Nobre', 'Santos', 'SP')", [
  [0, 'antes', 'A tabela antes.', ['clientes', 'SELECT * FROM clientes']],
  [1, 'várias linhas', 'Um só INSERT, com cada linha entre parênteses, separadas por vírgula.', ['clientes depois', `SELECT *${labW('id > 7')} FROM clientes`, null, "INSERT INTO clientes VALUES\n  (8, 'Hélio Braga', 'Olinda', 'PE'),\n  (9, 'Íris Nobre', 'Santos', 'SP')"]]]],
xc03: ['loja', "UPDATE produtos\nSET preco = preco * 0.90\nWHERE categoria = 'Móveis'", [
  [2, 'WHERE', 'Só os móveis entram.', ['produtos', `SELECT nome, categoria, preco${labW("categoria = 'Móveis'")} FROM produtos`, [1]]],
  [1, 'conta', 'Multiplicar por 0.90 tira 10%; por 1.10 soma 10%.', ['produtos depois', `SELECT nome, categoria, ROUND(preco, 2) AS preco${labW("categoria = 'Móveis'")} FROM produtos`, [2], "UPDATE produtos\nSET preco = preco * 0.90\nWHERE categoria = 'Móveis'"]]]],
xc04: ['loja', "UPDATE pedidos\nSET status = 'cancelado'\nWHERE status = 'pendente' AND data < '2025-03-10'", [
  [2, 'duas condições', 'AND exige as duas. Datas em AAAA-MM-DD comparam como texto.', ['pedidos', `SELECT id, data, status${labW("status = 'pendente' AND data < '2025-03-10'")} FROM pedidos`, [1, 2]]],
  [1, 'SET', 'Muda só quem passou.', ['pedidos depois', `SELECT id, data, status${labW('id = 5')} FROM pedidos`, [2], "UPDATE pedidos\nSET status = 'cancelado'\nWHERE status = 'pendente' AND data < '2025-03-10'"]]]],
xc05: ['loja', 'DELETE FROM itens_pedido WHERE pedido_id = 5;\nDELETE FROM pedidos WHERE id = 5', [
  [1, 'tentativa', 'O pedido 5 tem itens apontando para ele: o banco recusa.', ['só o pedido', '', null, '!DELETE FROM pedidos WHERE id = 5']],
  [0, '1º os filhos', 'Apague primeiro as linhas que apontam.', ['itens_pedido', `SELECT id, pedido_id, produto_id${labK('pedido_id <> 5')} FROM itens_pedido`, [1]]],
  [1, '2º o pai', 'Sem itens, o pedido pode sair.', ['pedidos depois', 'SELECT id, status FROM pedidos', null, 'DELETE FROM itens_pedido WHERE pedido_id = 5;\nDELETE FROM pedidos WHERE id = 5']]]],
xc06: ['loja', LAB_CUPONS, [
  [3, 'CHECK', 'BETWEEN inclui as pontas. Fora disso, o banco recusa.', ['desconto 80', '', null, `!${LAB_CUPONS}; INSERT INTO cupons VALUES (1, 1, 80)`]],
  [2, 'REFERENCES', 'Cliente inexistente também é recusado.', ['cliente 99', '', null, `!${LAB_CUPONS}; INSERT INTO cupons VALUES (1, 99, 10)`]],
  [0, 'estrutura', 'A tabela criada.', ['cupons', labCols('cupons', 'desconto'), null, LAB_CUPONS]]]],
xc07: ['loja', 'ALTER TABLE clientes\nADD COLUMN ativo INTEGER NOT NULL DEFAULT 1', [
  [0, 'antes', 'Estrutura atual.', ['clientes', labCols('clientes', '')]],
  [1, 'ADD COLUMN', 'Tipo, NOT NULL e DEFAULT vão junto do nome.', ['estrutura depois', labCols('clientes', 'ativo'), null, 'ALTER TABLE clientes\nADD COLUMN ativo INTEGER NOT NULL DEFAULT 1']],
  [1, 'dados', 'As linhas antigas recebem o padrão.', ['clientes', 'SELECT id, nome, ativo FROM clientes', [2], 'ALTER TABLE clientes\nADD COLUMN ativo INTEGER NOT NULL DEFAULT 1']]]],
xc08: ['loja', LAB_VIEW, [
  [1, 'a consulta', 'A view guarda a consulta, não uma cópia dos dados.', ['consulta', "SELECT nome, preco FROM produtos WHERE categoria = 'Periféricos'"]],
  [2, 'sempre atual', 'Um produto novo aparece na view sem recriá-la.', ['depois de um INSERT', `SELECT *${labW("nome = 'Microfone'")} FROM v_perifericos`, null, `${LAB_VIEW}; INSERT INTO produtos VALUES (8, 'Microfone', 'Periféricos', 260)`]],
  [0, 'usar', 'Depois de criada, consulta-se como uma tabela.', ['SELECT * FROM v_perifericos', 'SELECT * FROM v_perifericos', null, LAB_VIEW]]]],
xc09: ['loja', 'CREATE INDEX idx_itens_produto\nON itens_pedido (produto_id)', [
  [1, 'sem índice', 'Para achar um produto, o banco percorre a tabela toda (SCAN).', ['plano de WHERE produto_id = 2', 'EXPLAIN QUERY PLAN SELECT * FROM itens_pedido WHERE produto_id = 2', [3]]],
  [0, 'com índice', 'Agora vai direto às linhas (SEARCH USING INDEX). Os dados não mudam.', ['plano de WHERE produto_id = 2', 'EXPLAIN QUERY PLAN SELECT * FROM itens_pedido WHERE produto_id = 2', [3], 'CREATE INDEX idx_itens_produto\nON itens_pedido (produto_id)']],
  [1, 'no catálogo', 'O índice é um objeto do banco, ligado a uma tabela.', ['índices', "SELECT name AS indice, tbl_name AS tabela FROM sqlite_master WHERE type = 'index'", null, 'CREATE INDEX idx_itens_produto\nON itens_pedido (produto_id)']]]],

/* ── fase 4 ── */
'window-rank': ['loja', 'SELECT categoria, nome, preco\nFROM (SELECT categoria, nome, preco,\n  RANK() OVER (PARTITION BY categoria ORDER BY preco) AS r\n  FROM produtos)\nWHERE r = 1', [
  [2, 'PARTITION BY', 'A janela separa por categoria, sem juntar linhas.', ['partições', `SELECT categoria, nome, preco${labG('categoria')} FROM produtos ORDER BY categoria, preco`, [0]]],
  [2, 'RANK', 'Dentro de cada partição numera pela ordem pedida (aqui, do mais barato).', ['com posição', `SELECT categoria, nome, preco, RANK() OVER (PARTITION BY categoria ORDER BY preco) AS r${labG('categoria')} FROM produtos ORDER BY categoria, r`, [3]]],
  [4, 'filtro por fora', 'O WHERE não enxerga a janela na mesma consulta: filtre numa consulta de fora.', ['resultado', 'SELECT categoria, nome, preco FROM (SELECT categoria, nome, preco, RANK() OVER (PARTITION BY categoria ORDER BY preco) AS r FROM produtos) WHERE r = 1']]]],
sbSuba: ['cinema', 'SELECT titulo, ano\nFROM filmes\nWHERE ano < (SELECT AVG(ano) FROM filmes)', [
  [2, '1º a de dentro', 'A subconsulta devolve um único valor.', ['AVG(ano)', 'SELECT ROUND(AVG(ano), 1) AS media FROM filmes']],
  [2, '2º a de fora', 'Cada linha é comparada com esse valor.', ['filmes', `SELECT titulo, ano${labK('ano < (SELECT AVG(ano) FROM filmes)')} FROM filmes`, [1]]],
  [0, 'resultado', 'Filmes abaixo da média de ano.', ['resultado', 'SELECT titulo, ano FROM filmes WHERE ano < (SELECT AVG(ano) FROM filmes)']]]],
sbSubb: ['cinema', 'SELECT titulo\nFROM filmes\nWHERE id IN (SELECT filme_id FROM bilheteria\n             WHERE vendas_nacional > 40)', [
  [2, 'lista', 'A subconsulta devolve uma lista de ids.', ['ids', 'SELECT filme_id FROM bilheteria WHERE vendas_nacional > 40']],
  [2, 'IN', 'A consulta de fora mantém quem está na lista.', ['filmes', `SELECT id, titulo${labK('id IN (SELECT filme_id FROM bilheteria WHERE vendas_nacional > 40)')} FROM filmes`, [0]]],
  [0, 'resultado', 'Só o título, sem precisar de JOIN.', ['resultado', 'SELECT titulo FROM filmes WHERE id IN (SELECT filme_id FROM bilheteria WHERE vendas_nacional > 40)']]]],
sbSeta: ['cinema', "SELECT nome FROM equipe WHERE predio = 'Anexo A'\nUNION\nSELECT nome FROM equipe WHERE funcao = 'Artista'\nORDER BY nome", [
  [0, 'duas listas', 'As duas consultas precisam ter as mesmas colunas.', ['Anexo A', "SELECT nome FROM equipe WHERE predio = 'Anexo A'"], ['artistas', "SELECT nome FROM equipe WHERE funcao = 'Artista'"]],
  [1, 'outros operadores', 'UNION empilha e tira repetidos. INTERSECT fica só com quem está nas duas.', ['com INTERSECT', "SELECT nome FROM equipe WHERE predio = 'Anexo A' INTERSECT SELECT nome FROM equipe WHERE funcao = 'Artista'"]],
  [3, 'ORDER BY', 'Um único ORDER BY, no fim, ordena o conjunto.', ['resultado', "SELECT nome FROM equipe WHERE predio = 'Anexo A' UNION SELECT nome FROM equipe WHERE funcao = 'Artista' ORDER BY nome"]]]],
sbSetb: ['cinema', 'SELECT nome FROM predios\nEXCEPT\nSELECT predio FROM equipe', [
  [0, 'primeira', 'Todos os prédios.', ['predios', 'SELECT nome FROM predios']],
  [2, 'segunda', 'Os prédios usados pela equipe.', ['equipe', 'SELECT DISTINCT predio FROM equipe']],
  [1, 'EXCEPT', 'Fica o que está na primeira e não está na segunda.', ['resultado', 'SELECT nome FROM predios EXCEPT SELECT predio FROM equipe']]]],
xd01: ['loja', 'SELECT nome, preco\nFROM produtos\nWHERE preco < (SELECT AVG(preco) FROM produtos)', [
  [2, 'a média', 'A subconsulta escalar devolve um valor só.', ['AVG(preco)', 'SELECT ROUND(AVG(preco), 2) AS media FROM produtos']],
  [2, 'comparação', 'Cada preço é comparado com a média.', ['produtos', `SELECT nome, preco${labK('preco < (SELECT AVG(preco) FROM produtos)')} FROM produtos`, [1]]],
  [0, 'resultado', 'Abaixo da média.', ['resultado', 'SELECT nome, preco FROM produtos WHERE preco < (SELECT AVG(preco) FROM produtos)']]]],
xd02: ['loja', "SELECT nome\nFROM clientes\nWHERE id IN (SELECT cliente_id FROM pedidos\n             WHERE status = 'pendente')", [
  [2, 'lista', 'A subconsulta devolve os cliente_id.', ['ids', "SELECT cliente_id FROM pedidos WHERE status = 'pendente'"]],
  [2, 'IN', 'Fica quem está na lista, uma vez só, mesmo com vários pedidos.', ['clientes', `SELECT id, nome${labK("id IN (SELECT cliente_id FROM pedidos WHERE status = 'pendente')")} FROM clientes`, [0]]],
  [0, 'resultado', 'Os nomes.', ['resultado', "SELECT nome FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos WHERE status = 'pendente')"]]]],
xd03: ['loja', "SELECT c.nome\nFROM clientes c\nWHERE NOT EXISTS (SELECT 1 FROM pedidos p\n  WHERE p.cliente_id = c.id AND p.status = 'entregue')", [
  [2, 'por cliente', 'Para cada cliente, a subconsulta procura um pedido dele.', ['pedidos entregues', "SELECT cliente_id, id FROM pedidos WHERE status = 'entregue' ORDER BY cliente_id", [0]]],
  [2, 'NOT EXISTS', 'Passa quem a busca não encontra nada.', ['clientes', `SELECT c.id, c.nome${labK("NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status = 'entregue')")} FROM clientes c`]],
  [0, 'resultado', 'Sem nenhum pedido entregue.', ['resultado', "SELECT c.nome FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status = 'entregue')"]]]],
xd04: ['loja', "SELECT c.nome\nFROM clientes c\nWHERE EXISTS (SELECT 1 FROM pedidos p\n  WHERE p.cliente_id = c.id AND p.status = 'cancelado')", [
  [2, 'por cliente', 'EXISTS só pergunta se há ao menos uma linha; o SELECT 1 não importa.', ['pedidos cancelados', "SELECT cliente_id, id FROM pedidos WHERE status = 'cancelado'", [0]]],
  [2, 'EXISTS', 'Passa quem tem.', ['clientes', `SELECT c.id, c.nome${labK("EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status = 'cancelado')")} FROM clientes c`]],
  [0, 'resultado', 'Quem tem pedido cancelado.', ['resultado', "SELECT c.nome FROM clientes c WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status = 'cancelado')"]]]],
xd05: ['loja', "SELECT id,\n  CASE WHEN data < '2025-03-01' THEN 'antigo'\n       ELSE 'recente' END AS periodo\nFROM pedidos", [
  [3, 'FROM', 'CASE é avaliado linha por linha.', ['pedidos', 'SELECT id, data FROM pedidos', [1]]],
  [1, 'WHEN e ELSE', 'O primeiro WHEN verdadeiro vence; o ELSE pega o resto. END fecha.', ['resultado', "SELECT id, CASE WHEN data < '2025-03-01' THEN 'antigo' ELSE 'recente' END AS periodo FROM pedidos", [1]]]]],
xd06: ['loja', "SELECT CASE WHEN quantidade = 1 THEN 'um'\n            ELSE 'varios' END AS tipo,\n       COUNT(*) AS qtd\nFROM itens_pedido\nGROUP BY tipo", [
  [0, 'CASE cria a coluna', 'Primeiro cada linha ganha um rótulo.', ['itens', `SELECT id, quantidade, CASE WHEN quantidade = 1 THEN 'um' ELSE 'varios' END AS tipo${labG('quantidade = 1')} FROM itens_pedido ORDER BY tipo`, [2]]],
  [4, 'GROUP BY', 'Depois o rótulo vira o grupo.', ['resultado', "SELECT CASE WHEN quantidade = 1 THEN 'um' ELSE 'varios' END AS tipo, COUNT(*) AS qtd FROM itens_pedido GROUP BY tipo", [1]]]]],
xd07: ['loja', 'WITH t AS (\n  SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id)\nSELECT cliente_id, n FROM t\nWHERE n > (SELECT AVG(n) FROM t)', [
  [1, 'WITH', 'A CTE dá nome a um resultado intermediário.', ['t', 'SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id', [1]]],
  [3, 'usar duas vezes', 'O mesmo t serve para a lista e para a média.', ['média de t', 'SELECT AVG(n) AS media FROM (SELECT COUNT(*) AS n FROM pedidos GROUP BY cliente_id)']],
  [3, 'resultado', 'Quem passa da média.', ['resultado', 'WITH t AS (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id) SELECT cliente_id, n FROM t WHERE n > (SELECT AVG(n) FROM t)']]]],
xd08: ['rh', 'SELECT nome, salario,\n  RANK() OVER (ORDER BY salario) AS posicao\nFROM funcionarios\nWHERE departamento_id = 20\nORDER BY posicao, nome', [
  [1, 'RANK', 'Empate divide a posição e a próxima é pulada; DENSE_RANK não pula.', ['RANK × DENSE_RANK', `SELECT nome, salario, RANK() OVER (ORDER BY salario) AS "rank", DENSE_RANK() OVER (ORDER BY salario) AS "dense"${labW('salario = 6000')} FROM funcionarios WHERE departamento_id = 20 ORDER BY salario, nome`, [2]]],
  [4, 'resultado', 'O ORDER BY de fora ordena a saída.', ['resultado', 'SELECT nome, salario, RANK() OVER (ORDER BY salario) AS posicao FROM funcionarios WHERE departamento_id = 20 ORDER BY posicao, nome', [2]]]]],
xd09: ['rh', 'SELECT nome, departamento_id,\n  COUNT(*) OVER (PARTITION BY departamento_id) AS colegas\nFROM funcionarios\nWHERE departamento_id IN (30, 40)', [
  [1, 'PARTITION BY', 'Separa por departamento.', ['partições', `SELECT nome, departamento_id${labG('departamento_id')} FROM funcionarios WHERE departamento_id IN (30, 40) ORDER BY departamento_id`, [1]]],
  [1, 'sem juntar linhas', 'Diferente do GROUP BY: cada pessoa continua na lista, com o número do seu grupo.', ['resultado', 'SELECT nome, departamento_id, COUNT(*) OVER (PARTITION BY departamento_id) AS colegas FROM funcionarios WHERE departamento_id IN (30, 40)', [2]]]]],
xd10: ['loja', 'SELECT id, quantidade,\n  SUM(quantidade) OVER (ORDER BY id) AS acumulado\nFROM itens_pedido\nWHERE pedido_id <= 3\nORDER BY id', [
  [3, 'linhas', 'Os itens em ordem.', ['itens', 'SELECT id, quantidade FROM itens_pedido WHERE pedido_id <= 3 ORDER BY id', [1]]],
  [1, 'soma acumulada', 'Com ORDER BY dentro do OVER, cada linha soma ela e as anteriores.', ['resultado', 'SELECT id, quantidade, SUM(quantidade) OVER (ORDER BY id) AS acumulado FROM itens_pedido WHERE pedido_id <= 3 ORDER BY id', [2]]]]],
xd11: ['loja', 'SELECT id FROM produtos\nEXCEPT\nSELECT produto_id FROM itens_pedido WHERE pedido_id <= 3', [
  [0, 'primeira', 'Todos os produtos.', ['produtos', 'SELECT id FROM produtos']],
  [2, 'segunda', 'Os que saíram nos pedidos 1 a 3.', ['vendidos', 'SELECT produto_id FROM itens_pedido WHERE pedido_id <= 3']],
  [1, 'EXCEPT', 'Primeira menos segunda, sem repetidos.', ['resultado', 'SELECT id FROM produtos EXCEPT SELECT produto_id FROM itens_pedido WHERE pedido_id <= 3']]]],
xd12: ['loja', "SELECT cliente_id FROM pedidos WHERE status = 'entregue'\nINTERSECT\nSELECT cliente_id FROM pedidos WHERE status = 'cancelado'", [
  [0, 'primeira', 'Quem tem pedido entregue.', ['entregue', "SELECT cliente_id FROM pedidos WHERE status = 'entregue'"]],
  [2, 'segunda', 'Quem tem pedido cancelado.', ['cancelado', "SELECT cliente_id FROM pedidos WHERE status = 'cancelado'"]],
  [1, 'INTERSECT', 'Só quem aparece nas duas.', ['resultado', "SELECT cliente_id FROM pedidos WHERE status = 'entregue' INTERSECT SELECT cliente_id FROM pedidos WHERE status = 'cancelado'"]]]],
xd13: ['loja', "SELECT 'PE' AS origem, cidade FROM clientes WHERE estado = 'PE'\nUNION ALL\nSELECT 'SP', cidade FROM clientes WHERE estado = 'SP'", [
  [0, 'duas listas', 'Um texto fixo no SELECT marca de onde veio cada linha.', ['PE', "SELECT 'PE' AS origem, cidade FROM clientes WHERE estado = 'PE'"], ['SP', "SELECT 'SP' AS origem, cidade FROM clientes WHERE estado = 'SP'"]],
  [1, 'UNION ALL', 'Empilha tudo, mantendo repetidos (Recife aparece duas vezes). UNION tiraria.', ['resultado', "SELECT 'PE' AS origem, cidade FROM clientes WHERE estado = 'PE' UNION ALL SELECT 'SP', cidade FROM clientes WHERE estado = 'SP'"]]]],
xd14: ['rh', 'SELECT f.nome, f.salario\nFROM funcionarios f\nWHERE f.salario < (SELECT AVG(salario) FROM funcionarios\n  WHERE departamento_id = f.departamento_id)', [
  [3, 'correlacionada', 'A subconsulta usa o departamento da linha de fora: a média muda de linha para linha.', ['média de cada um', 'SELECT nome, departamento_id, salario, (SELECT ROUND(AVG(salario)) FROM funcionarios WHERE departamento_id = f.departamento_id) AS media_dele FROM funcionarios f ORDER BY departamento_id', [3]]],
  [2, 'comparação', 'Fica quem ganha menos que a média do próprio departamento.', ['resultado', 'SELECT f.nome, f.salario FROM funcionarios f WHERE f.salario < (SELECT AVG(salario) FROM funcionarios WHERE departamento_id = f.departamento_id)']]]],
xd15: ['cinema', 'SELECT f.titulo, b.vendas_nacional\nFROM filmes f\nJOIN bilheteria b ON b.filme_id = f.id\nWHERE b.vendas_nacional > (SELECT AVG(vendas_nacional) FROM bilheteria)', [
  [3, 'a média', 'Calculada uma vez, sobre toda a bilheteria.', ['média', 'SELECT ROUND(AVG(vendas_nacional), 2) AS media FROM bilheteria']],
  [3, 'comparação', 'Cada filme contra a média.', ['tabela combinada', `SELECT f.titulo, b.vendas_nacional${labK('b.vendas_nacional > (SELECT AVG(vendas_nacional) FROM bilheteria)')} FROM filmes f JOIN bilheteria b ON b.filme_id = f.id`, [1]]],
  [0, 'resultado', 'Acima da média.', ['resultado', 'SELECT f.titulo, b.vendas_nacional FROM filmes f JOIN bilheteria b ON b.filme_id = f.id WHERE b.vendas_nacional > (SELECT AVG(vendas_nacional) FROM bilheteria)']]]],
xd16: ['cinema', 'SELECT funcao, nome, anos_casa\nFROM (SELECT funcao, nome, anos_casa,\n  RANK() OVER (PARTITION BY funcao ORDER BY anos_casa DESC) AS r\n  FROM equipe)\nWHERE r = 1', [
  [2, 'posição no grupo', 'RANK numera dentro de cada função, do maior para o menor.', ['com posição', `SELECT funcao, nome, anos_casa, RANK() OVER (PARTITION BY funcao ORDER BY anos_casa DESC) AS r${labG('funcao')} FROM equipe ORDER BY funcao, r`, [3]]],
  [4, 'só o 1º', 'Filtrar r = 1 por fora devolve a linha inteira do maior, não só o número.', ['resultado', 'SELECT funcao, nome, anos_casa FROM (SELECT funcao, nome, anos_casa, RANK() OVER (PARTITION BY funcao ORDER BY anos_casa DESC) AS r FROM equipe) WHERE r = 1']]]]
};

/* fase 4, reforço: Window Functions (wf01–wf11) e CTEs (cte01–cte08). R = mesma consulta mostrada, em uma linha */
const labR = (sql, hc) => ['resultado', sql.replace(/\s*\n\s*/g, ' '), hc];
const labPart = (cols, tab, where, key) => [`partições`, `SELECT ${cols}${labG(key)} FROM ${tab}${where ? ' WHERE ' + where : ''} ORDER BY ${key}, id`, [0]];
const LAB_WF = {
wf01: ['loja', "SELECT nome, preco,\n  AVG(preco) OVER () AS media\nFROM produtos\nWHERE categoria = 'Periféricos'", [
  [3, 'WHERE primeiro', 'A janela só enxerga as linhas que passaram pelo WHERE.', ['periféricos', "SELECT nome, preco FROM produtos WHERE categoria = 'Periféricos'", [1]]],
  [1, 'OVER () vazio', 'Uma janela com todas as linhas: a mesma média em cada uma, e nenhuma some.', labR("SELECT nome, preco,\n  AVG(preco) OVER () AS media\nFROM produtos\nWHERE categoria = 'Periféricos'", [2])]]],
wf02: ['rh', 'SELECT nome, salario,\n  MIN(salario) OVER (PARTITION BY departamento_id) AS menor_do_dep\nFROM funcionarios\nWHERE departamento_id IN (20, 40)', [
  [1, 'PARTITION BY', 'Cada departamento é uma janela (uma cor).', labPart('nome, departamento_id, salario', 'funcionarios', 'departamento_id IN (20, 40)', 'departamento_id')],
  [1, 'MIN por grupo', 'O menor salário do grupo aparece em todas as linhas dele.', labR('SELECT nome, salario,\n  MIN(salario) OVER (PARTITION BY departamento_id) AS menor_do_dep\nFROM funcionarios\nWHERE departamento_id IN (20, 40)', [2])]]],
wf03: ['loja', 'SELECT cliente_id, data,\n  ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY id DESC) AS recente\nFROM pedidos', [
  [1, 'PARTITION BY', 'Os pedidos de cada cliente formam um grupo.', labPart('cliente_id, id', 'pedidos', '', 'cliente_id')],
  [1, 'ROW_NUMBER', 'Numera 1, 2, 3... dentro do grupo, aqui do pedido de id maior para o menor.', labR('SELECT cliente_id, data,\n  ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY id DESC) AS recente\nFROM pedidos', [2])]]],
wf04: ['rh', 'SELECT nome, salario,\n  RANK() OVER (ORDER BY salario DESC) AS rk,\n  DENSE_RANK() OVER (ORDER BY salario DESC) AS dn\nFROM funcionarios\nWHERE salario >= 4500', [
  [1, 'RANK', 'Os dois de 6000 empatam em 6 e o próximo pula para 8.', labR('SELECT nome, salario,\n  RANK() OVER (ORDER BY salario DESC) AS rk,\n  DENSE_RANK() OVER (ORDER BY salario DESC) AS dn\nFROM funcionarios\nWHERE salario >= 4500', [2, 3])],
  [2, 'DENSE_RANK', 'Sem pular: depois do empate em 6 vem o 7.', ['empate', 'SELECT nome, salario, RANK() OVER (ORDER BY salario DESC) AS rk, DENSE_RANK() OVER (ORDER BY salario DESC) AS dn FROM funcionarios WHERE salario >= 4500', [3]]]]],
wf05: ['rh', 'SELECT nome, admissao, salario,\n  SUM(salario) OVER (ORDER BY admissao) AS acumulado\nFROM funcionarios\nWHERE departamento_id = 10\nORDER BY admissao', [
  [3, 'a ordem da janela', 'As linhas na ordem do ORDER BY de dentro do OVER.', ['depto 10', 'SELECT nome, admissao, salario FROM funcionarios WHERE departamento_id = 10 ORDER BY admissao', [2]]],
  [1, 'soma acumulada', 'Cada linha soma ela e todas as de cima.', labR('SELECT nome, admissao, salario,\n  SUM(salario) OVER (ORDER BY admissao) AS acumulado\nFROM funcionarios\nWHERE departamento_id = 10\nORDER BY admissao', [3])]]],
wf06: ['rh', 'SELECT nome, salario,\n  AVG(salario) OVER (ORDER BY admissao\n    ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS media_2\nFROM funcionarios\nWHERE departamento_id = 20\nORDER BY admissao', [
  [2, 'o quadro anda', 'Cada linha olha a anterior e ela mesma. A primeira só tem ela.', labR('SELECT nome, salario,\n  AVG(salario) OVER (ORDER BY admissao\n    ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS media_2\nFROM funcionarios\nWHERE departamento_id = 20\nORDER BY admissao', [1, 2])]]],
wf07: ['loja', "SELECT id, cliente_id, data,\n  LAG(data, 1, 'nenhum') OVER (PARTITION BY cliente_id ORDER BY data) AS antes\nFROM pedidos", [
  [1, 'PARTITION BY', 'Os pedidos de cada cliente.', labPart('cliente_id, id, data', 'pedidos', '', 'cliente_id')],
  [1, 'LAG com padrão', "O 3º argumento troca o NULL do primeiro pedido de cada cliente por 'nenhum'.", labR("SELECT id, cliente_id, data,\n  LAG(data, 1, 'nenhum') OVER (PARTITION BY cliente_id ORDER BY data) AS antes\nFROM pedidos", [3])]]],
wf08: ['loja', 'SELECT nome, preco,\n  ROUND(preco * 100.0 / SUM(preco) OVER (), 1) AS pct\nFROM produtos', [
  [1, 'o total', 'A janela vazia soma todos os preços.', ['total', 'SELECT SUM(preco) AS total FROM produtos']],
  [1, 'preço ÷ total', 'Cada preço dividido pelo total; os percentuais somam 100.', labR('SELECT nome, preco,\n  ROUND(preco * 100.0 / SUM(preco) OVER (), 1) AS pct\nFROM produtos', [2])]]],
wf09: ['rh', 'SELECT nome, salario,\n  NTILE(3) OVER (ORDER BY salario DESC, id) AS faixa\nFROM funcionarios\nWHERE departamento_id = 20', [
  [1, 'NTILE(3)', '5 linhas em 3 faixas: 2, 2 e 1. As primeiras faixas ficam com a sobra.', labR('SELECT nome, salario,\n  NTILE(3) OVER (ORDER BY salario DESC, id) AS faixa\nFROM funcionarios\nWHERE departamento_id = 20', [2])]]],
wf10: ['rh', 'SELECT nome, departamento_id,\n  FIRST_VALUE(nome) OVER (PARTITION BY departamento_id\n    ORDER BY salario DESC) AS maior_salario\nFROM funcionarios\nWHERE departamento_id IN (10, 40)', [
  [1, 'FIRST_VALUE', 'O nome da primeira linha de cada grupo, na ordem pedida (maior salário). Para LAST_VALUE, amplie o quadro com ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.', labR('SELECT nome, departamento_id,\n  FIRST_VALUE(nome) OVER (PARTITION BY departamento_id\n    ORDER BY salario DESC) AS maior_salario\nFROM funcionarios\nWHERE departamento_id IN (10, 40)', [2])]]],
wf11: ['rh', 'SELECT departamento_id, nome, salario\nFROM (SELECT departamento_id, nome, salario,\n  ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario) AS n\n  FROM funcionarios WHERE departamento_id IS NOT NULL) AS q\nWHERE n = 1', [
  [2, 'numerar', 'ROW_NUMBER do menor salário para o maior, em cada departamento.', ['com número', `SELECT departamento_id, nome, salario, ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario) AS n${labG('departamento_id')} FROM funcionarios WHERE departamento_id IS NOT NULL ORDER BY departamento_id, n`, [3]]],
  [4, 'filtro por fora', 'O WHERE n = 1 fica na consulta de fora e guarda o menor de cada departamento.', labR('SELECT departamento_id, nome, salario\nFROM (SELECT departamento_id, nome, salario,\n  ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario) AS n\n  FROM funcionarios WHERE departamento_id IS NOT NULL) AS q\nWHERE n = 1')]]],
cte01: ['loja', 'WITH baratos AS (\n  SELECT nome, categoria FROM produtos\n  WHERE preco < 200)\nSELECT categoria, COUNT(*) AS qtd\nFROM baratos\nGROUP BY categoria', [
  [0, 'WITH', 'A CTE baratos é uma tabela com nome, que só vale neste comando.', ['baratos', 'SELECT nome, categoria FROM produtos WHERE preco < 200', [1]]],
  [4, 'consulta de fora', 'Lê baratos como se fosse uma tabela e agrupa.', labR('WITH baratos AS (\n  SELECT nome, categoria FROM produtos\n  WHERE preco < 200)\nSELECT categoria, COUNT(*) AS qtd\nFROM baratos\nGROUP BY categoria')]]],
cte02: ['loja', 'WITH por_pedido AS (\n  SELECT pedido_id, SUM(quantidade) AS itens\n  FROM itens_pedido GROUP BY pedido_id),\nmaiores AS (\n  SELECT pedido_id FROM por_pedido WHERE itens >= 2)\nSELECT p.id, p.data\nFROM pedidos p JOIN maiores m ON m.pedido_id = p.id', [
  [0, '1ª CTE', 'Soma os itens de cada pedido.', ['por_pedido', 'SELECT pedido_id, SUM(quantidade) AS itens FROM itens_pedido GROUP BY pedido_id', [1]]],
  [3, '2ª CTE lê a 1ª', 'maiores usa por_pedido: fica quem tem 2 itens ou mais.', ['maiores', 'SELECT pedido_id FROM (SELECT pedido_id, SUM(quantidade) AS itens FROM itens_pedido GROUP BY pedido_id) WHERE itens >= 2', [0]]],
  [6, 'consulta final', 'Junta maiores com pedidos.', labR('WITH por_pedido AS (\n  SELECT pedido_id, SUM(quantidade) AS itens\n  FROM itens_pedido GROUP BY pedido_id),\nmaiores AS (\n  SELECT pedido_id FROM por_pedido WHERE itens >= 2)\nSELECT p.id, p.data\nFROM pedidos p JOIN maiores m ON m.pedido_id = p.id')]]],
cte03: ['rh', 'WITH media AS (\n  SELECT AVG(salario) AS m FROM funcionarios\n  WHERE departamento_id = 20)\nSELECT f.nome, f.salario\nFROM funcionarios f CROSS JOIN media\nWHERE f.salario < media.m AND f.departamento_id = 20', [
  [0, 'a média, uma vez', 'A CTE tem uma linha só: a média do departamento 20.', ['media', 'SELECT AVG(salario) AS m FROM funcionarios WHERE departamento_id = 20']],
  [4, 'CROSS JOIN', 'Cada funcionário ganha a média ao lado e pode ser comparado.', ['com a média', `SELECT f.nome, f.salario, m.m AS media${labK('f.salario < m.m')} FROM funcionarios f CROSS JOIN (SELECT AVG(salario) AS m FROM funcionarios WHERE departamento_id = 20) m WHERE f.departamento_id = 20`, [1]]],
  [5, 'resultado', 'Só quem está abaixo da média.', labR('WITH media AS (\n  SELECT AVG(salario) AS m FROM funcionarios\n  WHERE departamento_id = 20)\nSELECT f.nome, f.salario\nFROM funcionarios f CROSS JOIN media\nWHERE f.salario < media.m AND f.departamento_id = 20')]]],
cte04: ['rh', 'WITH r AS (\n  SELECT nome, salario,\n    RANK() OVER (ORDER BY salario) AS pos\n  FROM funcionarios WHERE departamento_id = 20)\nSELECT nome, salario FROM r WHERE pos = 1', [
  [0, 'a CTE calcula a posição', 'Os dois de 6000 empatam em 1º (RANK repete a posição).', ['r', `SELECT nome, salario, RANK() OVER (ORDER BY salario) AS pos${labK('RANK() OVER (ORDER BY salario) = 1')} FROM funcionarios WHERE departamento_id = 20`, [2]]],
  [4, 'filtro por fora', 'Com a posição pronta na CTE, o WHERE pos = 1 funciona.', labR('WITH r AS (\n  SELECT nome, salario,\n    RANK() OVER (ORDER BY salario) AS pos\n  FROM funcionarios WHERE departamento_id = 20)\nSELECT nome, salario FROM r WHERE pos = 1')]]],
cte05: ['vazio', 'WITH RECURSIVE n(i) AS (\n  SELECT 5\n  UNION ALL\n  SELECT i + 5 FROM n WHERE i < 25)\nSELECT i FROM n', [
  [1, 'âncora', 'O ponto de partida: uma linha com i = 5.', ['âncora', 'SELECT 5 AS i']],
  [3, 'parte recursiva', 'Lê a própria CTE, soma 5 e repete. Para quando i < 25 deixa de valer.', ['1ª volta', 'SELECT 10 AS i']],
  [4, 'resultado', 'A âncora e todas as voltas, empilhadas.', labR('WITH RECURSIVE n(i) AS (\n  SELECT 5\n  UNION ALL\n  SELECT i + 5 FROM n WHERE i < 25)\nSELECT i FROM n')]]],
cte06: ['rh', 'WITH RECURSIVE chefia(id, nome, nivel) AS (\n  SELECT id, nome, 0 FROM funcionarios WHERE id = 2\n  UNION ALL\n  SELECT f.id, f.nome, c.nivel + 1\n  FROM funcionarios f JOIN chefia c ON f.gerente_id = c.id)\nSELECT nome, nivel FROM chefia', [
  [1, 'âncora', 'Começa em João Pires (id 2), nível 0.', ['âncora', 'SELECT id, nome, 0 AS nivel FROM funcionarios WHERE id = 2']],
  [4, 'desce um nível', 'Procura quem tem gerente_id igual ao id de quem já está na CTE.', ['quem responde ao João', 'SELECT id, nome, gerente_id FROM funcionarios WHERE gerente_id = 2', [2]]],
  [5, 'resultado', 'A recursão para quando ninguém responde a mais ninguém.', labR('WITH RECURSIVE chefia(id, nome, nivel) AS (\n  SELECT id, nome, 0 FROM funcionarios WHERE id = 2\n  UNION ALL\n  SELECT f.id, f.nome, c.nivel + 1\n  FROM funcionarios f JOIN chefia c ON f.gerente_id = c.id)\nSELECT nome, nivel FROM chefia')]]],
cte07: ['loja', 'WITH ped AS (\n  SELECT cliente_id, MAX(data) AS ultimo\n  FROM pedidos GROUP BY cliente_id)\nSELECT c.nome, p.ultimo\nFROM clientes c LEFT JOIN ped p ON p.cliente_id = c.id', [
  [0, 'a CTE', 'A data do último pedido de cada cliente que tem pedido.', ['ped', 'SELECT cliente_id, MAX(data) AS ultimo FROM pedidos GROUP BY cliente_id', [1]]],
  [4, 'LEFT JOIN', 'Quem não tem pedido continua na lista, com NULL.', ['resultado', `SELECT c.nome, p.ultimo${labW('p.ultimo IS NULL')} FROM clientes c LEFT JOIN (SELECT cliente_id, MAX(data) AS ultimo FROM pedidos GROUP BY cliente_id) p ON p.cliente_id = c.id`, [1]]]]],
cte08: ['loja', 'WITH tot AS (\n  SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id)\nSELECT cliente_id, n,\n  ROUND(n * 100.0 / (SELECT SUM(n) FROM tot), 1) AS pct\nFROM tot', [
  [0, 'uma CTE, dois usos', 'tot serve de tabela na consulta de fora e de base para o total.', ['tot', 'SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id', [1]], ['total', 'SELECT SUM(n) AS soma FROM (SELECT COUNT(*) AS n FROM pedidos GROUP BY cliente_id)']],
  [3, 'percentual', 'Cada contagem dividida pelo total, calculado uma vez só.', labR('WITH tot AS (\n  SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id)\nSELECT cliente_id, n,\n  ROUND(n * 100.0 / (SELECT SUM(n) FROM tot), 1) AS pct\nFROM tot', [1])]]]
};
Object.assign(LAB_EX, LAB_WF);

/* fase 4: Modelagem dimensional (dim01–dim10) */
const labFatoJoin = "SELECT f.venda_id, f.valor, e.id AS entrega, 'g' || f.venda_id AS _s FROM fato_vendas f JOIN entregas e ON e.venda_id = f.venda_id WHERE f.venda_id <= 3";
const LAB_DIM_CAT = "CREATE TABLE dim_categoria AS\nSELECT ROW_NUMBER() OVER (ORDER BY categoria) AS categoria_sk,\n  categoria\nFROM (SELECT DISTINCT categoria FROM vendas_brutas)";
const LAB_DIM_FATO = "INSERT INTO fato_mini\nSELECT v.id, p.produto_sk, v.valor\nFROM vendas_brutas v\nJOIN dim_produto p ON p.produto = v.produto";
const LAB_SCD = "UPDATE dim_cliente_scd\nSET valido_ate = '2025-05-31', atual = 0\nWHERE cliente_sk = 2;\nINSERT INTO dim_cliente_scd\nVALUES (5, 2, 'Bruno', 'Campinas',\n  '2025-06-01', '9999-12-31', 1)";
const LAB_DIM = {
dim01: ['dw', 'SELECT COUNT(*) AS linhas,\n  COUNT(DISTINCT categoria) AS categorias,\n  SUM(valor) AS receita\nFROM vendas_brutas', [
  [1, 'o que repete', 'A categoria se repete em várias linhas, com poucos valores diferentes: é dimensão.', ['linhas por categoria', 'SELECT categoria, COUNT(*) AS linhas FROM vendas_brutas GROUP BY categoria', [0]]],
  [2, 'o que soma', 'Cada venda tem o seu valor, e a soma tem sentido: é a medida do fato.', labR('SELECT COUNT(*) AS linhas,\n  COUNT(DISTINCT categoria) AS categorias,\n  SUM(valor) AS receita\nFROM vendas_brutas', [1, 2])]]],
dim02: ['dw', LAB_DIM_CAT, [
  [3, 'DISTINCT', 'Uma linha por categoria, sem repetição.', ['categorias únicas', 'SELECT DISTINCT categoria FROM vendas_brutas ORDER BY categoria', [0]]],
  [1, 'chave substituta', 'ROW_NUMBER numera 1, 2, ... e a tabela nova guarda o resultado.', ['dim_categoria', 'SELECT * FROM dim_categoria', [0], LAB_DIM_CAT]]]],
dim03: ['dw_dim', LAB_DIM_FATO, [
  [2, 'JOIN na dimensão', 'Cada venda encontra a linha do seu produto pela coluna produto.', ['venda + produto_sk', 'SELECT v.id, v.produto, p.produto_sk, v.valor FROM vendas_brutas v JOIN dim_produto p ON p.produto = v.produto', [2]]],
  [0, 'INSERT ... SELECT', 'O nome sai e a chave entra: o fato guarda só números.', ['fato_mini', 'SELECT * FROM fato_mini', [1, 2], 'CREATE TABLE fato_mini (venda_id INTEGER, produto_sk INTEGER, valor REAL);\n' + LAB_DIM_FATO]]]],
dim04: ['dw_star', 'SELECT p.produto, SUM(f.valor) AS receita\nFROM fato_vendas f\nJOIN dim_produto p ON p.produto_sk = f.produto_sk\nGROUP BY p.produto', [
  [1, 'o fato', 'Só chaves e valor: o nome do produto não está aqui.', ['fato_vendas', 'SELECT venda_id, produto_sk, valor FROM fato_vendas', [1, 2]]],
  [2, 'JOIN na dimensão', 'A chave leva ao nome do produto.', ['fato + produto', 'SELECT f.venda_id, p.produto, f.valor FROM fato_vendas f JOIN dim_produto p ON p.produto_sk = f.produto_sk', [1]]],
  [3, 'GROUP BY', 'Uma linha por produto, com a soma.', labR('SELECT p.produto, SUM(f.valor) AS receita\nFROM fato_vendas f\nJOIN dim_produto p ON p.produto_sk = f.produto_sk\nGROUP BY p.produto', [1])]]],
dim05: ['vazio', "WITH RECURSIVE d(data) AS (\n  SELECT '2025-12-30'\n  UNION ALL\n  SELECT date(data, '+1 day') FROM d WHERE data < '2026-01-02')\nSELECT data, strftime('%Y', data) AS ano\nFROM d", [
  [1, 'âncora', 'O primeiro dia do calendário.', ['âncora', "SELECT '2025-12-30' AS data"]],
  [3, 'um dia a mais', 'Cada volta soma 1 dia e para em 2026-01-02. O ano muda na virada.', labR("WITH RECURSIVE d(data) AS (\n  SELECT '2025-12-30'\n  UNION ALL\n  SELECT date(data, '+1 day') FROM d WHERE data < '2026-01-02')\nSELECT data, strftime('%Y', data) AS ano\nFROM d", [2])]]],
dim06: ['dw_star', 'SELECT f.venda_id, COUNT(*) AS linhas,\n  SUM(f.valor) AS valor_somado\nFROM fato_vendas f\nJOIN entregas e ON e.venda_id = f.venda_id\nWHERE f.venda_id <= 3\nGROUP BY f.venda_id', [
  [1, 'sem JOIN', 'Cada venda aparece uma vez no fato.', ['fato_vendas', 'SELECT venda_id, valor FROM fato_vendas WHERE venda_id <= 3', [1]]],
  [2, 'JOIN com entregas', 'A venda 1 e a venda 3 têm 2 entregas: cada uma repete (mesma cor).', ['depois do JOIN', labFatoJoin, [0, 1]]],
  [5, 'a soma infla', 'Linhas > 1 mostra a duplicação: o valor da venda foi somado mais de uma vez.', labR('SELECT f.venda_id, COUNT(*) AS linhas,\n  SUM(f.valor) AS valor_somado\nFROM fato_vendas f\nJOIN entregas e ON e.venda_id = f.venda_id\nWHERE f.venda_id <= 3\nGROUP BY f.venda_id', [1, 2])]]],
dim07: ['dw_star', "SELECT p.categoria, SUM(f.valor) AS receita\nFROM fato_vendas f\nJOIN dim_produto p ON p.produto_sk = f.produto_sk\nGROUP BY p.categoria\nUNION ALL\nSELECT 'Total', SUM(valor) FROM fato_vendas", [
  [3, 'subtotal', 'Uma linha por categoria.', ['por categoria', 'SELECT p.categoria, SUM(f.valor) AS receita FROM fato_vendas f JOIN dim_produto p ON p.produto_sk = f.produto_sk GROUP BY p.categoria', [1]]],
  [5, 'total', 'Sem GROUP BY: uma linha com a soma de tudo.', ['total', "SELECT 'Total' AS categoria, SUM(valor) AS receita FROM fato_vendas", [1]]],
  [4, 'UNION ALL', 'Empilha as duas: subtotais e, no fim, o total.', labR("SELECT p.categoria, SUM(f.valor) AS receita\nFROM fato_vendas f\nJOIN dim_produto p ON p.produto_sk = f.produto_sk\nGROUP BY p.categoria\nUNION ALL\nSELECT 'Total', SUM(valor) FROM fato_vendas", [1])]]],
dim08: ['dw_scd', LAB_SCD, [
  [0, 'fecha a antiga', 'O UPDATE só muda as datas e o marcador: o histórico fica.', ['depois do UPDATE', `SELECT cliente_sk, cliente, cidade, valido_ate, atual${labW('cliente_sk = 2')} FROM dim_cliente_scd`, [3, 4], "UPDATE dim_cliente_scd SET valido_ate = '2025-05-31', atual = 0 WHERE cliente_sk = 2"]],
  [3, 'insere a nova', 'Nova chave 5 para o mesmo cliente_id: Bruno agora tem duas versões.', ['depois do INSERT', `SELECT cliente_sk, cliente_id, cidade, valido_de, valido_ate, atual${labW('cliente_id = 2')} FROM dim_cliente_scd ORDER BY cliente_id, cliente_sk`, [2, 3], LAB_SCD]]]],
dim09: ['dw_scd2', "SELECT v.id, v.data, d.cidade\nFROM vendas_brutas v\nJOIN dim_cliente_scd d ON d.cliente = v.cliente\n  AND v.data BETWEEN d.valido_de AND d.valido_ate\nWHERE v.cliente = 'Ana'", [
  [2, 'duas versões', 'A Ana tem duas linhas na dimensão, cada uma com seu intervalo.', ['dim_cliente_scd (Ana)', "SELECT cliente_sk, cidade, valido_de, valido_ate FROM dim_cliente_scd WHERE cliente = 'Ana'", [1, 2, 3]]],
  [3, 'intervalo', 'A data da venda escolhe a versão: março cai em Salvador, o resto em Recife.', labR("SELECT v.id, v.data, d.cidade\nFROM vendas_brutas v\nJOIN dim_cliente_scd d ON d.cliente = v.cliente\n  AND v.data BETWEEN d.valido_de AND d.valido_ate\nWHERE v.cliente = 'Ana'", [1, 2])]]],
dim10: ['dw_bad', 'SELECT f.venda_id, f.cliente_sk\nFROM fato_vendas f\nLEFT JOIN dim_cliente c ON c.cliente_sk = f.cliente_sk\nWHERE c.cliente_sk IS NULL', [
  [2, 'LEFT JOIN', 'Mantém todas as vendas. Onde a dimensão não casa, vêm NULLs (linhas destacadas).', ['fato + dimensão', `SELECT f.venda_id, f.cliente_sk, c.cliente${labW('c.cliente_sk IS NULL')} FROM fato_vendas f LEFT JOIN dim_cliente c ON c.cliente_sk = f.cliente_sk`, [1, 2]]],
  [3, 'IS NULL', 'Só ficam as vendas órfãs: a chave 99 não existe na dimensão.', labR('SELECT f.venda_id, f.cliente_sk\nFROM fato_vendas f\nLEFT JOIN dim_cliente c ON c.cliente_sk = f.cliente_sk\nWHERE c.cliente_sk IS NULL', [0, 1])]]]
};
Object.assign(LAB_EX, LAB_DIM);

/* fase 1: Alias (al1–al4, xa10) e COUNT (ct1–ct5, xa11); fase 2: IS NULL / IS NOT NULL (xa13, xa14) */
const LAB_F1 = {
al1: ['cinema', 'SELECT titulo AS nome_do_filme,\n       ano AS lancamento\nFROM filmes', [
  [2, 'FROM', 'Os dados vêm da tabela filmes, com os nomes originais das colunas.', ['filmes', 'SELECT id, titulo, ano FROM filmes', [1, 2]]],
  [0, 'AS', 'AS dá outro nome só ao resultado: titulo vira nome_do_filme e ano vira lancamento. A tabela não muda.', labR('SELECT titulo AS nome_do_filme,\n       ano AS lancamento\nFROM filmes', [0, 1])]]],
xa10: ['loja', 'SELECT nome,\n       preco + 25 AS preco_com_frete\nFROM produtos', [
  [2, 'FROM', 'Cada linha de produtos tem nome e preco.', ['produtos', 'SELECT nome, preco FROM produtos', [0, 1]]],
  [1, 'A conta', 'O banco calcula preco + 25 em cada linha. Sem alias, o título da coluna seria a própria conta.', ['sem alias', 'SELECT nome, preco + 25 FROM produtos', [1]]],
  [1, 'AS', 'O alias dá um nome legível à coluna calculada.', labR('SELECT nome,\n       preco + 25 AS preco_com_frete\nFROM produtos', [1])]]],
al3: ['cinema', 'SELECT f.titulo, f.duracao_min\nFROM filmes AS f\nWHERE f.duracao_min > 140', [
  [1, 'FROM ... AS f', 'A tabela filmes ganha o apelido f. Daqui em diante, f.coluna aponta para ela.', ['filmes (f)', 'SELECT id, titulo, duracao_min FROM filmes', [1, 2]]],
  [2, 'WHERE', 'O filtro também usa f.duracao_min: só passa quem tem mais de 140 minutos.', ['filmes (f)', `SELECT id, titulo, duracao_min${labK('duracao_min > 140')} FROM filmes`, [2]]],
  [0, 'SELECT', 'As colunas saem sem o prefixo f.: o nome do resultado é o da coluna.', labR('SELECT f.titulo, f.duracao_min\nFROM filmes AS f\nWHERE f.duracao_min > 140', [0, 1])]]],
al4: ['cinema', 'SELECT nome AS "Nome completo",\n       anos_casa AS "Anos de casa"\nFROM equipe', [
  [2, 'FROM', 'A tabela equipe tem nome e anos_casa, sem espaços nos nomes.', ['equipe', 'SELECT nome, anos_casa FROM equipe', [0, 1]]],
  [0, 'Aspas duplas', 'Entre aspas duplas o alias aceita espaço e maiúscula, e o cabeçalho sai exatamente assim.', labR('SELECT nome AS "Nome completo",\n       anos_casa AS "Anos de casa"\nFROM equipe', [0, 1])]]],
al5: ['cinema', 'SELECT titulo, duracao_min - 100 AS extra\nFROM filmes\nWHERE duracao_min - 100 > 30\nORDER BY extra DESC', [
  [1, 'FROM', 'Tudo começa pelas linhas de filmes.', ['filmes', 'SELECT titulo, duracao_min FROM filmes', [1]]],
  [2, 'WHERE', 'O WHERE roda antes do SELECT: o alias extra ainda não existe, então a conta se repete aqui.', ['filmes', `SELECT titulo, duracao_min${labK('duracao_min - 100 > 30')} FROM filmes`, [1]]],
  [0, 'SELECT', 'Só agora o alias extra nasce, nas linhas que passaram.', ['linhas que passaram', 'SELECT titulo, duracao_min - 100 AS extra FROM filmes WHERE duracao_min - 100 > 30', [1]]],
  [3, 'ORDER BY', 'O ORDER BY roda por último e já enxerga o alias.', labR('SELECT titulo, duracao_min - 100 AS extra\nFROM filmes\nWHERE duracao_min - 100 > 30\nORDER BY extra DESC', [1])]]],
xa11: ['loja', 'SELECT COUNT(*) AS produtos\nFROM produtos', [
  [1, 'FROM', 'A tabela produtos tem várias linhas.', ['produtos', 'SELECT id, nome FROM produtos', [0]]],
  [0, 'COUNT(*)', 'COUNT(*) troca todas as linhas por um único número: quantas linhas existem.', labR('SELECT COUNT(*) AS produtos\nFROM produtos')]]],
ct1: ['cinema', 'SELECT COUNT(*) AS longos\nFROM filmes\nWHERE duracao_min > 120', [
  [1, 'FROM', 'Todos os 11 filmes entram.', ['filmes', 'SELECT titulo, duracao_min FROM filmes', [1]]],
  [2, 'WHERE', 'O WHERE filtra antes de contar: só os de mais de 120 minutos ficam.', ['filmes', `SELECT titulo, duracao_min${labK('duracao_min > 120')} FROM filmes`, [1]]],
  [0, 'COUNT(*)', 'O COUNT conta as linhas que sobraram.', labR('SELECT COUNT(*) AS longos\nFROM filmes\nWHERE duracao_min > 120')]]],
ct2: ['cinema', 'SELECT COUNT(*) AS pessoas,\n       COUNT(predio) AS com_predio\nFROM equipe', [
  [2, 'FROM', 'Caio está sem prédio: o valor é NULL.', ['equipe', `SELECT nome, predio${labW('predio IS NULL')} FROM equipe`, [1]]],
  [0, 'COUNT(*) × COUNT(coluna)', 'COUNT(*) conta as 9 linhas. COUNT(predio) pula o NULL e conta 8.', labR('SELECT COUNT(*) AS pessoas,\n       COUNT(predio) AS com_predio\nFROM equipe', [0, 1])]]],
ct3: ['cinema', 'SELECT COUNT(DISTINCT funcao) AS funcoes\nFROM equipe', [
  [1, 'FROM', 'As funções se repetem: cada cor é uma função diferente.', ['equipe', `SELECT nome, funcao${labG('funcao')} FROM equipe ORDER BY funcao, nome`, [1]]],
  [0, 'COUNT(DISTINCT)', 'Cada função conta uma vez só: cinco cores, cinco funções.', labR('SELECT COUNT(DISTINCT funcao) AS funcoes\nFROM equipe')]]],
ct4: ['cinema', 'SELECT COUNT(*) AS pessoas,\n       COUNT(DISTINCT funcao) AS funcoes,\n       COUNT(DISTINCT predio) AS predios\nFROM equipe', [
  [3, 'FROM', 'Todas as contagens leem as mesmas linhas de equipe.', ['equipe', 'SELECT nome, funcao, predio FROM equipe', [1, 2]]],
  [0, 'Três COUNT', 'Cada COUNT recebe o seu alias e o resultado é uma linha só. COUNT(DISTINCT predio) ignora o NULL.', labR('SELECT COUNT(*) AS pessoas,\n       COUNT(DISTINCT funcao) AS funcoes,\n       COUNT(DISTINCT predio) AS predios\nFROM equipe', [0, 1, 2])]]],
ct5: ['cinema', 'SELECT COUNT(CASE WHEN anos_casa >= 5 THEN 1 END) AS veteranos,\n       COUNT(CASE WHEN anos_casa < 5 THEN 1 END) AS novatos\nFROM equipe', [
  [0, 'CASE devolve 1 ou NULL', 'Cada CASE vira 1 quando a condição vale e NULL quando não vale.', ['equipe', 'SELECT nome, anos_casa, CASE WHEN anos_casa >= 5 THEN 1 END AS veterano, CASE WHEN anos_casa < 5 THEN 1 END AS novato FROM equipe', [2, 3]]],
  [0, 'COUNT ignora NULL', 'Cada COUNT conta só os 1: duas contagens na mesma linha, sem WHERE.', labR('SELECT COUNT(CASE WHEN anos_casa >= 5 THEN 1 END) AS veteranos,\n       COUNT(CASE WHEN anos_casa < 5 THEN 1 END) AS novatos\nFROM equipe', [0, 1])]]],
xa13: ['rh', 'SELECT nome, departamento_id\nFROM funcionarios\nWHERE departamento_id IS NOT NULL', [
  [1, 'FROM', 'Uma pessoa está sem departamento (NULL).', ['funcionarios', `SELECT nome, departamento_id${labW('departamento_id IS NULL')} FROM funcionarios`, [1]]],
  [2, 'IS NOT NULL', 'Fica só quem tem valor na coluna.', ['funcionarios', `SELECT nome, departamento_id${labK('departamento_id IS NOT NULL')} FROM funcionarios`, [1]]],
  [0, 'SELECT', 'Resultado sem a linha com NULL.', labR('SELECT nome, departamento_id\nFROM funcionarios\nWHERE departamento_id IS NOT NULL', [1])]]],
xa14: ['rh', 'SELECT nome\nFROM funcionarios\nWHERE gerente_id IS NULL', [
  [1, 'NULL', 'Quem não tem gerente está com gerente_id NULL (a diretora).', ['funcionarios', `SELECT nome, gerente_id${labW('gerente_id IS NULL')} FROM funcionarios`, [1]]],
  [2, '= NULL não funciona', 'Comparar com = nunca dá verdadeiro: não volta linha nenhuma.', ['WHERE gerente_id = NULL', 'SELECT nome FROM funcionarios WHERE gerente_id = NULL']],
  [2, 'IS NULL', 'IS NULL é o teste certo.', labR('SELECT nome\nFROM funcionarios\nWHERE gerente_id IS NULL')]]]
};
Object.assign(LAB_EX, LAB_F1);

/* roda as consultas do lab e devolve o mesmo formato dos labs fixos */
function labQuery(ds, [label, query, hc, setup]) {
  const db = newDb(SEEDS[ds]);
  try {
    if (setup) {
      try { db.exec(setup.replace(/^!/, '')); }
      catch (e) { if (setup[0] !== '!') throw e; return {l: label, T: {h: ['erro do banco'], r: [[String(e.message || e)]]}, s: ['w']}; }
      if (setup[0] === '!') throw new Error('o comando deveria falhar: ' + setup);
    }
    const st = db.prepare(query), h = st.getColumnNames(), k = h.indexOf('_s'), r = [], s = [];
    while (st.step()) {
      const row = st.get().map(v => v === null ? 'NULL' : v);
      if (k >= 0) s.push(row.splice(k, 1)[0]);
      r.push(row);
    }
    st.free();
    /* rótulo com nome de tabela e nem todas as linhas: avisa que é um recorte */
    const tab = db.exec(`SELECT 1 FROM sqlite_master WHERE type IN ('table','view') AND name = '${label}'`).length;
    const total = tab ? db.exec(`SELECT COUNT(*) FROM ${label}`)[0].values[0][0] : 0;
    return {l: r.length < total ? `${label} (parte: ${r.length} de ${total} linhas)` : label, T: {h: h.filter((x, i) => i !== k), r}, s, hc};
  } finally { db.close(); }
}
const labBuild = ([ds, sql, steps]) => ({sql: sql.split('\n'), steps: steps.map(([c, ti, t, ...tabs]) => ({c, ti, t, tabs: tabs.map(x => labQuery(ds, x))}))});

/* lab dentro das lições SELECT, WHERE e ORDER BY da trilha: mesma tabela `filmes` dos exercícios (conferida em tests/run_gabaritos.mjs) */
const LAB_FILMES = {h: ['id', 'titulo', 'ano', 'duracao_min'], r: [
  [1, 'Cidade de Deus', 2002, 130], [2, 'Central do Brasil', 1998, 113],
  [3, 'O Auto da Compadecida', 2000, 104], [4, 'Tropa de Elite', 2007, 115],
  [5, 'Ainda Estou Aqui', 2024, 137], [6, 'Parasita', 2019, 132],
  [7, 'Interestelar', 2014, 169], [8, 'A Origem', 2010, 148],
  [9, 'O Menino e o Mundo', 2013, 80], [10, 'Bacurau', 2019, 131],
  [11, 'Curta Experimental', 2023, 45]]};
const labAno = r => r[2] >= 2000, labDur = r => labAno(r) && r[3] >= 80 && r[3] <= 115;
const LAB_POR_DUR = {h: LAB_FILMES.h, r: [...LAB_FILMES.r].sort((a, b) => a[3] - b[3])};
/* DISTINCT (exercício 1 da lição 4): mesma tabela, com a coluna diretor */
const LAB_DIR = ['Fernando Meirelles', 'Walter Salles', 'Guel Arraes', 'José Padilha', 'Walter Salles', 'Bong Joon-ho', 'Christopher Nolan', 'Christopher Nolan', 'Alê Abreu', 'Kleber Mendonça Filho', 'Ana Lima'];
const LAB_FD = {h: ['id', 'titulo', 'diretor'], r: LAB_FILMES.r.map((r, i) => [r[0], r[1], LAB_DIR[i]])};
const LAB_REP = LAB_DIR.map((d, i) => LAB_DIR.indexOf(d) < i);   // linha repetida
const LAB_DIRS = {h: ['diretor'], r: LAB_DIR.map(d => [d])};
/* IN e LIKE (lição 3): filtro em dois passos sobre os mesmos filmes */
const labIn = r => ['Walter Salles', 'Christopher Nolan'].includes(r[2]), labLike = r => labIn(r) && r[1][2] === 'n';
const LAB_SB = {
  3: {sql: ['SELECT titulo, diretor', 'FROM filmes', "WHERE diretor IN ('Walter Salles', 'Christopher Nolan')", "  AND titulo LIKE '__n%';"], steps: [
    {c: 1, ti: '1º FROM', t: 'O banco lê primeiro o FROM: pega a tabela filmes inteira (aqui só id, titulo e diretor).', tabs: [{l: 'filmes', T: LAB_FD}]},
    {c: 2, ti: '2º WHERE: IN', t: 'IN testa se o diretor está na lista. Passa quem for Walter Salles ou Christopher Nolan.', tabs: [{l: 'filmes', T: LAB_FD, s: LAB_FD.r.map(r => labIn(r) ? 'k' : 'd'), hc: [2]}]},
    {c: 3, ti: 'AND + LIKE', t: "No padrão '__n%', cada _ vale exatamente um caractere, depois vem a letra n e % vale qualquer coisa (até nada). Ou seja: a terceira letra do título é n.", tabs: [{l: 'filmes', T: LAB_FD, s: LAB_FD.r.map(r => labLike(r) ? 'k' : 'd'), hc: [1]}]},
    {c: 0, ti: '3º SELECT', t: 'Por último o SELECT escolhe as colunas das linhas que sobraram.', tabs: [{l: 'Resultado', T: {h: ['titulo', 'diretor'], r: LAB_FD.r.filter(labLike).map(r => [r[1], r[2]])}}]}]},
  sb4a: {sql: ['SELECT DISTINCT diretor', 'FROM filmes', 'ORDER BY diretor;'], steps: [
    {c: 1, ti: '1º FROM', t: 'O banco lê primeiro o FROM: pega a tabela filmes inteira (aqui só id, titulo e diretor).', tabs: [{l: 'filmes', T: LAB_FD}]},
    {c: 0, ti: '2º SELECT', t: 'Fica a coluna diretor, ainda com uma linha por filme. Há nomes repetidos (amarelo).', tabs: [{l: 'diretor', T: LAB_DIRS, s: LAB_DIR.map(d => LAB_DIR.indexOf(d) !== LAB_DIR.lastIndexOf(d) ? 'w' : 0)}]},
    {c: 0, ti: '3º DISTINCT', t: 'DISTINCT remove as repetições: a segunda linha de Walter Salles e a de Christopher Nolan saem. De 11 linhas sobram 9.', tabs: [{l: 'diretor', T: LAB_DIRS, s: LAB_REP.map(x => x ? 'd' : 'k')}]},
    {c: 2, ti: '4º ORDER BY', t: 'Por último ordena os nomes de A a Z.', tabs: [{l: 'Resultado', T: {h: ['diretor'], r: [...new Set(LAB_DIR)].sort().map(d => [d])}}]}]},
  1: {sql: ['SELECT titulo, ano', 'FROM filmes;'], steps: [
    {c: 1, ti: '1º FROM', t: 'O banco lê primeiro o FROM: pega a tabela filmes inteira (aqui sem a coluna diretor, que esta consulta não usa).', tabs: [{l: 'filmes', T: LAB_FILMES}]},
    {c: 0, ti: '2º SELECT', t: 'Só depois lê o SELECT: ficam as colunas titulo e ano. Todas as linhas continuam.', tabs: [{l: 'filmes', T: LAB_FILMES, hc: [1, 2]}, {l: 'Resultado', T: {h: ['titulo', 'ano'], r: LAB_FILMES.r.map(r => [r[1], r[2]])}}]}]},
  2: {sql: ['SELECT titulo, ano, duracao_min', 'FROM filmes', 'WHERE ano >= 2000', '  AND duracao_min BETWEEN 80 AND 115;'], steps: [
    {c: 1, ti: '1º FROM', t: 'O banco lê primeiro o FROM: começa com todos os filmes.', tabs: [{l: 'filmes', T: LAB_FILMES}]},
    {c: 2, ti: '2º WHERE', t: 'Depois o WHERE testa linha por linha. Filme de antes de 2000 sai.', tabs: [{l: 'filmes', T: LAB_FILMES, s: LAB_FILMES.r.map(r => labAno(r) ? 'k' : 'd'), hc: [2]}]},
    {c: 3, ti: 'AND + BETWEEN', t: 'AND exige as duas condições. BETWEEN 80 AND 115 inclui o 80 e o 115.', tabs: [{l: 'filmes', T: LAB_FILMES, s: LAB_FILMES.r.map(r => labDur(r) ? 'k' : 'd'), hc: [3]}]},
    {c: 0, ti: '3º SELECT', t: 'Por último o SELECT escolhe as colunas das linhas que sobraram.', tabs: [{l: 'Resultado', T: {h: ['titulo', 'ano', 'duracao_min'], r: LAB_FILMES.r.filter(labDur).map(r => [r[1], r[2], r[3]])}}]}]},
  4: {sql: ['SELECT titulo, duracao_min', 'FROM filmes', 'ORDER BY duracao_min', 'LIMIT 3 OFFSET 1;'], steps: [
    {c: 1, ti: '1º FROM', t: 'O banco lê primeiro o FROM: começa com todos os filmes.', tabs: [{l: 'filmes', T: LAB_FILMES}]},
    {c: 2, ti: '2º ORDER BY', t: 'Ordena pela duração, da menor para a maior (ASC é o padrão; DESC inverte).', tabs: [{l: 'filmes ordenado', T: LAB_POR_DUR, hc: [3]}]},
    {c: 3, ti: 'LIMIT e OFFSET', t: 'OFFSET 1 pula a primeira linha; LIMIT 3 fica com as 3 seguintes.', tabs: [{l: 'filmes ordenado', T: LAB_POR_DUR, s: LAB_POR_DUR.r.map((r, i) => i >= 1 && i < 4 ? 'k' : 'd'), hc: [3]}]},
    {c: 0, ti: 'SELECT', t: 'O SELECT mostra só titulo e duracao_min das linhas que sobraram.', tabs: [{l: 'Resultado', T: {h: ['titulo', 'duracao_min'], r: LAB_POR_DUR.r.slice(1, 4).map(r => [r[1], r[3]])}}]}]}
};

const labState = {si: 0, les: null};
const LAB_BG = {k: 'lab-k', w: 'lab-w', g1: 'lab-g1', g2: 'lab-g2', g3: 'lab-g3', g4: 'lab-g4', g5: 'lab-g5', g6: 'lab-g6'};

function labTable(T, s, hc) {
  return '<div class="res"><table><thead><tr>' + T.h.map(x => `<th>${esc(x)}</th>`).join('') + '</tr></thead><tbody>' +
    T.r.map((r, i) => {
      const st = s && s[i], cls = st === 'd' ? 'lab-d' : (LAB_BG[st] || '');
      return `<tr class="${cls}">` + r.map((v, j) => `<td class="${hc && hc.includes(j) ? 'lab-hc' : ''}${v === 'NULL' ? ' n' : ''}">${esc(v)}</td>`).join('') + '</tr>';
    }).join('') + (T.r.length ? '' : `<tr><td class="n" colspan="${T.h.length}">nenhuma linha</td></tr>`) + '</tbody></table></div>';
}

function labDraw() {
  const les = labState.les, st = les.steps[labState.si], last = labState.si === les.steps.length - 1;
  $('labSql').innerHTML = les.sql.map((x, i) => `<div class="${i === st.c ? 'a' : ''}">${esc(x)}</div>`).join('');
  $('labCtr').textContent = `Etapa ${labState.si + 1} de ${les.steps.length}`;
  $('labTi').textContent = st.ti;
  $('labTxt').textContent = st.t;
  $('labTabs').innerHTML = st.tabs.map(t => `<div class="lab-cap">${esc(t.l)}</div>` + labTable(t.T, t.s, t.hc)).join('');
  $('labPrev').disabled = labState.si === 0;
  $('labNext').innerHTML = last ? 'Recomeçar' : `Próxima ${ic('arrow-right', 16)}`;
}

function labStep(d) {
  const n = labState.les.steps.length;
  labState.si = d > 0 ? (labState.si === n - 1 ? 0 : labState.si + 1) : Math.max(0, labState.si - 1);
  labDraw();
}

/* o visual fica dentro do exercício: o do próprio exercício, ou o da lição da trilha */
function renderLessonLab(it) {
  const own = LAB_EX[it.id], les = own ? labBuild(own) : LAB_SB[it.id] || LAB_SB[it.lesson];
  const title = own ? `${esc(it.title.replace(/^Quiz: /, ''))} passo a passo` : 'como o SQL lê a consulta';
  $('lessonLab').innerHTML = les ? `<details class="ex"><summary>${ic('brain', 18)} Lab visual: ${title}</summary><div class="lab">
      <div class="lab-sql" id="labSql" aria-label="Consulta SQL"></div>
      <div class="lab-head"><span class="hint" id="labCtr"></span><b id="labTi"></b></div>
      <p class="lab-txt" id="labTxt" aria-live="polite"></p>
      <div id="labTabs"></div>
      <div class="row lab-nav">
        <button class="b" id="labPrev">${ic('arrow-left', 16)} Voltar</button>
        <button class="b p" id="labNext"></button>
      </div>
      <div class="hint lab-legend">Verde = linha mantida · riscado = removida · amarelo = atenção · cores iguais = mesmo grupo · lima = coluna em uso</div>
    </div></details>` : '';
  if (!les) return;
  labState.les = les; labState.si = 0;
  $('labPrev').onclick = () => labStep(-1);
  $('labNext').onclick = () => labStep(1);
  labDraw();
}
