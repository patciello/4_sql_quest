'use strict';
/* Diagnóstico de nível (opcional): 2 perguntas por fase; sugere onde começar, sem concluir nada.
   Retirar: apagar este arquivo e a linha dele em index.html e sw.js. state.stats.diag = {<hora>: fase | 0 = pulado}. */
(() => {
  /* [fase, pergunta, alternativas, certa] */
  const PERGUNTAS = [
    [1, 'Qual cláusula filtra as linhas de uma consulta?', ['ORDER BY', 'WHERE', 'SELECT', 'LIMIT'], 1],
    [1, 'O que <code>SELECT DISTINCT cidade FROM clientes</code> devolve?', ['Cada cidade uma vez', 'Todas as linhas em ordem', 'Só a primeira cidade', 'A quantidade de cidades'], 0],
    [2, 'Um <code>LEFT JOIN</code> mantém…', ['só as linhas com par', 'todas as linhas da direita', 'todas as linhas da esquerda', 'só as linhas sem par'], 2],
    [2, 'Para filtrar grupos pelo resultado de <code>COUNT(*)</code>, usa-se…', ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], 1],
    [3, 'O que <code>DELETE FROM pedidos</code> sem <code>WHERE</code> faz?', ['Apaga a tabela', 'Dá erro', 'Não apaga nada', 'Apaga todas as linhas'], 3],
    [3, 'Qual comando acrescenta uma coluna a uma tabela que já existe?', ['UPDATE', 'ALTER TABLE', 'INSERT', 'CREATE VIEW'], 1],
    [4, 'Numa função de janela, <code>PARTITION BY</code>…', ['reinicia o cálculo a cada grupo sem juntar as linhas', 'junta as linhas como o GROUP BY', 'divide a tabela em arquivos', 'ordena o resultado final'], 0],
    [4, 'Uma CTE (<code>WITH</code>) é…', ['um índice', 'uma tabela gravada no disco', 'um resultado nomeado que vale só naquela consulta', 'um tipo de JOIN'], 2]
  ];
  /* primeira fase sem as duas certas; acertou tudo = 4 */
  const nivel = resp => [1, 2, 3, 4].find(f => PERGUNTAS.some((p, i) => p[0] === f && resp[i] !== p[3])) || 4;
  if (typeof module !== 'undefined') { module.exports = {nivel, PERGUNTAS}; return; }

  const grava = f => { state.stats.diag = {...state.stats.diag, [Date.now()]: f}; save(); };
  const comecar = f => phaseItems(PHASES[f - 1])[0].id;
  const resultado = f => {
    showPanel(`<header><div><h2>Seu ponto de partida: <mark class="mk">Fase ${f}</mark></h2><p class="lede">${esc(PHASES[f - 1].title)}. É só uma sugestão: nada foi marcado como concluído.</p></div></header>
      <div class="row"><button class="b p" id="diagIr">Começar na Fase ${f}</button><button class="b" id="diagVoltar">Voltar ao roadmap</button></div>`);
    $('diagIr').onclick = () => go(comecar(f)); $('diagVoltar').onclick = renderDash;
  };
  const prova = () => {
    showPanel(`<header><div><h2>Diagnóstico de <mark class="mk">nível</mark></h2><p class="lede">${PERGUNTAS.length} perguntas. Se não souber, deixe em branco.</p></div></header>` +
      PERGUNTAS.map((p, i) => `<div class="qtext">${i + 1}. ${p[1]}</div>` + p[2].map((o, k) => `<label class="opt"><input type="radio" name="dg${i}" value="${k}"><span>${o}</span></label>`).join('')).join('') +
      '<div class="row" style="margin-top:16px"><button class="b p" id="diagFim">Ver resultado</button><button class="b" id="diagSair">Sair</button></div>');
    $('diagSair').onclick = renderDash;
    $('diagFim').onclick = () => { const f = nivel(PERGUNTAS.map((_, i) => { const m = document.querySelector(`input[name=dg${i}]:checked`); return m ? +m.value : null; })); grava(f); resultado(f); };
  };

  const pinta = () => {
    const alvo = document.querySelector('#panelView .dashrow');
    if (!alvo || $('diagCard') || state.stats.diag) return;
    const novo = !state.completed.length;  // quem já tem progresso vê só um botão discreto
    const el = document.createElement('div');
    el.id = 'diagCard'; el.style.marginBottom = '16px';
    el.innerHTML = novo
      ? `<h4 class="cardt">Já sabe um pouco de SQL?</h4><p>Responda ${PERGUNTAS.length} perguntas e veja em que fase começar. É opcional.</p><div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="b p sm" data-a="fazer">Fazer diagnóstico</button><button class="b sm" data-a="pular">Pular</button></div>`
      : '<button class="b sm ghost" data-a="fazer" style="white-space:normal;height:auto">Fazer diagnóstico de nível</button>';
    if (novo) el.className = 'card';
    el.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'fazer') prova(); if (a === 'pular') { grava(0); el.remove(); } };
    if (!novo) return alvo.before(el);
    el.style.order = -2;  // no início: logo abaixo do título, também no celular (flex com order)
    document.querySelector('#panelView .kpis').before(el);
  };
  new MutationObserver(pinta).observe($('panelView'), {childList: true});
  pinta();
})();
