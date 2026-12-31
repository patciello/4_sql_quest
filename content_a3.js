/* ═══════════ SQL mais difícil (A3): 30 exercícios ═══════════
   Carregado depois de content_extra.js e antes de roadmap.js.
   Campos novos: requer [[regex, nome]] (comando que o script precisa usar), lista (coluna de GROUP_CONCAT, comparada sem
   ordem), plano/naoPlano (o índice precisa aparecer no EXPLAIN QUERY PLAN) e semOculto (banco grande, sem teste oculto). */

SEEDS.vendas = `
CREATE TABLE vendedores (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, regiao TEXT NOT NULL);
CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL, cidade TEXT NOT NULL);
CREATE TABLE categorias (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE produtos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, categoria_id INTEGER NOT NULL REFERENCES categorias(id), preco REAL NOT NULL, atributos TEXT NOT NULL);
CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL REFERENCES clientes(id), vendedor_id INTEGER NOT NULL REFERENCES vendedores(id), data TEXT NOT NULL, status TEXT NOT NULL, frete REAL NOT NULL);
CREATE TABLE itens (id INTEGER PRIMARY KEY, pedido_id INTEGER NOT NULL REFERENCES pedidos(id), produto_id INTEGER NOT NULL REFERENCES produtos(id), quantidade INTEGER NOT NULL, preco_unitario REAL NOT NULL);
CREATE TABLE pagamentos (id INTEGER PRIMARY KEY, pedido_id INTEGER NOT NULL REFERENCES pedidos(id), valor REAL NOT NULL, forma TEXT NOT NULL);
CREATE TABLE extrato (id INTEGER PRIMARY KEY, pedido_id INTEGER NOT NULL, valor REAL NOT NULL);
CREATE TABLE estoque (produto_id INTEGER PRIMARY KEY REFERENCES produtos(id), quantidade INTEGER NOT NULL CHECK (quantidade >= 0));
CREATE TABLE entrada (produto_id INTEGER PRIMARY KEY REFERENCES produtos(id), quantidade INTEGER NOT NULL);
INSERT INTO vendedores VALUES (1,'Paula','Nordeste'),(2,'Rafa','Sudeste'),(3,'Talita','Sul'),(4,'Vitor','Sul');
INSERT INTO clientes VALUES (1,'Ana','ana@ex.com','Recife'),(2,'Bruno','bruno@ex.com','São Paulo'),(3,'Carla','carla@ex.com','Olinda'),(4,'Davi','davi@ex.com','Curitiba'),(5,'Elisa','elisa@ex.com','Salvador'),(6,'Felipe','felipe@ex.com','Recife');
INSERT INTO categorias VALUES (1,'Periféricos'),(2,'Monitores'),(3,'Móveis'),(4,'Redes');
INSERT INTO produtos VALUES
 (1,'Mouse',1,80,'{"cor":"preto","sem_fio":true,"tags":["escritorio","gamer"]}'),
 (2,'Teclado',1,150,'{"cor":"branco","sem_fio":false,"tags":["escritorio"]}'),
 (3,'Monitor 24',2,900,'{"cor":"preto","polegadas":24,"tags":["gamer"]}'),
 (4,'Monitor 27',2,1400,'{"cor":"prata","polegadas":27,"tags":["design","gamer"]}'),
 (5,'Cadeira',3,700,'{"cor":"preto","tags":["escritorio"]}'),
 (6,'Mesa',3,550,'{"cor":"branco","tags":[]}'),
 (7,'Roteador',4,300,'{"cor":"preto","sem_fio":true,"tags":["rede"]}');
INSERT INTO pedidos VALUES (1,1,1,'2025-01-05','entregue',20),(2,2,2,'2025-01-12','entregue',35),(3,1,1,'2025-01-28','entregue',20),(4,3,1,'2025-02-03','entregue',15),
 (5,4,3,'2025-02-10','cancelado',40),(6,2,2,'2025-02-18','entregue',35),(7,5,2,'2025-02-25','pendente',50),(8,1,3,'2025-03-02','entregue',20),
 (9,3,1,'2025-03-08','entregue',15),(10,4,3,'2025-03-15','entregue',40),(11,5,2,'2025-03-21','entregue',50),(12,2,2,'2025-03-30','pendente',35);
INSERT INTO itens VALUES (1,1,1,2,80),(2,1,2,1,150),(3,2,3,1,900),(4,2,1,1,80),(5,2,2,1,150),(6,3,5,2,700),(7,4,6,1,550),(8,4,5,1,700),(9,5,4,1,1400),(10,6,4,1,1400),
 (11,6,2,2,150),(12,7,3,2,900),(13,8,1,3,80),(14,8,6,1,550),(15,9,3,1,900),(16,10,2,1,150),(17,10,1,1,80),(18,10,5,1,700),(19,11,4,2,1400);
INSERT INTO pagamentos VALUES (1,1,330,'pix'),(2,2,1165,'cartao'),(3,3,1420,'pix'),(4,3,1420,'pix'),(5,4,1265,'boleto'),(6,5,1440,'cartao'),(7,6,1735,'cartao'),(8,8,810,'pix'),(9,10,970,'boleto'),(10,11,2850,'pix');
INSERT INTO extrato VALUES (1,1,330),(2,2,1165),(3,3,1420),(4,4,1265),(5,5,1440),(6,6,1735),(7,8,810),(8,10,900),(9,99,500);
INSERT INTO estoque VALUES (1,10),(2,5),(3,2),(4,0),(5,4);
INSERT INTO entrada VALUES (2,10),(4,3),(6,8),(7,5);`;

/* 30 mil vendas e 5 mil contas geradas por conta, sempre iguais (semente fixa = o número da linha) */
SEEDS.grande = `
CREATE TABLE contas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL);
CREATE TABLE vendas (id INTEGER PRIMARY KEY, loja_id INTEGER NOT NULL, cliente_id INTEGER NOT NULL, data TEXT NOT NULL, status TEXT NOT NULL, valor REAL NOT NULL);
INSERT INTO contas WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 5000) SELECT i, 'Cliente ' || i, 'cliente' || i || '@ex.com' FROM n;
INSERT INTO vendas WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 30000)
  SELECT i, (i * 7919 % 41) + 1, (i * 131 % 5000) + 1, date('2024-01-01', (i * 37 % 730) || ' days'),
    CASE WHEN i * 11 % 10 = 0 THEN 'cancelada' ELSE 'paga' END, (i * 104729 % 100000) / 100.0 FROM n;
CREATE INDEX idx_vendas_data ON vendas (data);`;

(() => {
  const T = ['pedidos', 'itens'];
  const item = (kind, dataset) => (id, title, tables, theory, challenge, solution, hints, how, o = {}) =>
    ({id, title, kind, dataset, tables, theory, challenge, solution, hints, how, starter: kind === 'query' ? 'SELECT ' : '', ...(kind === 'script' ? {ordered: true} : {}), ...o});
  const Q = item('query', 'vendas'), S = item('script', 'vendas'), G = item('script', 'grande');
  const passos = (cuidado, ...p) => '<ol>' + p.map(s => `<li>${s}</li>`).join('') + '</ol>' + (cuidado ? `<p class="trap">⚠️ <b>Erro comum:</b> ${cuidado}</p>` : '');
  const trilha = (id, title, icon, tables, items) => TRACKS.push({id, group: 'SQL mais difícil', icon, title, tables, items});

  trilha('a3j', 'Várias tabelas', '🔗', ['clientes', 'pedidos', 'itens', 'produtos'], [
    Q('a3j01', 'Quem comprou o quê', ['clientes', 'pedidos', 'itens', 'produtos'], 'Cada <code>JOIN</code> segue uma chave: pedido → cliente, item → pedido, item → produto.',
      'O time de garantia precisa saber o que cada cliente recebeu. Mostre <code>cliente</code>, <code>produto</code> e <code>quantidade</code> de cada item dos pedidos <b>entregue</b>.',
      "SELECT c.nome AS cliente, pr.nome AS produto, i.quantidade FROM pedidos pe JOIN clientes c ON c.id = pe.cliente_id JOIN itens i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue'",
      ['Comece em pedidos e ligue uma tabela por vez.'], passos('juntar duas tabelas sem a chave entre elas multiplica as linhas.', 'São quatro tabelas e três ligações.', 'O filtro de status é sobre o pedido.')),
    Q('a3j02', 'Receita por categoria', ['categorias', 'produtos', 'itens', 'pedidos'], 'A receita de um item é <code>quantidade * preco_unitario</code>, o preço do dia da venda.',
      'A diretoria quer saber o que mais fatura. Mostre <code>categoria</code> e <code>receita</code> (soma de quantidade × preco_unitario) dos pedidos <b>entregue</b>. Só categorias que venderam.',
      "SELECT ca.nome AS categoria, SUM(i.quantidade * i.preco_unitario) AS receita FROM itens i JOIN pedidos pe ON pe.id = i.pedido_id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias ca ON ca.id = pr.categoria_id WHERE pe.status = 'entregue' GROUP BY ca.id, ca.nome",
      ['Use o preco_unitario do item, não o preco do produto.'], passos('usar o preço atual do cadastro muda o faturamento do passado.', 'O caminho é item → produto → categoria.', 'Filtre o status pelo pedido e agrupe pela categoria.')),
    Q('a3j03', 'Vendedor sem venda também aparece', ['vendedores', 'pedidos', 'itens'], 'No <code>LEFT JOIN</code>, a condição no <code>ON</code> mantém quem não tem par; no <code>WHERE</code>, ela o elimina.',
      'O relatório de comissão precisa de todos os vendedores. Mostre <code>vendedor</code> e <code>receita</code> dos pedidos <b>entregue</b>, com <b>0</b> para quem não vendeu.',
      "SELECT v.nome AS vendedor, COALESCE(SUM(i.quantidade * i.preco_unitario), 0) AS receita FROM vendedores v LEFT JOIN pedidos pe ON pe.vendedor_id = v.id AND pe.status = 'entregue' LEFT JOIN itens i ON i.pedido_id = pe.id GROUP BY v.id, v.nome",
      ['Onde a condição do status precisa ficar para o vendedor não sumir?'], passos("<code>WHERE pe.status = 'entregue'</code> transforma o LEFT JOIN em JOIN e o vendedor zerado desaparece.", 'Parta de vendedores.', 'Condição de status no ON.', 'COALESCE troca o NULL por 0.')),
    Q('a3j04', 'Faturamento que dobrou sem motivo', ['pedidos', 'itens'], 'Somar uma coluna do "lado um" depois de juntar com o "lado muitos" repete o valor.',
      'O relatório soma o frete de cada pedido, mas o total está maior que o do caixa. Mostre <code>mes</code> (AAAA-MM) e <code>total_frete</code> corretos dos pedidos <b>entregue</b>, em ordem de mês.',
      "SELECT substr(data, 1, 7) AS mes, SUM(frete) AS total_frete FROM pedidos WHERE status = 'entregue' GROUP BY mes ORDER BY mes",
      ['Você precisa mesmo da tabela de itens para somar o frete?'], passos('ao juntar com <code>itens</code>, o frete se repete a cada item.', 'O frete é do pedido: some direto em <code>pedidos</code>.', 'Se precisar dos itens no mesmo relatório, agregue-os antes numa CTE, um total por pedido, e só então junte.'), {ordered: true}),
    Q('a3j05', 'Frete e receita lado a lado', ['pedidos', 'itens'], 'Agregação em dois níveis: primeiro por pedido, depois por mês.',
      'Agora o financeiro quer os dois números juntos. Mostre <code>mes</code>, <code>total_frete</code> e <code>receita</code> (itens) dos pedidos <b>entregue</b>, em ordem de mês.',
      "WITH t AS (SELECT pedido_id, SUM(quantidade * preco_unitario) AS valor FROM itens GROUP BY pedido_id) SELECT substr(pe.data, 1, 7) AS mes, SUM(pe.frete) AS total_frete, SUM(t.valor) AS receita FROM pedidos pe JOIN t ON t.pedido_id = pe.id WHERE pe.status = 'entregue' GROUP BY mes ORDER BY mes",
      ['Faça uma CTE com uma linha por pedido.'], passos('somar frete depois de juntar com os itens infla o frete.', 'A CTE reduz os itens a uma linha por pedido.', 'Com um para um, as duas somas ficam certas.'), {ordered: true}),
    Q('a3j06', 'Ticket médio por cidade', ['clientes', 'pedidos', 'itens'], 'A média de um total precisa do total antes: <code>AVG</code> sobre itens é a média dos itens.',
      'Qual cidade compra mais por pedido? Mostre <code>cidade</code> (do cliente) e <code>ticket_medio</code> (média do valor dos itens por pedido, 2 casas) dos pedidos <b>entregue</b>.',
      "WITH t AS (SELECT pe.id, pe.cliente_id, SUM(i.quantidade * i.preco_unitario) AS valor FROM pedidos pe JOIN itens i ON i.pedido_id = pe.id WHERE pe.status = 'entregue' GROUP BY pe.id, pe.cliente_id) SELECT c.cidade, ROUND(AVG(t.valor), 2) AS ticket_medio FROM t JOIN clientes c ON c.id = t.cliente_id GROUP BY c.cidade",
      ['Primeiro o total de cada pedido, depois a média.'], passos('<code>AVG(quantidade * preco_unitario)</code> direto dá a média por item.', 'CTE com o total de cada pedido.', 'Junte o cliente e faça a média por cidade.')),
    Q('a3j07', 'Categorias paradas', ['categorias', 'produtos', 'itens', 'pedidos'], '<code>NOT EXISTS</code> responde "não há nenhum" sem duplicar linhas.',
      'Que categorias não tiveram <b>nenhuma</b> venda <b>entregue</b>? Mostre <code>categoria</code>.',
      "SELECT ca.nome AS categoria FROM categorias ca WHERE NOT EXISTS (SELECT 1 FROM produtos pr JOIN itens i ON i.produto_id = pr.id JOIN pedidos pe ON pe.id = i.pedido_id WHERE pr.categoria_id = ca.id AND pe.status = 'entregue')",
      ['Procure, para cada categoria, se existe alguma venda entregue.'], passos('procurar só produto nunca vendido esquece o que foi vendido apenas em pedido cancelado.', 'A subconsulta percorre produto → item → pedido.', 'Fica a categoria para a qual ela não acha nada.')),
    Q('a3j08', 'Campeão de cada região', ['vendedores', 'pedidos', 'itens', 'produtos'], '<code>RANK() OVER (PARTITION BY ...)</code> numera dentro de cada grupo e mantém empates.',
      'Qual o produto com mais <b>unidades</b> em cada região (região do vendedor), nos pedidos <b>entregue</b>? Mostre <code>regiao</code>, <code>produto</code> e <code>unidades</code>. Em caso de empate, mostre todos os empatados.',
      "WITH u AS (SELECT v.regiao, pr.nome AS produto, SUM(i.quantidade) AS unidades FROM vendedores v JOIN pedidos pe ON pe.vendedor_id = v.id JOIN itens i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY v.regiao, pr.id, pr.nome) SELECT regiao, produto, unidades FROM (SELECT *, RANK() OVER (PARTITION BY regiao ORDER BY unidades DESC) AS r FROM u) WHERE r = 1",
      ['Some as unidades por região e produto; depois classifique.'], passos('<code>LIMIT 1</code> devolve um só no total, não um por região.', 'Primeiro nível: unidades por região e produto.', 'Segundo: posição dentro da região.')),
    Q('a3j09', 'Clientes de mais de uma categoria', ['clientes', 'pedidos', 'itens', 'produtos'], '<code>COUNT(DISTINCT ...)</code> conta valores diferentes, não linhas.',
      'O marketing quer quem já comprou em <b>2 ou mais categorias</b> (pedidos <b>entregue</b>). Mostre <code>cliente</code> e <code>categorias</code> (quantas).',
      "SELECT c.nome AS cliente, COUNT(DISTINCT pr.categoria_id) AS categorias FROM clientes c JOIN pedidos pe ON pe.cliente_id = c.id JOIN itens i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'entregue' GROUP BY c.id, c.nome HAVING COUNT(DISTINCT pr.categoria_id) >= 2",
      ['HAVING filtra depois de agrupar.'], passos('<code>COUNT(*)</code> contaria itens.', 'Agrupe por cliente.', 'Conte categorias diferentes e filtre com HAVING.')),
    Q('a3j10', 'Painel do vendedor', ['vendedores', 'pedidos', 'itens'], 'Depois de juntar com os itens, um pedido aparece várias vezes.',
      'Para cada vendedor com venda <b>entregue</b>, mostre <code>vendedor</code>, <code>pedidos</code> (quantos), <code>clientes</code> (quantos diferentes) e <code>receita</code> (itens).',
      "SELECT v.nome AS vendedor, COUNT(DISTINCT pe.id) AS pedidos, COUNT(DISTINCT pe.cliente_id) AS clientes, SUM(i.quantidade * i.preco_unitario) AS receita FROM vendedores v JOIN pedidos pe ON pe.vendedor_id = v.id JOIN itens i ON i.pedido_id = pe.id WHERE pe.status = 'entregue' GROUP BY v.id, v.nome",
      ['COUNT(*) conta linhas depois do JOIN.'], passos('<code>COUNT(*)</code> conta itens e chama de pedidos.', 'Conte pedidos e clientes com DISTINCT.', 'A receita soma os itens normalmente.'))
  ]);

  trilha('a3f', 'JOINs que faltavam', '🔗', ['pedidos', 'pagamentos'], [
    Q('a3f01', 'RIGHT JOIN', ['vendedores', 'pedidos'], '<code>A RIGHT JOIN B</code> mantém todas as linhas de B; é o LEFT JOIN visto do outro lado.',
      'Partindo de <code>pedidos</code>, use <b>RIGHT JOIN</b> para mostrar <code>vendedor</code> e <code>pedidos</code> (quantos, de qualquer status), inclusive quem tem 0.',
      'SELECT v.nome AS vendedor, COUNT(pe.id) AS pedidos FROM pedidos pe RIGHT JOIN vendedores v ON v.id = pe.vendedor_id GROUP BY v.id, v.nome',
      ['COUNT(pe.id) ignora NULL.'], passos('<code>COUNT(*)</code> daria 1 para quem não tem pedido.', 'O lado direito é o que fica inteiro.', 'Conte uma coluna do lado que pode faltar.'), {requer: [['\\bright\\s+(outer\\s+)?join\\b', 'RIGHT JOIN']]}),
    Q('a3f02', 'FULL JOIN', ['estoque', 'entrada'], '<code>FULL JOIN</code> mantém as linhas dos dois lados.',
      'Junte o que há em <code>estoque</code> com o que vai chegar em <code>entrada</code>, com <b>FULL JOIN</b>. Mostre <code>produto_id</code>, <code>em_estoque</code> e <code>chegando</code> (0 quando não houver), em ordem de produto_id.',
      'SELECT COALESCE(e.produto_id, n.produto_id) AS produto_id, COALESCE(e.quantidade, 0) AS em_estoque, COALESCE(n.quantidade, 0) AS chegando FROM estoque e FULL JOIN entrada n ON n.produto_id = e.produto_id ORDER BY 1',
      ['O id pode estar em um lado só: COALESCE.'], passos('escolher o <code>produto_id</code> de um lado só deixa NULL nos produtos novos.', 'FULL JOIN traz quem só está no estoque e quem só vai chegar.', 'COALESCE junta os dois ids e zera os vazios.'), {ordered: true, requer: [['\\bfull\\s+(outer\\s+)?join\\b', 'FULL JOIN']]}),
    Q('a3f03', 'Conciliação com o banco', ['pagamentos', 'extrato'], 'Conciliar é comparar duas fontes e mostrar só o que não bate, inclusive o que falta num lado.',
      'Compare o total pago por pedido em <code>pagamentos</code> com o total por pedido em <code>extrato</code>. Mostre só as diferenças: <code>pedido_id</code>, <code>no_sistema</code> e <code>no_banco</code> (NULL quando não existir), em ordem de pedido_id.',
      'WITH s AS (SELECT pedido_id, SUM(valor) AS v FROM pagamentos GROUP BY pedido_id), b AS (SELECT pedido_id, SUM(valor) AS v FROM extrato GROUP BY pedido_id) SELECT COALESCE(s.pedido_id, b.pedido_id) AS pedido_id, s.v AS no_sistema, b.v AS no_banco FROM s FULL JOIN b ON b.pedido_id = s.pedido_id WHERE s.v IS NOT b.v ORDER BY 1',
      ['Agregue cada fonte antes de juntar. IS NOT compara também NULL.'], passos('<code>s.v &lt;&gt; b.v</code> ignora quem falta num lado, porque comparação com NULL não é verdadeira.', 'Uma CTE por fonte, uma linha por pedido.', 'FULL JOIN e filtro com <code>IS NOT</code>.'), {ordered: true})
  ]);

  trilha('a3r', 'Relatórios', '📚', ['pedidos', 'itens', 'vendedores', 'clientes', 'produtos'], [
    Q('a3r01', 'Pivot por status', ['pedidos'], '<code>SUM(CASE WHEN ... THEN 1 ELSE 0 END)</code> transforma valores em colunas.',
      'Mostre uma linha por mês com <code>mes</code> (AAAA-MM), <code>entregues</code>, <code>pendentes</code> e <code>cancelados</code>, em ordem de mês.',
      "SELECT substr(data, 1, 7) AS mes, SUM(CASE WHEN status = 'entregue' THEN 1 ELSE 0 END) AS entregues, SUM(CASE WHEN status = 'pendente' THEN 1 ELSE 0 END) AS pendentes, SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS cancelados FROM pedidos GROUP BY mes ORDER BY mes",
      ['Uma soma com CASE para cada coluna.'], passos('<code>COUNT(CASE ... ELSE 0 END)</code> conta também os zeros.', 'Agrupe por mês.', 'Cada coluna soma 1 quando o status é o dela.'), {ordered: true}),
    Q('a3r02', 'Contagem com FILTER', ['vendedores', 'pedidos'], '<code>COUNT(*) FILTER (WHERE ...)</code> conta só as linhas que passam no filtro, sem tirar as outras do grupo.',
      'Para cada vendedor com pedidos, mostre <code>vendedor</code>, <code>entregues</code> e <code>nao_entregues</code>.',
      "SELECT v.nome AS vendedor, COUNT(*) FILTER (WHERE pe.status = 'entregue') AS entregues, COUNT(*) FILTER (WHERE pe.status <> 'entregue') AS nao_entregues FROM vendedores v JOIN pedidos pe ON pe.vendedor_id = v.id GROUP BY v.id, v.nome",
      ['Um FILTER por coluna.'], passos('um <code>WHERE</code> geral eliminaria as linhas da outra coluna.', 'O FILTER vale só para aquela agregação.')),
    Q('a3r03', 'Carrinho em uma linha', ['pedidos', 'itens', 'produtos'], '<code>GROUP_CONCAT(coluna, \', \')</code> junta os textos do grupo numa célula.',
      'Para a separação do estoque, mostre <code>pedido_id</code> e <code>produtos</code> (nomes separados por <code>\', \'</code>) de cada pedido <b>pendente</b> que tem itens. A ordem dos nomes é livre.',
      "SELECT pe.id AS pedido_id, GROUP_CONCAT(pr.nome, ', ') AS produtos FROM pedidos pe JOIN itens i ON i.pedido_id = pe.id JOIN produtos pr ON pr.id = i.produto_id WHERE pe.status = 'pendente' GROUP BY pe.id",
      ['Agrupe pelo pedido.'], passos('contar com a ordem dos nomes sem pedir: no SQLite ela não é garantida.', 'Uma linha por pedido, com os nomes juntados.'), {lista: 'produtos'}),
    Q('a3r04', 'Mês contra mês', ['pedidos', 'itens'], '<code>LAG(valor) OVER (ORDER BY mes)</code> lê a linha anterior.',
      'Mostre <code>mes</code>, <code>receita</code> (itens, pedidos <b>entregue</b>) e <code>variacao</code> (receita menos a do mês anterior da lista; NULL no primeiro), em ordem de mês.',
      "WITH m AS (SELECT substr(pe.data, 1, 7) AS mes, SUM(i.quantidade * i.preco_unitario) AS receita FROM pedidos pe JOIN itens i ON i.pedido_id = pe.id WHERE pe.status = 'entregue' GROUP BY mes) SELECT mes, receita, receita - LAG(receita) OVER (ORDER BY mes) AS variacao FROM m ORDER BY mes",
      ['Calcule a receita por mês numa CTE e use LAG.'], passos('trocar o NULL do primeiro mês por 0 faz parecer que a receita não mudou.', 'CTE: uma linha por mês.', 'LAG traz o mês anterior para a mesma linha.'), {ordered: true})
  ]);

  trilha('a3t', 'Alteração segura', '✏️', ['pedidos', 'itens', 'pagamentos', 'estoque', 'entrada', 'produtos'], [
    S('a3t01', 'Tudo ou nada', T, 'Dentro de <code>BEGIN ... COMMIT</code>, ou entram todas as linhas ou nenhuma.',
      'Grave o pedido <b>13</b> numa transação: cliente 6, vendedor 4, data 2025-04-01, status <b>pendente</b>, frete 25; com dois itens: 1 unidade do produto 7 a 300 e 2 unidades do produto 1 a 80.',
      "BEGIN;\nINSERT INTO pedidos VALUES (13, 6, 4, '2025-04-01', 'pendente', 25);\nINSERT INTO itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES (13, 7, 1, 300), (13, 1, 2, 80);\nCOMMIT;",
      ['BEGIN; os INSERTs; COMMIT.'], passos('esquecer o <code>COMMIT</code>: nada fica gravado.', 'O pedido vem antes dos itens por causa da chave estrangeira.', 'COMMIT confirma os três registros de uma vez.'),
      {check: 'SELECT pe.cliente_id, pe.vendedor_id, pe.data, pe.status, pe.frete, i.produto_id, i.quantidade, i.preco_unitario FROM pedidos pe JOIN itens i ON i.pedido_id = pe.id WHERE pe.id = 13 ORDER BY i.produto_id',
       requer: [['\\bbegin\\b', 'BEGIN'], ['\\bcommit\\b', 'COMMIT']]}),
    S('a3t02', 'Simular e desfazer', ['produtos'], '<code>ROLLBACK</code> desfaz o que a transação mudou.',
      'Primeiro simule, numa transação, 50% de aumento na categoria <b>3</b> e <b>desfaça</b>. Depois aplique de verdade só <b>5%</b> (arredonde para 2 casas).',
      'BEGIN;\nUPDATE produtos SET preco = preco * 1.5 WHERE categoria_id = 3;\nROLLBACK;\nUPDATE produtos SET preco = ROUND(preco * 1.05, 2) WHERE categoria_id = 3;',
      ['BEGIN; UPDATE; ROLLBACK; e então o UPDATE definitivo.'], passos('confirmar a simulação aplica os dois aumentos.', 'O ROLLBACK volta o preço ao que era.', 'O segundo UPDATE é o que vale.'),
      {check: 'SELECT id, ROUND(preco, 2) AS preco FROM produtos ORDER BY id', requer: [['\\bbegin\\b', 'BEGIN'], ['\\brollback\\b', 'ROLLBACK']]}),
    S('a3t03', 'Voltar só um pedaço', ['pedidos', 'pagamentos'], '<code>SAVEPOINT nome</code> marca um ponto; <code>ROLLBACK TO nome</code> volta até ele sem perder o que veio antes.',
      'Numa transação: mude os pedidos <b>pendente</b> para <b>cancelado</b>; crie um SAVEPOINT; simule a limpeza apagando <b>todos</b> os pagamentos; volte ao SAVEPOINT; apague só o pagamento repetido (id <b>4</b>); confirme.',
      "BEGIN;\nUPDATE pedidos SET status = 'cancelado' WHERE status = 'pendente';\nSAVEPOINT limpeza;\nDELETE FROM pagamentos;\nROLLBACK TO limpeza;\nDELETE FROM pagamentos WHERE id = 4;\nCOMMIT;",
      ['SAVEPOINT limpeza; ... ROLLBACK TO limpeza;'], passos('um <code>ROLLBACK</code> sem <code>TO</code> desfaz a transação inteira, inclusive o cancelamento.', 'O cancelamento fica antes do SAVEPOINT.', 'ROLLBACK TO traz os pagamentos de volta.', 'COMMIT grava o cancelamento e a exclusão certa.'),
      {check: "SELECT 'pedido' AS t, id, status AS v FROM pedidos UNION ALL SELECT 'pagamento', id, valor FROM pagamentos ORDER BY 1, 2", requer: [['\\bsavepoint\\b', 'SAVEPOINT'], ['\\brollback\\s+(transaction\\s+)?to\\b', 'ROLLBACK TO'], ['\\bcommit\\b|\\brelease\\b', 'COMMIT']]}),
    S('a3t04', 'UPDATE com subconsulta', T, 'A subconsulta correlacionada calcula um valor para cada linha que o <code>UPDATE</code> examina.',
      'Frete grátis: zere o <code>frete</code> dos pedidos <b>entregue</b> cujo valor em itens passa de <b>1000</b>.',
      "UPDATE pedidos SET frete = 0 WHERE status = 'entregue' AND (SELECT SUM(quantidade * preco_unitario) FROM itens WHERE pedido_id = pedidos.id) > 1000;",
      ['Some os itens do próprio pedido numa subconsulta.'], passos('sem ligar a subconsulta ao pedido, a soma é a de todos os itens.', 'Rode antes um SELECT com o mesmo WHERE para conferir o que vai mudar.', 'Só então o UPDATE.'),
      {check: 'SELECT id, frete FROM pedidos ORDER BY id'}),
    S('a3t05', 'Upsert', ['estoque', 'entrada'], '<code>INSERT ... ON CONFLICT (chave) DO UPDATE</code> insere o novo e atualiza o que já existe. <code>excluded</code> é a linha que tentou entrar.',
      'Dê entrada no estoque: some a quantidade de <code>entrada</code> ao produto que já está em <code>estoque</code> e insira o que ainda não está, num só comando com <b>ON CONFLICT</b>.',
      'INSERT INTO estoque (produto_id, quantidade) SELECT produto_id, quantidade FROM entrada WHERE true ON CONFLICT (produto_id) DO UPDATE SET quantidade = quantidade + excluded.quantidade;',
      ['No INSERT ... SELECT, o SQLite pede um WHERE (pode ser WHERE true) antes do ON CONFLICT.'], passos('<code>DO UPDATE SET quantidade = excluded.quantidade</code> troca o saldo em vez de somar.', 'O conflito é na chave produto_id.', '<code>quantidade</code> é o saldo atual; <code>excluded.quantidade</code>, o que chegou.'),
      {check: 'SELECT produto_id, quantidade FROM estoque ORDER BY produto_id', requer: [['\\bon\\s+conflict\\b', 'ON CONFLICT']]})
  ]);

  const atrib = 'A coluna <code>atributos</code> guarda um JSON em texto. ';
  trilha('a3n', 'JSON', '📚', ['produtos'], [
    Q('a3n01', 'Ler um campo do JSON', ['produtos'], atrib + '<code>json_extract(coluna, \'$.campo\')</code> lê um campo; verdadeiro vira 1.',
      'Mostre <code>nome</code> e <code>cor</code> dos produtos <b>sem fio</b> (<code>sem_fio</code> verdadeiro no JSON).',
      "SELECT nome, json_extract(atributos, '$.cor') AS cor FROM produtos WHERE json_extract(atributos, '$.sem_fio') = 1",
      ["json_extract(atributos, '$.sem_fio') = 1"], passos('comparar com o texto <code>\'true\'</code> não acha nada.', 'O caminho começa em <code>$</code>.', 'O mesmo json_extract serve no SELECT e no WHERE.')),
    Q('a3n02', 'Campo que nem todos têm', ['produtos'], atrib + 'Campo que não existe devolve NULL.',
      'Mostre <code>nome</code> e <code>polegadas</code> dos produtos que têm o campo <code>polegadas</code>, da maior para a menor tela.',
      "SELECT nome, json_extract(atributos, '$.polegadas') AS polegadas FROM produtos WHERE json_extract(atributos, '$.polegadas') IS NOT NULL ORDER BY polegadas DESC",
      ['Campo ausente é NULL.'], passos("usar <code>LIKE '%polegadas%'</code> procura no texto, não no campo.", 'json_extract devolve NULL quando falta.', 'Ordene pelo número extraído.'), {ordered: true}),
    Q('a3n03', 'Abrir uma lista', ['produtos'], atrib + '<code>json_each(coluna, \'$.lista\')</code> vira uma tabela, uma linha por elemento, na coluna <code>value</code>.',
      'Quantos produtos usam cada etiqueta de <code>tags</code>? Mostre <code>tag</code> e <code>produtos</code>, da mais usada para a menos; empate em ordem alfabética.',
      "SELECT j.value AS tag, COUNT(*) AS produtos FROM produtos p, json_each(p.atributos, '$.tags') j GROUP BY j.value ORDER BY produtos DESC, tag",
      ["FROM produtos p, json_each(p.atributos, '$.tags') j"], passos('tentar ler <code>$.tags[0]</code> conta só a primeira etiqueta.', 'json_each abre a lista.', 'Depois é um GROUP BY comum.'), {ordered: true})
  ]);

  const plano = 'Rode <code>EXPLAIN QUERY PLAN</code>: <code>SCAN</code> lê a tabela toda, <code>SEARCH ... USING INDEX</code> vai direto. ';
  const grande = {semOculto: true};
  trilha('a3i', 'Índices e plano', '🚀', ['vendas', 'contas'], [
    G('a3i01', 'Índice composto', ['vendas'], plano + 'Num índice de duas colunas, a ordem importa.',
      'A consulta <code class="sql">SELECT id, valor FROM vendas WHERE loja_id = 7 AND data &gt;= \'2025-12-01\'</code> está lenta. Crie <b>um</b> índice que atenda as <b>duas</b> condições.',
      'CREATE INDEX idx_vendas_loja_data ON vendas (loja_id, data);', ['A coluna com igualdade vem primeiro.'],
      passos('com <code>(data, loja_id)</code>, o banco só usa a data para procurar.', 'Primeiro a coluna comparada com =.', 'Depois a do intervalo.'),
      {...grande, check: "EXPLAIN QUERY PLAN SELECT id, valor FROM vendas WHERE loja_id = 7 AND data >= '2025-12-01'", plano: 'USING (COVERING )?INDEX \\w+ \\(loja_id=\\? AND data>\\?\\)'}),
    S('a3i02', 'Índice único', ['clientes'], 'Um índice <code>UNIQUE</code> acelera a busca e proíbe repetição.',
      'Dois cadastros não podem ter o mesmo e-mail. Garanta isso em <code>clientes</code> com um <b>índice único</b> em <code>email</code>.',
      'CREATE UNIQUE INDEX idx_clientes_email ON clientes (email);', ['CREATE UNIQUE INDEX nome ON tabela (coluna);'],
      passos('um índice comum acelera, mas aceita e-mail repetido.', 'O UNIQUE é uma regra do banco, não só velocidade.'),
      {check: 'SELECT ii.name AS coluna, il."unique" AS unico FROM pragma_index_list(\'clientes\') il, pragma_index_info(il.name) ii', mustFail: ["INSERT INTO clientes VALUES (900, 'x', 'ana@ex.com', 'y');"]}),
    G('a3i03', 'Índice que cobre a consulta', ['vendas'], plano + 'Se o índice tem todas as colunas usadas, a tabela nem é aberta (<code>COVERING INDEX</code>).',
      'Faça a consulta <code class="sql">SELECT data, valor FROM vendas WHERE cliente_id = 42</code> ser respondida <b>só pelo índice</b>.',
      'CREATE INDEX idx_vendas_cliente ON vendas (cliente_id, data, valor);', ['Primeiro a coluna do filtro; depois as colunas do SELECT.'],
      passos('índice só em <code>cliente_id</code> acha as linhas, mas ainda abre cada uma.', 'Filtro primeiro; colunas lidas depois.', 'Cada coluna a mais custa na escrita.'),
      {...grande, check: 'EXPLAIN QUERY PLAN SELECT data, valor FROM vendas WHERE cliente_id = 42', plano: 'USING COVERING INDEX \\w+ \\(cliente_id=\\?\\)'}),
    G('a3i04', 'Ordenar sem ordenar', ['vendas'], plano + '<code>USE TEMP B-TREE FOR ORDER BY</code> quer dizer que o banco precisou ordenar o resultado.',
      'Faça <code class="sql">SELECT id, data, valor FROM vendas WHERE status = \'cancelada\' ORDER BY valor DESC LIMIT 10</code> procurar pelo status e já sair em ordem, sem ordenação extra.',
      'CREATE INDEX idx_vendas_status_valor ON vendas (status, valor);', ['O índice já guarda as linhas ordenadas pela segunda coluna.'],
      passos('índice só no status acha as linhas e depois ordena tudo.', 'Com (status, valor), as vendas de cada status já estão em ordem de valor.', 'O LIMIT para nas 10 primeiras.'),
      {...grande, check: "EXPLAIN QUERY PLAN SELECT id, data, valor FROM vendas WHERE status = 'cancelada' ORDER BY valor DESC LIMIT 10", plano: 'USING (COVERING )?INDEX \\w+ \\(status=\\?\\)', naoPlano: 'TEMP B-TREE'}),
    item('query', 'grande')('a3i05', 'Função na coluna desliga o índice', ['vendas'], 'Já existe o índice <code>idx_vendas_data</code>. ' + plano,
      'Este relatório não usa o índice: <code class="sql">SELECT COUNT(*) AS vendas, ROUND(SUM(valor), 2) AS total FROM vendas WHERE strftime(\'%Y-%m\', data) = \'2025-03\'</code>. Reescreva para dar o mesmo resultado <code>vendas</code> e <code>total</code> <b>usando o índice</b>. Você pode rodar com <code>EXPLAIN QUERY PLAN</code> na frente para conferir.',
      "SELECT COUNT(*) AS vendas, ROUND(SUM(valor), 2) AS total FROM vendas WHERE data >= '2025-03-01' AND data < '2025-04-01'",
      ['Compare a coluna pura com um intervalo de datas.'], passos('qualquer função em volta da coluna esconde o índice.', 'Troque o mês por um intervalo: a partir do dia 1, antes do dia 1 do mês seguinte.'),
      {...grande, plano: 'SEARCH (TABLE )?vendas USING (COVERING )?INDEX idx_vendas_data'})
  ]);
})();
