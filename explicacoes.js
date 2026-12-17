/* ═══════════ Explicações detalhadas ═══════════
   EXPLAIN[id]  → passo a passo em linguagem simples (aparece recolhido, para não "entregar" a resposta) */

const E = (steps, trap) =>
  '<ol>' + steps.map(s => `<li>${s}</li>`).join('') + '</ol>' + (trap ? `<p class="trap">⚠️ <b>Cuidado:</b> ${trap}</p>` : '');

const EXPLAIN = {
/* ── Fundamentos ── */
'inner-join': E([
  'Os dados estão separados: o pedido guarda só o <code>cliente_id</code>, e o nome está em outra tabela.',
  '<code>JOIN clientes c ON c.id = p.cliente_id</code> é o "encaixe": para cada pedido, o banco procura o cliente com o mesmo id.',
  'Os apelidos (<code>p</code> e <code>c</code>) abreviam os nomes e dizem de qual tabela vem cada coluna.',
  'Depois do encaixe, o WHERE filtra apenas os pedidos \'entregue\'. Os aliases <code>AS pedido_id</code> e <code>AS cliente</code> dão os nomes pedidos às colunas.'
], 'esquecer o ON gera um "produto cartesiano": cada pedido combinado com cada cliente.'),
'group-by': E([
  'Primeiro junte clientes e pedidos para ter uma linha por pedido já com o nome do cliente.',
  '<code>GROUP BY c.id, c.nome</code> agrupa as linhas: todos os pedidos do mesmo cliente viram um grupo.',
  '<code>COUNT(*)</code> conta quantas linhas há em cada grupo — o total de pedidos daquele cliente.',
  '<code>HAVING COUNT(*) &gt;= 2</code> filtra os <b>grupos</b> já contados. Se usasse WHERE, ele rodaria antes de existir contagem.'
], 'WHERE filtra linhas antes do agrupamento; HAVING filtra grupos depois.'),
'window-rank': E([
  'Queremos o mais caro <b>de cada categoria</b>, sem perder as linhas (por isso GROUP BY não serve).',
  '<code>RANK() OVER (PARTITION BY categoria ORDER BY preco DESC)</code> numera os produtos dentro de cada categoria: 1 = o mais caro.',
  'Não dá para usar o resultado de RANK diretamente no WHERE; então colocamos tudo em uma <b>subconsulta</b> e filtramos <code>WHERE r = 1</code> por fora.'
], 'em caso de empate no preço, o RANK dá posição 1 para os dois — ambos aparecem.'),

/* ── D1 ── */
d1p1: E(['Em <code>salario * 12</code> o banco calcula a conta linha a linha.', '<code>AS salario_anual</code> dá um nome (alias) à coluna calculada; sem ele o título seria a própria fórmula.'], 'se o salário fosse NULL, o resultado também seria NULL.'),
d1p2: E(['<code>DISTINCT</code> remove as repetições: cargos iguais aparecem uma vez só.', '<code>ORDER BY cargo</code> coloca em ordem alfabética (A→Z).'], 'DISTINCT vem logo após o SELECT e vale para a linha inteira.'),
d1p3: E(["O operador <code>||</code> cola textos: <code>nome || ' - ' || cargo</code>.", 'O texto fixo (o traço com espaços) vai entre aspas simples.', 'O <code>WHERE departamento_id = 20</code> restringe ao departamento pedido.'], 'se qualquer pedaço for NULL, o resultado inteiro vira NULL.'),

/* ── D2 ── */
d2p1: E(['<code>BETWEEN 4000 AND 7000</code> aceita 4000 e 7000 também (limites incluídos).', '<code>ORDER BY salario DESC, nome</code>: primeiro o maior salário; se empatar, ordem alfabética do nome.'], 'duas pessoas com o mesmo salário só têm ordem garantida se você der um critério de desempate.'),
d2p2: E(['NULL significa "valor desconhecido/ausente", não é zero nem texto vazio.', 'Por isso a comparação é <code>IS NULL</code>. O <code>= NULL</code> nunca dá verdadeiro.'], 'o oposto é <code>IS NOT NULL</code>.'),
d2p3: E(['O departamento: <code>departamento_id IN (10, 20)</code> é um jeito curto de escrever "= 10 OU = 20".', "O nome: <code>nome LIKE 'M%'</code> (começa com M) <b>OU</b> <code>nome LIKE '%a'</code> (termina com a). O <code>%</code> significa \"qualquer coisa\".", 'Junte as duas partes com AND, e coloque o grupo do OR entre <b>parênteses</b>.'], 'sem parênteses, o AND é avaliado antes do OR e o resultado muda completamente.'),
d2p4: E(['Ordene por salário do maior para o menor.', '<code>LIMIT 3</code> mantém só as 3 primeiras (no Oracle seria <code>FETCH FIRST 3 ROWS ONLY</code>).'], 'LIMIT sempre depois do ORDER BY.'),

/* ── D3 ── */
d3p1: E(['<code>UPPER(nome)</code> devolve o nome em maiúsculas; <code>LENGTH(nome)</code> conta os caracteres (espaços também contam).', 'Funções de linha única rodam uma vez para cada linha e devolvem um valor por linha.'], null),
d3p2: E(['<code>COALESCE(comissao, 0)</code> olha o primeiro valor: se não for nulo, usa ele; se for nulo, usa o próximo (0).', 'É o equivalente ao <code>NVL</code> do Oracle e evita que contas com NULL deem NULL.'], null),
d3p3: E(['<code>CASE</code> funciona como um "se/senão": o banco testa os <code>WHEN</code> de cima para baixo.', 'O primeiro verdadeiro vence — por isso testamos ≥ 7000 antes de ≥ 4000.', '<code>ELSE</code> cobre o que sobrou. Termine sempre com <code>END</code>.'], 'inverter a ordem dos WHEN faria todo mundo cair em "Média".'),
d3p4: E(["As datas estão como texto no formato <code>AAAA-MM-DD</code>.", "<code>strftime('%Y', admissao)</code> extrai só o ano (como texto); <code>CAST(... AS INTEGER)</code> transforma em número.", "O filtro <code>admissao &gt;= '2022-01-01'</code> funciona porque o formato ISO ordena certo como texto."], 'em outros formatos (DD/MM/AAAA) essa comparação não funcionaria.'),

/* ── D4 ── */
d4p1: E(['Funções de agregação transformam muitas linhas em uma só: <code>COUNT(*)</code> conta linhas, <code>AVG</code> faz a média, <code>MAX</code> pega o maior.', '<code>ROUND(AVG(salario), 2)</code> arredonda a média para 2 casas.', 'Sem GROUP BY, toda a tabela é um único grupo.'], null),
d4p2: E(['<code>GROUP BY departamento_id</code> separa os funcionários por departamento.', '<code>COUNT(*)</code> conta cada grupo.', '<code>HAVING COUNT(*) &gt; 2</code> mantém só os grupos grandes.'], 'não use WHERE para filtrar contagens.'),
d4p3: E(['<code>COUNT(*)</code> conta todas as linhas.', '<code>COUNT(comissao)</code> conta só as linhas em que comissao <b>não é nula</b>.', 'Esse contraste cai muito em prova.'], null),
d4p4: E(['<code>SUM(salario)</code> soma por grupo; <code>ORDER BY soma_salarios DESC</code> ordena pelo alias.', 'Quem não tem departamento (NULL) forma um grupo próprio — não é descartado.'], null),

/* ── D5 ── */
d5p1: E(['Funcionário guarda só o número do departamento; o nome está na outra tabela.', '<code>JOIN departamentos d ON d.id = f.departamento_id</code> liga os dois.', 'Quem não tem departamento some do resultado (INNER JOIN só mantém quem encaixa).'], null),
d5p2: E(['<code>LEFT JOIN</code> mantém <b>todos</b> os departamentos, mesmo sem funcionários (as colunas de f ficam NULL).', '<code>COUNT(f.id)</code> conta só os ids que existem — dá 0 para o departamento vazio. Com <code>COUNT(*)</code> daria 1.', 'Agrupe por departamento para ter uma linha por departamento.'], 'COUNT(*) conta a linha "vazia" do LEFT JOIN como 1.'),
d5p3: E(['A tabela de funcionários tem o <code>gerente_id</code>, que aponta para outro funcionário da <b>mesma tabela</b>.', 'Use a tabela duas vezes com apelidos diferentes: <code>f</code> (funcionário) e <code>g</code> (gerente).', 'A ligação é <code>g.id = f.gerente_id</code>. Isso se chama <i>self join</i>.'], null),
d5p4: E(['Faça LEFT JOIN de departamentos com funcionários.', 'Departamentos sem funcionários ficam com <code>f.id</code> NULL.', 'O <code>WHERE f.id IS NULL</code> deixa só esses — é o "anti-join".'], 'o filtro IS NULL precisa ficar no WHERE (depois do JOIN), não no ON.'),

/* ── D6 ── */
d6p1: E(['A subconsulta <code>(SELECT AVG(salario) FROM funcionarios)</code> roda primeiro e vira um único número.', 'A consulta de fora compara cada salário com esse número.'], 'a subconsulta com = ou &gt; deve devolver uma única linha e coluna.'),
d6p2: E(['A subconsulta devolve a lista de departamentos que têm alguém ganhando &gt; 8000.', '<code>id IN (lista)</code> pega os departamentos cujo id está nessa lista.'], null),
d6p3: E(['Para cada funcionário <code>f</code>, a subconsulta calcula o <b>maior salário do departamento dele</b> (note o <code>f.departamento_id</code> vindo de fora).', 'Se o salário da pessoa é igual a esse máximo, ela entra.', 'Isso é uma subconsulta <i>correlacionada</i>: depende da linha de fora.'], 'quem não tem departamento não aparece, pois NULL = NULL não é verdadeiro.'),
d6p4: E(['<code>EXISTS</code> pergunta: "existe pelo menos uma linha nessa subconsulta?".', 'Para cada pessoa <code>g</code>, procuramos alguém cujo <code>gerente_id</code> seja o id dela. Se achar, ela é gerente.', 'O que vai no SELECT da subconsulta não importa (usamos <code>1</code>).'], null),

/* ── D7 ── */
d7p1: E(['<code>UNION</code> empilha os resultados de duas consultas e remove repetidos.', 'As duas precisam ter o mesmo número de colunas; o nome da coluna vem da primeira (<code>AS ref</code>).', 'O <code>ORDER BY</code> vem só uma vez, no fim.'], null),
d7p2: E(['<code>INTERSECT</code> devolve só o que aparece nas <b>duas</b> consultas.', 'Consulta 1: departamentos com alguém com comissão. Consulta 2: departamentos com alguém ganhando ≥ 8500. O resultado é o que há em comum.'], null),
d7p3: E(['<code>EXCEPT</code> (MINUS no Oracle) devolve o que está na primeira consulta e <b>não</b> está na segunda.', 'Todos os ids de departamentos menos os ids que aparecem em funcionários = departamentos vazios.'], null),

/* ── D8 ── */
d8s1: E(['Para inserir: <code>INSERT INTO tabela VALUES (...)</code>, com os valores na <b>mesma ordem das colunas</b> da tabela.', 'Textos entre aspas simples; <code>NULL</code> sem aspas para "sem valor".', 'Dica: listar as colunas (<code>INSERT INTO t (col1, col2) VALUES ...</code>) evita erro de ordem.'], 'o departamento 30 e o gerente 9 precisam existir (chave estrangeira).'),
d8s2: E(['<code>UPDATE tabela SET coluna = novo_valor WHERE ...</code> altera linhas existentes.', '<code>salario = salario * 1.10</code> usa o valor atual para calcular o novo (+10%).', "O WHERE restringe a quem é do departamento 20 <b>e</b> tem cargo parecido com 'Desenvolvedor'."], 'UPDATE sem WHERE muda a tabela inteira!'),
d8s3: E(['<code>DELETE FROM tabela WHERE condição</code> apaga só as linhas que casam com a condição.', "Aqui a condição é <code>cargo = 'Estagiária'</code>."], 'DELETE sem WHERE apaga tudo.'),
d8s4: E(['Queremos mudar só quem está no departamento 10 e ainda <b>não tem</b> comissão.', 'Verifique "não tem" com <code>comissao IS NULL</code> — e não com = NULL.'], null),
d8s5: E(['Escreva dois comandos DELETE separados por <code>;</code>.', 'As chaves estrangeiras protegem os dados: só dá para apagar um registro se ninguém depender dele.', 'O departamento 50 e o funcionário 12 não são referenciados por ninguém, então podem ser removidos.'], 'se tentar apagar alguém que é gerente de outra pessoa, o banco recusa.'),

/* ── D9 ── */
d9s1: E(['<code>CREATE TABLE nome ( coluna tipo restrições, ... )</code> cria a estrutura.', '<code>PRIMARY KEY</code> identifica cada linha; <code>NOT NULL</code> obriga ter valor.', '<code>REFERENCES departamentos(id)</code> cria a chave estrangeira: só aceita departamentos que existam.', 'O sistema testa se você realmente protegeu a tabela (tenta inserir dados inválidos).'], 'sempre informe a coluna referenciada: REFERENCES tabela(coluna).'),
d9s2: E(['<code>ALTER TABLE tabela ADD COLUMN coluna tipo</code> acrescenta uma coluna sem perder os dados.', 'As linhas existentes ficam com NULL na nova coluna.'], null),
d9s3: E(['Uma <b>view</b> é uma consulta salva com nome — uma "tabela virtual".', 'A consulta dentro dela é o LEFT JOIN + COUNT dos exercícios de junção.', 'Os dados não são copiados: a view sempre mostra o estado atual das tabelas.'], null),
d9s4: E(['Um <b>índice</b> funciona como o índice de um livro: ajuda o banco a achar linhas por aquela coluna sem ler a tabela inteira.', 'Sintaxe: <code>CREATE INDEX nome ON tabela (coluna);</code>'], 'índices aceleram leituras, mas deixam inserções um pouco mais lentas.'),
d9s5: E(['<code>DEFAULT 3</code> preenche a nota com 3 quando você não informar.', '<code>CHECK (nota BETWEEN 1 AND 5)</code> rejeita qualquer valor fora do intervalo.', 'Junte com <code>NOT NULL</code> e a chave estrangeira para funcionario_id.'], null),

/* ── Projeto BiblioTech ── */
p01: E(['Comece pelas tabelas que não dependem de ninguém: autores.', '<code>id INTEGER PRIMARY KEY</code>; nome é obrigatório (<code>NOT NULL</code>); país é opcional.'], null),
p02: E(['Livros depende de autores: <code>autor_id</code> usa <code>REFERENCES autores(id)</code>.', '<code>isbn TEXT UNIQUE</code> impede dois livros com o mesmo ISBN.', '<code>exemplares</code> tem <code>DEFAULT 1</code> e <code>CHECK (exemplares &gt;= 0)</code> para nunca ficar negativo.', 'Mantenha a <b>ordem das colunas</b> do enunciado: a carga de dados (etapa 6) depende dela.'], null),
p03: E(['<code>email TEXT NOT NULL UNIQUE</code>: obrigatório e sem repetição — duas pessoas não podem ter o mesmo e-mail.'], null),
p04: E(['Empréstimos liga um livro a um membro: duas chaves estrangeiras.', '<code>data_devolucao</code> fica sem NOT NULL de propósito: enquanto o livro não volta, o valor é NULL.', 'Por isso criamos as tabelas-pai (autores, livros, membros) antes desta.'], null),
p05: E(['Um único <code>INSERT INTO autores VALUES (...), (...), ...;</code> pode inserir várias linhas.', 'Confira que os valores seguem a ordem das colunas: id, nome, país.'], null),
p06: E(['Os autores já existem, então as chaves estrangeiras de livros são aceitas.', 'Valores na ordem: id, título, autor_id, ano, gênero, isbn, exemplares.', 'Títulos com acento funcionam normalmente entre aspas simples.'], null),
p07: E(['Mesma ideia: id, nome, e-mail e data de cadastro (texto <code>AAAA-MM-DD</code>).', 'E-mails repetidos seriam recusados pela restrição UNIQUE.'], null),
p08: E(['Empréstimos exige livros e membros já cadastrados (por isso a carga vem depois).', 'Escreva <code>NULL</code> (sem aspas) na devolução dos livros que ainda não voltaram.'], null),
p09: E(['Junte livros com autores: <code>autores a ON a.id = l.autor_id</code>.', 'Dê o alias <code>AS autor</code> ao nome do autor e ordene por título.'], null),
p10: E(['Junte empréstimos com livros e com membros (dois JOINs).', 'Livro em aberto = <code>data_devolucao IS NULL</code>.', 'Ordene pela data do empréstimo.'], null),
p11: E(['Junte membros com empréstimos e agrupe por membro.', '<code>COUNT(*)</code> dá o total de empréstimos de cada um.', 'Ordene do maior para o menor e, no empate, por nome.'], null),
p12: E(['<code>julianday(data)</code> transforma uma data em número de dias; subtrair dois julianday dá a diferença em dias.', 'Dias desde o empréstimo menos 14 de prazo = dias de atraso.', 'Filtre os não devolvidos com atraso positivo e ordene do maior atraso para o menor.', "Usamos a data fixa '2025-06-30' como \"hoje\" para o resultado não mudar com o tempo."], null),
p13: E(['<code>UPDATE emprestimos SET data_devolucao = \'2025-06-28\' WHERE id = 2;</code>', 'O WHERE garante que só o empréstimo 2 muda.'], 'sem WHERE, todos os empréstimos seriam marcados como devolvidos.'),
p14: E(['As chaves estrangeiras impedem apagar um membro que ainda tem empréstimos.', 'Ordem correta: primeiro apague os <b>filhos</b> (empréstimos do membro 4) e só depois o <b>pai</b> (o membro 4).'], 'inverter a ordem gera erro de chave estrangeira.'),
p15: E(['A view guarda a consulta dos empréstimos em aberto para reutilizar.', 'Use os aliases pedidos: <code>emprestimo_id</code>, <code>titulo</code>, <code>membro</code>, <code>data_emprestimo</code>.'], null),
p16: E(['Os índices nas chaves estrangeiras (livro_id, membro_id) aceleram os JOINs e buscas por empréstimos.', 'Dois comandos <code>CREATE INDEX</code>, um para cada coluna.'], null),
p17: E(['Na CTE (<code>WITH t AS (...)</code>), conte empréstimos por gênero.', 'Na consulta de fora, <code>RANK() OVER (ORDER BY emprestimos DESC)</code> numera os gêneros do mais emprestado ao menos emprestado.', 'Ordene por ranking e gênero.'], 'a CTE é só um "rascunho nomeado" da consulta, que deixa tudo mais legível.'),

/* ── Fase 4: Window Functions e CTEs ── */
wf01: E(['<code>SUM(preco) OVER ()</code>: o <code>OVER</code> vazio quer dizer "a janela é a tabela inteira".', 'O banco soma todos os preços uma vez e coloca o mesmo resultado em cada linha.', 'Nenhuma linha some, ao contrário do <code>GROUP BY</code>.'], 'sem <code>OVER</code>, o <code>SUM</code> viraria agregação e misturar com <code>nome</code> daria erro ou uma linha só.'),
wf02: E(['<code>MAX(salario) OVER (PARTITION BY departamento_id)</code> acha o maior salário <b>de cada departamento</b> e repete em cada pessoa dele.', 'Subtraia o salário da própria linha: <code>maior - salario</code> é quanto falta para o topo (0 para quem é o maior).', 'O <code>WHERE departamento_id IN (10, 30)</code> roda antes da janela: só esses departamentos entram na conta.'], 'a janela vê só as linhas que sobraram do WHERE.'),
wf03: E(['<code>PARTITION BY cliente_id</code> separa os pedidos por cliente.', '<code>ORDER BY data</code> dentro do <code>OVER</code> define quem é o 1º, o 2º, o 3º.', '<code>ROW_NUMBER()</code> numera 1, 2, 3... e recomeça em 1 a cada cliente.'], 'o <code>ORDER BY</code> do <code>OVER</code> não ordena a saída; se quiser a resposta ordenada, acrescente outro no fim.'),
wf04: E(['Filtre o departamento 20 e ordene as duas funções por <code>salario</code> (menor primeiro).', 'Os dois de 6000 empatam: ambos recebem posição 1.', '<code>RANK</code> pula depois do empate (próximo = 3); <code>DENSE_RANK</code> não pula (próximo = 2).'], 'use DENSE_RANK quando quiser "o 2º maior valor", e RANK quando a posição deve contar quantos vieram antes.'),
wf05: E(['<code>SUM(salario) OVER (ORDER BY admissao)</code>: com <code>ORDER BY</code> na janela, a soma vai acumulando.', 'A 1ª linha mostra só o seu salário; a 2ª, a soma das duas; e assim por diante.', 'Feche com <code>ORDER BY admissao</code> para a resposta sair na mesma ordem.'], 'se duas linhas tivessem a mesma data, o quadro padrão (RANGE) as somaria juntas.'),
wf06: E(['Todos os funcionários, na ordem de <code>admissao</code>.', '<code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> escolhe a linha atual e as 2 anteriores.', '<code>AVG</code> faz a média só dessas linhas: a janela "anda" a cada linha.'], 'nas duas primeiras linhas há menos de 3 valores, e a média usa só os que existem.'),
wf07: E(['Repita <code>PARTITION BY cliente_id ORDER BY data</code> nas duas funções.', '<code>LAG(data)</code> traz a data da linha de cima (pedido anterior do mesmo cliente).', '<code>LEAD(data)</code> traz a da linha de baixo (próximo pedido).'], 'o primeiro pedido de cada cliente não tem anterior, e o último não tem próximo: o resultado é NULL.'),
wf08: E(['<code>SUM(preco) OVER (PARTITION BY categoria)</code> dá o total da categoria em cada linha.', 'Divida o preço por esse total e multiplique por <code>100.0</code>.', '<code>ROUND(..., 1)</code> deixa uma casa decimal.'], 'com <code>100</code> sem o ".0", alguns bancos fazem divisão inteira e o resultado trunca.'),
wf09: E(['<code>ORDER BY salario DESC, id</code> dentro do <code>OVER</code> deixa o mais bem pago primeiro e desempata pelo id.', '<code>NTILE(4)</code> reparte as 14 linhas em 4 faixas: 4, 4, 3 e 3 linhas.', 'A faixa 1 tem os maiores salários.'], 'sem desempate, dois salários iguais poderiam cair em faixas diferentes de uma execução para outra.'),
wf10: E(['Em cada departamento (10 e 30), ordene por <code>admissao</code>.', '<code>FIRST_VALUE(nome)</code> pega o nome da primeira linha do quadro: quem entrou primeiro.', '<code>LAST_VALUE(nome)</code> só pega o último do grupo se o quadro for <code>ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING</code>.'], 'sem ampliar o quadro, <code>LAST_VALUE</code> devolve a própria linha.'),
wf11: E(['Dentro da subconsulta, <code>ROW_NUMBER()</code> numera os salários de cada departamento do maior para o menor.', 'Por fora, <code>WHERE n &lt;= 2</code> mantém os 2 primeiros de cada grupo.', 'O <code>WHERE departamento_id IS NOT NULL</code> de dentro tira quem não tem departamento.'], 'não dá para escrever <code>WHERE ROW_NUMBER() ... &lt;= 2</code> na mesma consulta: o WHERE roda antes da janela.'),
cte01: E(['<code>WITH caros AS (...)</code> guarda a consulta dos produtos de preço &gt;= 700 com o nome <code>caros</code>.', 'A consulta de baixo usa <code>caros</code> como se fosse uma tabela.', 'Agrupe por <code>categoria</code> e conte.'], 'a CTE existe só durante este comando; não vira tabela no banco.'),
cte02: E(['1ª CTE (<code>total_pedido</code>): some <code>preco * quantidade</code> por pedido, sem os cancelados.', '2ª CTE (<code>por_cliente</code>): agrupe a primeira por cliente, contando pedidos e somando o total.', 'Consulta final: junte com <code>clientes</code>, filtre quem tem 2+ pedidos e calcule o ticket médio.'], 'só se escreve <code>WITH</code> uma vez; a 2ª CTE vem depois de uma vírgula.'),
cte03: E(['A CTE <code>media</code> calcula <code>AVG(salario)</code> uma única vez e devolve uma linha.', '<code>CROSS JOIN media</code> coloca essa média ao lado de cada funcionário.', 'Use <code>media.m</code> no WHERE (comparar) e no SELECT (a diferença).'], 'a subconsulta repetida teria de ser escrita duas vezes, e as duas teriam de ficar iguais.'),
cte04: E(['Na CTE <code>r</code>, <code>DENSE_RANK() OVER (PARTITION BY departamento_id ORDER BY salario DESC)</code> dá a posição de cada salário no departamento.', 'Por fora, <code>WHERE pos = 2</code> fica com o segundo maior.', 'Sem departamento (NULL) é filtrado dentro da CTE.'], 'com RANK, um empate no 1º lugar faria o 2º lugar não existir (próxima posição seria 3).'),
cte05: E(['A âncora <code>SELECT 1</code> cria a primeira linha (i = 1).', 'A parte recursiva <code>SELECT i + 1 FROM n WHERE i &lt; 10</code> lê a própria CTE e gera a próxima linha.', 'Ela repete até a condição <code>i &lt; 10</code> falhar. Na consulta final, <code>i * i</code> dá o quadrado.'], 'sem a condição de parada, a recursão não termina.'),
cte06: E(['Âncora: quem não tem gerente (<code>gerente_id IS NULL</code>) é o nível 1.', 'Parte recursiva: junte <code>funcionarios</code> com a própria CTE por <code>f.gerente_id = o.id</code> e some 1 ao nível: é a camada seguinte.', 'Cada rodada desce um nível, até ninguém mais responder a ninguém. Ordene por nível e nome.'], 'se houvesse um ciclo (A chefia B e B chefia A), a recursão nunca pararia.'),
cte07: E(['A CTE <code>qtd</code> conta pedidos por <code>cliente_id</code>: só aparecem clientes que têm pedido.', '<code>LEFT JOIN</code> a partir de <code>clientes</code> mantém quem não tem pedido, com NULL.', '<code>COALESCE(q.n, 0)</code> troca o NULL por 0.'], 'com <code>JOIN</code> comum, o cliente sem pedidos sumiria da lista.'),
cte08: E(['A CTE <code>cat</code> soma preço × quantidade por categoria, só dos pedidos entregues.', 'A consulta final lê <code>cat</code> e, dentro dela, usa <code>(SELECT SUM(receita) FROM cat)</code> para o total: a mesma CTE, duas vezes.', 'Percentual = receita × 100.0 ÷ total, com <code>ROUND(..., 1)</code>.'], 'se o uso fosse só um, uma subconsulta no FROM daria o mesmo resultado; a CTE ganha quando há reaproveitamento ou quando o nome deixa o passo mais claro.'),
};
