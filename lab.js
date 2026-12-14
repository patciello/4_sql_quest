'use strict';
/* ═══════════ Lab visual — o SQL passo a passo, em tabelas pequenas ═══════════
   Aparece dentro do exercício: LAB_SB pela lição da trilha, LAB_LESSONS pelo id do exercício de treino (`practice`).
   Os dados são só do lab (não usam o SQLite). */

const LAB_CLI = {h: ['id', 'nome', 'cidade'], r: [[1, 'Ana', 'Valença'], [2, 'Bruno', 'Barra'], [3, 'Carla', 'Valença'], [4, 'Diego', 'Volta Redonda']]};
const LAB_PED = {h: ['id', 'cliente_id', 'status', 'valor'], r: [[101, 1, 'entregue', 50], [102, 2, 'pendente', 30], [103, 1, 'entregue', 80], [104, 3, 'entregue', 20], [105, 2, 'entregue', 40]]};
const LAB_J = {h: ['p.id', 'p.status', 'c.nome'], r: [[101, 'entregue', 'Ana'], [102, 'pendente', 'Bruno'], [103, 'entregue', 'Ana'], [104, 'entregue', 'Carla'], [105, 'entregue', 'Bruno']]};
const LAB_J3 = {h: ['p.id', 'c.nome', 'p.valor'], r: [[101, 'Ana', 50], [102, 'Bruno', 30], [103, 'Ana', 80], [104, 'Carla', 20], [105, 'Bruno', 40]]};
const LAB_LJ = {h: ['c.nome', 'p.id'], r: [['Ana', 101], ['Ana', 103], ['Bruno', 102], ['Bruno', 105], ['Carla', 104], ['Diego', 'NULL']]};
const LAB_SOMA = {h: ['nome', 'total'], r: [['Ana', 130], ['Bruno', 70], ['Carla', 20]]};
const LAB_RES = 'Resultado';
const LK = 'k', LD = 'd', LW = 'w';          // mantida · removida · atenção

const LAB_LESSONS = [
  {n: 'INNER JOIN', practice: 'inner-join', sql: ['SELECT p.id, c.nome', 'FROM pedidos p', 'INNER JOIN clientes c ON c.id = p.cliente_id', "WHERE p.status = 'entregue';"], steps: [
    {c: 1, ti: 'FROM', t: 'Começa em pedidos. Cada pedido guarda só o cliente_id, não o nome.', tabs: [{l: 'pedidos', T: LAB_PED, hc: [1]}]},
    {c: 2, ti: 'INNER JOIN', t: 'Liga pedidos.cliente_id a clientes.id. Cada pedido ganha o nome do cliente.', tabs: [{l: 'clientes', T: LAB_CLI, hc: [0]}, {l: 'Tabela combinada (temporária)', T: LAB_J}]},
    {c: 3, ti: 'WHERE', t: 'Filtra a tabela combinada. O pedido 102 sai.', tabs: [{l: 'Tabela combinada', T: LAB_J, s: [LK, LD, LK, LK, LK], hc: [1]}]},
    {c: 0, ti: 'SELECT', t: 'Mantém p.id e c.nome. A Ana aparece 2 vezes: o resultado tem uma linha por pedido.', tabs: [{l: LAB_RES, T: {h: ['pedido_id', 'cliente'], r: [[101, 'Ana'], [103, 'Ana'], [104, 'Carla'], [105, 'Bruno']]}}]}]},
  {n: 'GROUP BY', practice: 'xb05', sql: ['SELECT c.nome, COUNT(*) AS total', 'FROM pedidos p', 'JOIN clientes c ON c.id = p.cliente_id', 'GROUP BY c.nome;'], steps: [
    {c: 2, ti: 'FROM + JOIN', t: 'O mesmo JOIN de antes: cada pedido ganha o nome do cliente.', tabs: [{l: 'Tabela combinada', T: LAB_J}]},
    {c: 3, ti: 'GROUP BY', t: 'Linhas com o mesmo nome vão para o mesmo grupo (mesma cor).', tabs: [{l: 'Grupos', T: LAB_J, s: ['g1', 'g2', 'g1', 'g3', 'g2'], hc: [2]}]},
    {c: 0, ti: 'SELECT', t: 'COUNT(*) conta as linhas de cada grupo. Sai uma linha por grupo.', tabs: [{l: LAB_RES, T: {h: ['nome', 'total'], r: [['Ana', 2], ['Bruno', 2], ['Carla', 1]]}, s: ['g1', 'g2', 'g3']}]}]},
  {n: 'LEFT JOIN', practice: 'xb03', sql: ['SELECT c.nome', 'FROM clientes c', 'LEFT JOIN pedidos p ON p.cliente_id = c.id', 'WHERE p.id IS NULL;'], steps: [
    {c: 1, ti: 'FROM', t: 'Começa com TODOS os clientes, inclusive o Diego.', tabs: [{l: 'clientes', T: LAB_CLI, s: [LK, LK, LK, LK]}]},
    {c: 2, ti: 'LEFT JOIN', t: 'Mantém todos os clientes. Quem não tem pedido fica com NULL. Num INNER JOIN, o Diego sumiria aqui.', tabs: [{l: 'Tabela combinada', T: LAB_LJ, s: [0, 0, 0, 0, 0, LW], hc: [1]}]},
    {c: 3, ti: 'WHERE', t: 'IS NULL acha as linhas sem par. Só o Diego não casou com nenhum pedido.', tabs: [{l: 'Tabela combinada', T: LAB_LJ, s: [LD, LD, LD, LD, LD, LK], hc: [1]}]},
    {c: 0, ti: 'SELECT', t: 'Receita clássica: "quais clientes nunca compraram?".', tabs: [{l: LAB_RES, T: {h: ['nome'], r: [['Diego']]}}]}]},
  {n: 'SUM e AVG', practice: 'xb06', sql: ['SELECT SUM(valor) AS total,', '       AVG(valor) AS media', 'FROM pedidos', "WHERE status = 'entregue';"], steps: [
    {c: 2, ti: 'FROM', t: 'Começa com todos os pedidos.', tabs: [{l: 'pedidos', T: LAB_PED, s: [LK, LK, LK, LK, LK]}]},
    {c: 3, ti: 'WHERE', t: 'Só os pedidos entregues entram na conta.', tabs: [{l: 'pedidos', T: LAB_PED, s: [LK, LD, LK, LK, LK], hc: [2]}]},
    {c: 0, ti: 'SUM e AVG', t: '50 + 80 + 20 + 40 = 190, e 190 ÷ 4 = 47,5. Sem GROUP BY, tudo vira uma linha só.', tabs: [{l: 'valores que entraram', T: {h: ['valor'], r: [[50], [80], [20], [40]]}, s: [LK, LK, LK, LK]}, {l: LAB_RES, T: {h: ['total', 'media'], r: [[190, 47.5]]}}]}]},
  {n: 'HAVING', practice: 'xb07', sql: ['SELECT c.nome, SUM(p.valor) AS total', 'FROM pedidos p', 'JOIN clientes c ON c.id = p.cliente_id', 'GROUP BY c.nome', 'HAVING SUM(p.valor) > 70;'], steps: [
    {c: 2, ti: 'JOIN', t: 'Cada pedido ganha o nome do cliente.', tabs: [{l: 'Tabela combinada', T: LAB_J3}]},
    {c: 3, ti: 'GROUP BY', t: 'Mesmo nome, mesmo grupo (mesma cor).', tabs: [{l: 'Grupos', T: LAB_J3, s: ['g1', 'g2', 'g1', 'g3', 'g2'], hc: [1]}]},
    {c: 0, ti: 'SUM por grupo', t: 'Cada grupo vira uma linha com a soma.', tabs: [{l: 'Soma por grupo', T: LAB_SOMA, s: ['g1', 'g2', 'g3']}]},
    {c: 4, ti: 'HAVING', t: 'HAVING filtra grupos; WHERE filtra linhas. O Bruno tem exatamente 70, e 70 não é maior que 70.', tabs: [{l: 'Soma por grupo', T: LAB_SOMA, s: [LK, LD, LD], hc: [1]}]},
    {c: 0, ti: 'Final', t: 'Só quem passou pelo filtro.', tabs: [{l: LAB_RES, T: {h: ['nome', 'total'], r: [['Ana', 130]]}}]}]},
  {n: 'UPDATE', practice: 'xc03', sql: ['UPDATE pedidos', "SET status = 'entregue'", 'WHERE id = 102;'], steps: [
    {c: 2, ti: 'WHERE', t: 'Primeiro acha a linha alvo: id = 102.', tabs: [{l: 'pedidos', T: LAB_PED, s: [0, LK, 0, 0, 0], hc: [0]}]},
    {c: 1, ti: 'SET', t: 'Troca a coluna só nessa linha.', tabs: [{l: 'pedidos depois', T: {h: LAB_PED.h, r: LAB_PED.r.map(r => r[0] === 102 ? [102, 2, 'entregue', 30] : r)}, s: [0, LK, 0, 0, 0], hc: [2]}]},
    {c: -1, ti: 'Cuidado', t: 'Sem WHERE, TODAS as linhas mudam.', tabs: [{l: 'Sem WHERE', T: {h: LAB_PED.h, r: LAB_PED.r.map(r => [r[0], r[1], 'entregue', r[3]])}, s: [LW, LW, LW, LW, LW], hc: [2]}]}]},
  {n: 'DELETE', practice: 'xc05', sql: ['DELETE FROM pedidos', "WHERE status = 'pendente';"], steps: [
    {c: 1, ti: 'WHERE', t: 'Acha as linhas a remover. Só o 102 está pendente.', tabs: [{l: 'pedidos', T: LAB_PED, s: [0, LK, 0, 0, 0], hc: [2]}]},
    {c: 0, ti: 'DELETE', t: 'A linha é removida de vez da tabela.', tabs: [{l: 'pedidos', T: LAB_PED, s: [0, LD, 0, 0, 0]}]},
    {c: -1, ti: 'Dica', t: "Antes de apagar, rode SELECT * FROM pedidos WHERE status = 'pendente' para conferir. Sem WHERE, apaga tudo.", tabs: [{l: 'pedidos agora', T: {h: LAB_PED.h, r: LAB_PED.r.filter(r => r[0] !== 102)}}]}]}
];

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
const LAB_BG = {k: 'lab-k', w: 'lab-w', g1: 'lab-g1', g2: 'lab-g2', g3: 'lab-g3'};

function labTable(T, s, hc) {
  return '<div class="res"><table><thead><tr>' + T.h.map(x => `<th>${esc(x)}</th>`).join('') + '</tr></thead><tbody>' +
    T.r.map((r, i) => {
      const st = s && s[i], cls = st === LD ? 'lab-d' : (LAB_BG[st] || '');
      return `<tr class="${cls}">` + r.map((v, j) => `<td class="${hc && hc.includes(j) ? 'lab-hc' : ''}${v === 'NULL' ? ' n' : ''}">${esc(v)}</td>`).join('') + '</tr>';
    }).join('') + '</tbody></table></div>';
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

/* o visual fica dentro do exercício: o da lição da trilha, ou o do tema no exercício de treino */
function renderLessonLab(it) {
  const les = LAB_SB[it.id] || LAB_SB[it.lesson] || LAB_LESSONS.find(l => lessonParts(it).some(p => p.id === l.practice));
  const title = les && (les.n ? `${esc(les.n)} em tabelas de exemplo` : 'como o SQL lê a consulta');
  $('lessonLab').innerHTML = les ? `<details class="ex"><summary>${ic('brain', 18)} Lab visual: ${title}</summary><div class="lab">
      <div class="lab-sql" id="labSql" aria-label="Consulta SQL"></div>
      <div class="lab-head"><span class="hint" id="labCtr"></span><b id="labTi"></b></div>
      <p class="lab-txt" id="labTxt" aria-live="polite"></p>
      <div id="labTabs"></div>
      <div class="row lab-nav">
        <button class="b" id="labPrev">${ic('arrow-left', 16)} Voltar</button>
        <button class="b p" id="labNext"></button>
      </div>
      <div class="hint lab-legend">Verde = linha mantida · riscado = removida · amarelo = atenção · lima = coluna em uso</div>
    </div></details>` : '';
  if (!les) return;
  labState.les = les; labState.si = 0;
  $('labPrev').onclick = () => labStep(-1);
  $('labNext').onclick = () => labStep(1);
  labDraw();
}
