/* ═══════════ Vídeos narrados (videos/): id do exercício → [arquivo, rótulo] ═══════════ */

/* vídeo narrado local (videos/), mostrado no player flutuante; fora do cache pré-carregado do sw.js */
const LOCAL_VIDEO = {
  xa02: ['videos/where.mp4', 'WHERE'], xa03: ['videos/where.mp4', 'WHERE'], xa05: ['videos/in.mp4', 'IN'],
  'inner-join': ['videos/inner-join.mp4', 'INNER JOIN'],
  'group-by': ['videos/group-by.mp4', 'GROUP BY']
};
/* na trilha, o vídeo narrado vale para os dois exercícios da lição */
const HC_LOCAL = {1: ['videos/select-e-from.mp4', 'SELECT e FROM'], 2: LOCAL_VIDEO.xa02, 3: LOCAL_VIDEO.xa05,
  4: ['videos/order-by-limit.mp4', 'ORDER BY e LIMIT'], 6: LOCAL_VIDEO['inner-join']};
SB.items.forEach(it => { if (HC_LOCAL[it.lesson]) LOCAL_VIDEO[it.id] = HC_LOCAL[it.lesson]; });
LOCAL_VIDEO.xb01 = LOCAL_VIDEO.sbq6 = LOCAL_VIDEO['inner-join'];
LOCAL_VIDEO.sb4a = ['videos/distinct.mp4', 'DISTINCT'];  // exercício 1; o 2 fica com ORDER BY e LIMIT
['xa10', 'al1', 'al3', 'al4', 'al5'].forEach(id => { LOCAL_VIDEO[id] = ['videos/alias.mp4', 'Alias (AS)']; });  // lição Alias (Fase 1)
['xa11', 'ct1', 'ct2', 'ct3', 'ct4', 'ct5'].forEach(id => { LOCAL_VIDEO[id] = ['videos/count.mp4', 'COUNT']; });  // lição COUNT (Fase 1)
LOCAL_VIDEO.xa04 = LOCAL_VIDEO.sbRa = ['videos/and.mp4', 'AND'];  // depois do forEach: vale sobre o vídeo da lição
LOCAL_VIDEO.xa06 = LOCAL_VIDEO.sb3b = ['videos/like.mp4', 'LIKE'];
LOCAL_VIDEO.xa07 = LOCAL_VIDEO.xa16 = LOCAL_VIDEO.sb2b = ['videos/between.mp4', 'BETWEEN'];
['sb7a', 'sb7b', 'xb03', 'xb04', 'xb13', 'xq03'].forEach(id => { LOCAL_VIDEO[id] = ['videos/left-join.mp4', 'LEFT JOIN']; });
['xb15'].forEach(id => { LOCAL_VIDEO[id] = ['videos/self-join.mp4', 'SELF JOIN']; });
['sb8a', 'sb8b', 'xa13', 'xa14', 'sbq8', 'xq05'].forEach(id => { LOCAL_VIDEO[id] = ['videos/is-null.mp4', 'IS NULL']; });
['sb9a', 'sb9b', 'xb12', 'xb18'].forEach(id => { LOCAL_VIDEO[id] = ['videos/round-coalesce.mp4', 'ROUND e COALESCE']; });
['sb10a', 'sb10b', 'xb09'].forEach(id => { LOCAL_VIDEO[id] = ['videos/min-max-avg.mp4', 'MIN, MAX e AVG']; });
['sb11a', 'sb11b', 'xb07', 'xb16', 'xq02'].forEach(id => { LOCAL_VIDEO[id] = ['videos/having.mp4', 'HAVING']; });
['sb12a', 'sbq12', 'xq01'].forEach(id => { LOCAL_VIDEO[id] = ['videos/ordem-execucao.mp4', 'Ordem de execução']; });
/* exercícios sem player cujo vídeo existente ensina o assunto */
[[HC_LOCAL[1], 'xa01'], [HC_LOCAL[4], 'xa08 xa12 xa15 d2p4 xq09'], [LOCAL_VIDEO.sb4a, 'xa09 d1p2 xq08'], [LOCAL_VIDEO['inner-join'], 'xb02 xb10 xb11 xb17 d5p1 p09 p10'],
 [LOCAL_VIDEO['group-by'], 'xb05 xb06 xb08 xb14 d4p4 xq07 p11'], [LOCAL_VIDEO.al1, 'd1p1'], [LOCAL_VIDEO.ct1, 'd4p3 xq04'], [LOCAL_VIDEO.xa07, 'd2p1'], [LOCAL_VIDEO.xa13, 'd2p2'],
 [LOCAL_VIDEO.sb9a, 'd3p2'], [LOCAL_VIDEO.sb10a, 'd4p1'], [LOCAL_VIDEO.sb11a, 'd4p2'], [LOCAL_VIDEO.xb15, 'd5p3'], [LOCAL_VIDEO.xb03, 'd5p2 d5p4']
].forEach(([v, ids]) => ids.split(' ').forEach(id => { LOCAL_VIDEO[id] = v; }));
['sb13a', 'sb13b', 'xc01', 'xc02', 'd8s1', 'p05', 'p06', 'p07', 'p08'].forEach(id => { LOCAL_VIDEO[id] = ['videos/insert.mp4', 'INSERT']; });
['sb14a', 'sb14b', 'xc03', 'xc04', 'd8s2', 'd8s4', 'xq06', 'p13'].forEach(id => { LOCAL_VIDEO[id] = ['videos/update.mp4', 'UPDATE']; });
['sb15a', 'sb15b', 'xc05', 'd8s3', 'p14'].forEach(id => { LOCAL_VIDEO[id] = ['videos/delete.mp4', 'DELETE']; });
['sb16a', 'sb16b', 'xc06', 'd9s1', 'd9s5', 'p01', 'p02', 'p03', 'p04'].forEach(id => { LOCAL_VIDEO[id] = ['videos/create-table.mp4', 'CREATE TABLE']; });
['sb17a', 'sb17b', 'xc07', 'd9s2'].forEach(id => { LOCAL_VIDEO[id] = ['videos/alter-table.mp4', 'ALTER TABLE']; });
['sb18a', 'sb18b'].forEach(id => { LOCAL_VIDEO[id] = ['videos/drop.mp4', 'DROP']; });
['xc08', 'd9s3', 'p15'].forEach(id => { LOCAL_VIDEO[id] = ['videos/create-view.mp4', 'CREATE VIEW']; });
['xc09', 'd9s4', 'p16'].forEach(id => { LOCAL_VIDEO[id] = ['videos/create-index.mp4', 'CREATE INDEX']; });
['wf01'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-over.mp4', 'OVER']; });
['wf02', 'xd09'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-partition.mp4', 'PARTITION BY']; });
['wf03', 'wf11'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-row-number.mp4', 'ROW_NUMBER']; });
['wf04', 'window-rank', 'xd08'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-rank.mp4', 'RANK e DENSE_RANK']; });
['wf05', 'xd10'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-acumulada.mp4', 'Soma acumulada']; });
['wf06'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-media-movel.mp4', 'Média móvel']; });
['wf07'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-lag-lead.mp4', 'LAG e LEAD']; });
['wf08'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-percentual.mp4', 'Percentual do total']; });
['wf09'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-ntile.mp4', 'NTILE']; });
['wf10'].forEach(id => { LOCAL_VIDEO[id] = ['videos/win-first-last.mp4', 'FIRST_VALUE e LAST_VALUE']; });
['cte01', 'cte07', 'cte08', 'xd07'].forEach(id => { LOCAL_VIDEO[id] = ['videos/cte-with.mp4', 'WITH']; });
['cte02', 'cte03', 'cte04'].forEach(id => { LOCAL_VIDEO[id] = ['videos/cte-encadeada.mp4', 'CTEs encadeadas']; });
['cte05', 'cte06'].forEach(id => { LOCAL_VIDEO[id] = ['videos/cte-recursiva.mp4', 'CTE recursiva']; });
['sbSuba', 'sbSubb', 'xd01', 'xd02', 'xd14', 'd6p1', 'd6p2', 'd6p3'].forEach(id => { LOCAL_VIDEO[id] = ['videos/subquery.mp4', 'Subconsulta']; });
['xd03', 'xd04', 'd6p4'].forEach(id => { LOCAL_VIDEO[id] = ['videos/exists.mp4', 'EXISTS']; });
['xd05', 'xd06', 'd3p3'].forEach(id => { LOCAL_VIDEO[id] = ['videos/case.mp4', 'CASE']; });
['sbSeta', 'xd13', 'd7p1'].forEach(id => { LOCAL_VIDEO[id] = ['videos/union.mp4', 'UNION']; });
['xd12', 'd7p2'].forEach(id => { LOCAL_VIDEO[id] = ['videos/intersect.mp4', 'INTERSECT']; });
['sbSetb', 'xd11', 'd7p3'].forEach(id => { LOCAL_VIDEO[id] = ['videos/except.mp4', 'EXCEPT']; });
['dim01'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-fato.mp4', 'Fato e dimensão']; });
['dim02'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-criar.mp4', 'Criar dimensão']; });
['dim03'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-carga.mp4', 'Carregar o fato']; });
['dim04'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-estrela.mp4', 'Esquema estrela']; });
['dim05'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-data.mp4', 'Dimensão de datas']; });
['dim06'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-grao.mp4', 'Grão do fato']; });
['dim07'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-rollup.mp4', 'Subtotal e total']; });
['dim08'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-scd.mp4', 'Dimensão que muda']; });
['dim09'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-intervalo.mp4', 'Join por intervalo']; });
['dim10'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dim-checagem.mp4', 'Checagens do modelo']; });
LOCAL_VIDEO.xd15 = LOCAL_VIDEO.sbSuba; LOCAL_VIDEO.xd16 = LOCAL_VIDEO.wf04; LOCAL_VIDEO.p17 = LOCAL_VIDEO.cte01;
['d1p3'].forEach(id => { LOCAL_VIDEO[id] = ['videos/concat.mp4', 'Concatenação']; });
['d2p3'].forEach(id => { LOCAL_VIDEO[id] = ['videos/and-or.mp4', 'AND, OR e parênteses']; });
['d3p1'].forEach(id => { LOCAL_VIDEO[id] = ['videos/funcoes-texto.mp4', 'Funções de texto']; });
['d3p4'].forEach(id => { LOCAL_VIDEO[id] = ['videos/datas.mp4', 'Datas']; });
['p12'].forEach(id => { LOCAL_VIDEO[id] = ['videos/dias.mp4', 'Diferença de dias']; });
['d8s5'].forEach(id => { LOCAL_VIDEO[id] = ['videos/constraints.mp4', 'Constraints']; });
['d3q3'].forEach(id => { LOCAL_VIDEO[id] = ['videos/nullif.mp4', 'NULLIF']; });
['d5q2'].forEach(id => { LOCAL_VIDEO[id] = ['videos/cross-join.mp4', 'CROSS JOIN']; });
['d5q4'].forEach(id => { LOCAL_VIDEO[id] = ['videos/natural-join.mp4', 'NATURAL JOIN']; });
['d8q2', 'd8q3'].forEach(id => { LOCAL_VIDEO[id] = ['videos/transacao.mp4', 'COMMIT, ROLLBACK e TRUNCATE']; });
