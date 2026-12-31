'use strict';
/* Teste oculto contra resposta digitada à mão ou com o limite errado: o SQL do gabarito e o do aluno rodam também
   sem um terço das linhas (três recortes), com linhas novas (EXTRA) e com valores de fronteira (FRONTEIRA).
   Retirar: apagar este arquivo, a linha dele em index.html e sw.js e as chamadas em execQuery e execScript (app.js). */

function recorta(db, resto) {
  const linhas = q => db.exec(q)[0]?.values || [];
  db.exec('PRAGMA foreign_keys = OFF');
  const tabelas = linhas("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").flat();
  /* órfão vira NULL só em coluna que já tinha NULL (gerente_id etc.); nas outras a linha sai junto */
  const fks = {};
  for (const t of tabelas) for (const f of linhas(`PRAGMA foreign_key_list("${t}")`))
    fks[t + ':' + f[0]] = {col: f[3], anula: linhas(`SELECT 1 FROM "${t}" WHERE "${f[3]}" IS NULL LIMIT 1`).length > 0};
  for (const t of tabelas) db.exec(`DELETE FROM "${t}" WHERE rowid % 3 = ${resto}`);
  for (let orfaos; (orfaos = linhas('PRAGMA foreign_key_check')).length;)
    for (const [t, rowid, , id] of orfaos) {
      const f = fks[t + ':' + id];
      db.exec(f.anula ? `UPDATE "${t}" SET "${f.col}" = NULL WHERE rowid = ${rowid}` : `DELETE FROM "${t}" WHERE rowid = ${rowid}`);
    }
}

/* Linhas NOVAS, só do teste oculto. ids altos para não colidir com os que os exercícios inserem; sem empates de preço,
   salário, data ou duração, para não mudar a ordem de respostas certas. */
const DW_EXTRA = "INSERT INTO vendas_brutas VALUES (101,'Elis','Natal','Webcam','Periféricos','2025-03-30',220),(102,'Ana','Recife','Teclado','Periféricos','2025-04-03',150);";
const DW_DIM_EXTRA = DW_EXTRA + `
INSERT INTO dim_cliente VALUES (101,'Elis','Natal');
INSERT INTO dim_produto VALUES (101,'Webcam','Periféricos');`;
const DW_SCD_EXTRA = DW_EXTRA + "INSERT INTO dim_cliente_scd VALUES (101,101,'Elis','Natal','2025-01-01','9999-12-31',1);";
const EXTRA = {
  loja: `
INSERT INTO clientes VALUES (101,'Gustavo Prado','Santos','SP'),(102,'Helena Paz','Caruaru','PE'),(103,'Ivo Nunes','Niterói','RJ');
INSERT INTO produtos VALUES (101,'Headset','Periféricos',310),(102,'Estante','Móveis',430),(103,'Projetor','Eletrônicos',1350);
INSERT INTO pedidos VALUES (101,101,'2025-03-25','pendente'),(102,102,'2025-04-15','pendente'),(103,2,'2025-04-20','entregue'),(104,101,'2025-01-05','cancelado');
INSERT INTO itens_pedido VALUES (101,101,101,1),(102,102,102,2),(103,103,103,1),(104,104,2,4),(105,3,3,1);`,
  rh: `
INSERT INTO departamentos VALUES (60,'Marketing','Caruaru'),(70,'Compras','Natal');
INSERT INTO funcionarios VALUES (101,'Alan Freire','Desenvolvedor',6200,NULL,20,2,'2022-07-01'),(102,'Duda Sales','Vendedora',3400,0.08,10,5,'2023-03-15'),
 (103,'Enzo Prado','Comprador',5100,NULL,70,1,'2021-02-02'),(104,'Gil Rocha','Analista de RH',4700,NULL,30,9,'2020-02-02'),
 (105,'Maya Cunha','Consultora',8800,0.05,NULL,1,'2019-05-05'),(106,'Nara Luz','Estagiária',1900,NULL,30,9,'2024-08-01');`,
  cinema: `
INSERT INTO filmes VALUES (101,'Aquarius','Kleber Mendonça Filho',2016,146),(102,'A Vida Invisível','Karim Aïnouz',2019,139),(103,'Tenet','Christopher Nolan',2020,150),
 (104,'Abril Despedaçado','Walter Salles',2001,105),(105,'Ana e o Mar','Ana Lima',2009,99);
INSERT INTO bilheteria VALUES (101,7.6,4.0,6.0),(102,8.1,1.5,NULL),(103,7.3,52.0,310.0),(104,7.5,2.5,7.0);
INSERT INTO equipe VALUES (101,'Nando','Artista','Anexo B',4),(102,'Sol','Engenheiro','Galpão',8),(103,'Gui','Diretor',NULL,11);`,
  dw: DW_EXTRA,
  dw_dim: DW_DIM_EXTRA,
  dw_star: DW_DIM_EXTRA + `
INSERT INTO fato_vendas VALUES (101,101,101,'2025-03-30',220),(102,1,3,'2025-04-03',150);
INSERT INTO entregas VALUES (101,101,'enviada'),(102,101,'entregue'),(103,102,'entregue');`,
  dw_scd: DW_SCD_EXTRA,
  dw_scd2: DW_SCD_EXTRA,
  vendas: `
INSERT INTO vendedores VALUES (101,'Gil','Nordeste'),(102,'Hana','Norte');
INSERT INTO clientes VALUES (101,'Igor','igor@ex.com','Natal'),(102,'Julia','julia@ex.com','Recife');
INSERT INTO categorias VALUES (101,'Áudio');
INSERT INTO produtos VALUES (101,'Webcam',1,220,'{"cor":"azul","sem_fio":false,"tags":["gamer","video"]}'),
 (102,'Monitor 32',2,2100,'{"cor":"preto","polegadas":32,"tags":["design"]}'),(103,'Fone',101,260,'{"cor":"azul","sem_fio":true,"tags":["escritorio","audio"]}');
INSERT INTO pedidos VALUES (101,101,101,'2025-01-20','entregue',18),(102,102,101,'2025-02-12','pendente',22),(103,101,3,'2025-03-11','entregue',12),
 (104,102,1,'2025-02-15','cancelado',30),(105,1,101,'2025-04-02','entregue',25);
INSERT INTO itens VALUES (101,101,101,2,220),(102,101,102,1,2100),(103,102,1,1,85),(104,102,101,1,220),(105,103,2,1,150),(106,104,103,1,260),(107,105,1,1,80);
INSERT INTO pagamentos VALUES (101,101,2558,'pix'),(102,103,100,'pix'),(103,105,105,'pix'),(104,105,105,'pix');
INSERT INTO extrato VALUES (101,101,2558),(102,103,162),(103,105,210),(104,500,70);
INSERT INTO estoque VALUES (101,3);
INSERT INTO entrada VALUES (101,4),(102,2),(1,6);`,
  projeto: `
INSERT INTO autores (id, nome, pais) VALUES (101,'Jorge Amado','Brasil');
INSERT INTO livros (id, titulo, autor_id, ano, genero, isbn, exemplares) VALUES (101,'Capitães da Areia',101,1937,'Drama','978-0101',4);
INSERT INTO membros (id, nome, email, data_cadastro) VALUES (101,'Davi Luz','davi@mail.com','2025-04-01'),(102,'Eva Sá','eva@mail.com','2025-04-02');
INSERT INTO emprestimos (id, livro_id, membro_id, data_emprestimo, data_devolucao) VALUES (101,101,101,'2025-06-01',NULL),(102,101,2,'2025-05-01','2025-05-09');
INSERT INTO emprestimos (id, livro_id, membro_id, data_emprestimo) SELECT 103, 1, id, '2025-06-03' FROM membros WHERE id = 4;`
};

/* valores no limite do enunciado: entram num banco à parte, só no exercício citado, para não criar empate nos outros */
const prod = l => `INSERT INTO produtos VALUES ${l};`;
const func = l => `INSERT INTO funcionarios (id, nome, cargo, salario, departamento_id, admissao) VALUES ${l};`;
const filme = l => `INSERT INTO filmes VALUES ${l};`;
const FAIXAS = prod("(201,'Cabo','Periféricos',200),(202,'Armário','Móveis',1000)");
const SALARIOS = func("(201,'Lara Pio','Assistente',7000,30,'2022-01-01'),(202,'Ciro Vaz','Assistente',4000,30,'2021-01-01')");
/* dois valores que deixam a média da tabela exatamente igual ao primeiro deles */
const NA_MEDIA_RH = func("(201,'Lara Pio','Assistente',5700,30,'2021-03-03'),(202,'Ciro Vaz','Assistente',3100,30,'2021-04-04')");
const FRONTEIRA = {
  /* dias na virada do mês */
  a3i05: "INSERT INTO vendas VALUES (40001,1,1,'2025-02-28','paga',11),(40002,1,1,'2025-03-01','paga',13),(40003,1,1,'2025-03-31','paga',17),(40004,1,1,'2025-04-01','paga',19);",
  d5p4: "INSERT INTO departamentos VALUES (80,'Suporte','Recife');" + func("(201,'Lara Pio','Assistente',5000,80,'2021-03-03')"),
  /* pedido com exatamente 1000 em itens */
  a3t04: "INSERT INTO pedidos VALUES (201,1,1,'2025-04-10','entregue',10);INSERT INTO itens VALUES (201,201,3,1,1000);",
  xc05: "INSERT INTO itens_pedido VALUES (201,3,3,1);",
  al5: filme("(201,'Duas Horas','Ana Lima',2020,120)"),
  sbRa: filme("(201,'No Limite','Ana Lima',2011,140),(202,'Virada','Ana Lima',2000,90)"),
  sb12a: filme("(201,'Virada','Guel Arraes',2000,90)"),
  sb6b: filme("(201,'Empate','Ana Lima',2012,100)") + "INSERT INTO bilheteria VALUES (201,7.0,9.0,9.0);",
  sbSuba: filme("(201,'Na Média','Ana Lima',2012,120),(202,'Mais Longo','Ana Lima',2013,136)"),
  sbSeta: filme("(201,'Nos Dois Grupos','Ana Lima',2001,100),(202,'Na Virada','Ana Lima',2005,101)") + "INSERT INTO bilheteria VALUES (201,9.0,1.0,1.0),(202,6.0,1.0,2.0);",
  /* notas redondas, para a média dar exatamente 8 */
  xd15: "UPDATE bilheteria SET nota = CASE filme_id WHEN 1 THEN 9 WHEN 2 THEN 7 ELSE 8 END;",
  xa03: prod("(201,'Suporte','Móveis',500),(202,'Luminária','Móveis',501)"),
  xa04: prod("(201,'Cabo','Periféricos',200),(202,'Adaptador','Periféricos',199)"),
  xb07: prod("(201,'Nobreak','Energia',400),(202,'Gerador','Energia',600)"),
  xd01: prod("(201,'Estabilizador','Eletrônicos',1000),(202,'Console','Eletrônicos',1200)"),
  xd05: FAIXAS, xd06: FAIXAS,
  /* cliente cujo total entregue é exatamente a média dos totais */
  xd07: "INSERT INTO clientes VALUES (201,'Rita Melo','Recife','PE');" + prod("(201,'Kit','Móveis',3092.5)") +
    "INSERT INTO pedidos VALUES (201,201,'2025-05-01','entregue');INSERT INTO itens_pedido VALUES (201,201,201,1);",
  cte03: NA_MEDIA_RH, d6p1: NA_MEDIA_RH,
  d3p3: SALARIOS, d3p4: SALARIOS,
  d6p2: "INSERT INTO departamentos VALUES (80,'Suporte','Recife');" + func("(201,'Lara Pio','Assistente',8000,80,'2021-03-03')"),
  p12: "INSERT INTO emprestimos (id, livro_id, membro_id, data_emprestimo) VALUES (201,1,1,'2025-06-16');"
};

/* o id que o aluno não digita vira "maior + 1", que muda junto com os dados: esses inserts não têm teste oculto */
const SEM_TESTE = ['sb13a', 'sb13b', 'xc01', 'xc02', 'd8s1', 'dim08', 'p05', 'p06', 'p07', 'p08', 'a3t01'];
/* o enunciado cita "o" cancelado ou "o" repetido pelo id: um segundo, nas linhas novas, mudaria o enunciado */
const SEM_EXTRA = ['xc05', 'a3t03'];

/* o recorte pode deixar pedido entregue sem nenhum item, situação que o aluno nunca vê: ele sai, com o pagamento */
function semEntregueVazio(db) {
  const vazios = "SELECT id FROM pedidos WHERE status = 'entregue' AND id NOT IN (SELECT pedido_id FROM itens)";
  db.exec(`DELETE FROM pagamentos WHERE pedido_id IN (${vazios}); DELETE FROM pedidos WHERE id IN (${vazios});`);
}

function cenarios(item) {
  const fronteira = FRONTEIRA[item.id] ? [db => db.exec(FRONTEIRA[item.id])] : [];
  if (item.semOculto) return fronteira;  // banco grande: no máximo os valores de fronteira
  const extra = SEM_EXTRA.includes(item.id) ? null : EXTRA[item.project ? 'projeto' : item.dataset];
  const corte = resto => db => { recorta(db, resto); if (item.dataset === 'vendas') semEntregueVazio(db); };
  return [...[0, 1, 2].map(corte), ...(extra ? [db => db.exec(extra)] : []), ...fronteira];
}

/* roda o script e descarta o que ficou numa transação sem COMMIT, como ao fechar a conexão */
function executa(db, sql) {
  db.exec(sql);
  try { db.exec('ROLLBACK'); } catch (e) { /* não havia transação aberta */ }
}

/* GROUP_CONCAT não garante ordem: compara a lista de nomes em ordem alfabética */
function ordenaLista(res, item) {
  const i = item.lista && res.ok ? res.columns.indexOf(item.lista) : -1;
  return i < 0 ? res : {...res, rows: res.rows.map(r => r.map((v, k) => k === i && typeof v === 'string' ? v.split(', ').sort().join(', ') : v))};
}

/* linhas de um EXPLAIN QUERY PLAN: o índice precisa aparecer; o nome dele é livre */
function planoOk(res, item) {
  const texto = res.ok ? res.rows.map(r => r[r.length - 1]).join('\n') : '';
  return new RegExp(item.plano).test(texto) && !(item.naoPlano && new RegExp(item.naoPlano).test(texto));
}

/* nome do primeiro comando exigido que falta (sql já sem comentários e textos) */
const falta = (item, sql) => (item.requer || []).find(([re]) => !new RegExp(re, 'i').test(sql))?.[1];

/* devolve o veredito de reprovação, ou null se o SQL acompanha o gabarito em todos os cenários.
   run(db, sql) devolve o resultado a comparar: a própria consulta, ou a verificação depois do script. */
function testeOculto(novoBanco, sql, item, run, valida) {
  if (SEM_TESTE.includes(item.id)) return null;
  for (const prepara of cenarios(item)) {
    const roda = q => { const db = novoBanco(); try { prepara(db); return run(db, q); } catch (e) { return {ok: false, error: String(e.message || e)}; } finally { db.close(); } };
    const exp = roda(item.solution);
    if (!exp.ok) continue;  // cenário que não se aplica (ex.: tabela do projeto ainda vazia)
    const user = roda(sql);
    if (!user.ok || !valida(user, exp, item.kind === 'script' || item.ordered).pass)
      return {pass: false, msg: 'Funciona com os dados que você vê, mas falha quando eles mudam.',
        hint: 'Siga a regra do enunciado, sem copiar o que aparece nos dados, e confira os limites (“maior que” é diferente de “a partir de”). Testamos também com outros dados.'};
  }
  return null;
}
if (typeof module !== 'undefined') module.exports = {recorta, testeOculto, cenarios, SEM_TESTE, executa, ordenaLista, planoOk, falta};
